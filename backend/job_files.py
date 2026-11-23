"""Job files in ``<project>/jobs/``: the only channel between the tool server and the runner.

The tool server cannot call ``ctx.job`` (it is a separate, sandboxed process), so
it writes ``<id>.request.json`` and waits on ``<id>.json``. Cancel is an empty
``<id>.cancel`` file. Pure: imports nothing from the gateway.

``<id>.request.json``: ``{id, kind, project, args, createdAt}``.
``<id>.json``: ``{id, kind, state, progress, message, result, startedAt, endedAt}``.

Also here, because every process that touches a project imports this module: the
per-project write lock (:func:`file_lock`, used through ``projects.lock``).
"""

from __future__ import annotations

import json
import os
import re
import threading
import time
import uuid
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterator

STATES = ("queued", "running", "done", "failed", "cancelled")
TERMINAL = frozenset({"done", "failed", "cancelled"})
JOB_ID = re.compile(r"^[a-z0-9-]{4,40}$")
#: Finished jobs kept per project; older ones are deleted when a job is submitted or listed.
KEEP = 50
#: A ``.cancel`` file with no request and no state left after this many seconds is dropped.
ORPHAN_SECONDS = 3600


def now() -> str:
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())


def write_json(path: Path, data: Any) -> None:
    """Write *data* as JSON through a temp file and a rename, so readers never see half."""
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(f".{path.name}.{uuid.uuid4().hex[:8]}.tmp")
    tmp.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
    for attempt in range(10):
        try:
            os.replace(tmp, path)
            return
        except PermissionError:  # Windows: a reader holds the file open
            if attempt == 9:
                tmp.unlink(missing_ok=True)
                raise
            time.sleep(0.05)


def read_json(path: Path) -> Any | None:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def jobs_dir(project: Path) -> Path:
    return project / "jobs"


def request_path(project: Path, job_id: str) -> Path:
    return jobs_dir(project) / f"{job_id}.request.json"


def state_path(project: Path, job_id: str) -> Path:
    return jobs_dir(project) / f"{job_id}.json"


def cancel_path(project: Path, job_id: str) -> Path:
    return jobs_dir(project) / f"{job_id}.cancel"


def check_id(job_id: str) -> str:
    if not isinstance(job_id, str) or not JOB_ID.match(job_id):
        raise ValueError(f"{job_id!r} is not a job id")
    return job_id


def submit(project: Path, kind: str, args: dict[str, Any] | None = None) -> str:
    """Write a request for the runner; returns the new job id."""
    job_id = f"{kind.replace('.', '-').replace('_', '-')[:16]}-{uuid.uuid4().hex[:10]}"
    write_json(
        request_path(project, job_id),
        {"id": job_id, "kind": kind, "project": project.name, "args": args or {}, "createdAt": now()},
    )
    try:
        prune(project)
    except OSError:
        pass  # tidying never fails a submit
    return job_id


def active(project: Path, kind: str, args: dict[str, Any] | None = None) -> str | None:
    """The id of a queued or running job of *kind* with the same *args*, or ``None``.

    The request file stays until the runner ends the job, so it is the list of live jobs.
    """
    folder = jobs_dir(project)
    if not folder.is_dir():
        return None
    wanted = args or {}
    found: list[tuple[str, str]] = []
    for path in folder.glob("*.request.json"):
        req = read_json(path)
        if not isinstance(req, dict) or req.get("kind") != kind or (req.get("args") or {}) != wanted:
            continue
        job_id = str(req.get("id") or "")
        if not JOB_ID.match(job_id) or cancel_path(project, job_id).exists():
            continue
        state = read_json(state_path(project, job_id))
        if isinstance(state, dict) and state.get("state") in TERMINAL:
            continue
        found.append((str(req.get("createdAt") or ""), job_id))
    return max(found)[1] if found else None


def read(project: Path, job_id: str) -> dict[str, Any]:
    """The job's state; ``queued`` while only the request exists; ``unknown`` if neither."""
    check_id(job_id)
    state = read_json(state_path(project, job_id))
    if isinstance(state, dict):
        return state
    if request_path(project, job_id).is_file():
        return {"id": job_id, "state": "queued", "progress": 0.0, "message": "Waiting for the runner"}
    return {"id": job_id, "state": "unknown", "message": "No such job"}


def wait(project: Path, job_id: str, timeout: float, poll: float = 0.25) -> dict[str, Any]:
    """Poll until the job ends or *timeout* seconds pass; the last state read."""
    deadline = time.monotonic() + timeout
    while True:
        state = read(project, job_id)
        if state.get("state") in TERMINAL or state.get("state") == "unknown":
            return state
        if time.monotonic() >= deadline:
            return state
        time.sleep(poll)


#: What :func:`cancel` did: asked the runner to stop it, nothing (it had ended), no such job.
CANCEL_REQUESTED, CANCEL_FINISHED, CANCEL_UNKNOWN = "requested", "finished", "unknown"


def cancel(project: Path, job_id: str) -> str:
    """Ask the runner to stop a queued or running job.

    Returns :data:`CANCEL_REQUESTED` (the ``.cancel`` file is written),
    :data:`CANCEL_FINISHED` (the job already ended; nothing written) or
    :data:`CANCEL_UNKNOWN` (no such job; nothing written). ``ValueError`` for a bad id.
    """
    state = read(project, job_id)
    if state.get("state") == "unknown":
        return CANCEL_UNKNOWN
    if state.get("state") in TERMINAL:
        return CANCEL_FINISHED
    path = cancel_path(project, job_id)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.touch()
    return CANCEL_REQUESTED


def withdraw(project: Path, job_id: str) -> None:
    """Take back a request no runner picked up, so it never runs later.

    The ``.cancel`` file covers a runner that read the request just before it went.
    """
    check_id(job_id)
    path = cancel_path(project, job_id)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.touch()
    request_path(project, job_id).unlink(missing_ok=True)


def _drop(project: Path, job_id: str) -> None:
    for path in (state_path(project, job_id), request_path(project, job_id), cancel_path(project, job_id)):
        try:
            path.unlink(missing_ok=True)
        except OSError:
            pass


def prune(project: Path, keep: int | None = None) -> int:
    """Delete all but the newest *keep* (default :data:`KEEP`) finished jobs, and stale orphan
    cancels. Returns how many."""
    keep = KEEP if keep is None else keep
    folder = jobs_dir(project)
    if not folder.is_dir():
        return 0
    ended: list[tuple[str, str]] = []
    for path in folder.glob("*.json"):
        if path.name.endswith(".request.json"):
            continue
        state = read_json(path)
        if isinstance(state, dict) and state.get("state") in TERMINAL and isinstance(state.get("id"), str) \
                and JOB_ID.match(state["id"]) and path.name == f"{state['id']}.json":
            ended.append((str(state.get("endedAt") or state.get("startedAt") or state.get("createdAt") or ""),
                          state["id"]))
    count = 0
    for _, job_id in sorted(ended, reverse=True)[keep:]:
        _drop(project, job_id)
        count += 1
    cutoff = time.time() - ORPHAN_SECONDS
    for path in folder.glob("*.cancel"):
        job_id = path.name.removesuffix(".cancel")
        try:
            orphan = path.stat().st_mtime < cutoff
        except OSError:
            continue
        if orphan and not state_path(project, job_id).exists() and not request_path(project, job_id).exists():
            path.unlink(missing_ok=True)
            count += 1
    return count


def list_jobs(project: Path) -> list[dict[str, Any]]:
    """Every job of a project, newest first (state files and pending requests)."""
    found: dict[str, dict[str, Any]] = {}
    folder = jobs_dir(project)
    if not folder.is_dir():
        return []
    for path in folder.glob("*.request.json"):
        req = read_json(path)
        if isinstance(req, dict) and isinstance(req.get("id"), str):
            found[req["id"]] = {"id": req["id"], "kind": req.get("kind"), "state": "queued",
                                "createdAt": req.get("createdAt")}
    for path in folder.glob("*.json"):
        if path.name.endswith(".request.json"):
            continue
        state = read_json(path)
        if isinstance(state, dict) and isinstance(state.get("id"), str):
            found[state["id"]] = state
    jobs = sorted(found.values(), key=lambda s: str(s.get("startedAt") or s.get("createdAt") or ""), reverse=True)
    if sum(1 for j in jobs if j.get("state") in TERMINAL) > KEEP:
        try:
            prune(project)
        except OSError:
            pass
        kept = {p.name.removesuffix(".json") for p in folder.glob("*.json")}
        kept |= {p.name.removesuffix(".request.json") for p in folder.glob("*.request.json")}
        jobs = [j for j in jobs if j.get("id") in kept]
    return jobs


# ── the per-project write lock ──────────────────────────────────────────────

#: Wait this long for a lock, then give up with :class:`Busy`.
LOCK_WAIT = 15.0
#: A lock whose holder cannot be checked (another sandboxed process) is broken after this many seconds.
LOCK_STALE = 120.0
#: A lock whose holder is still running is broken only after this many seconds (a leak, not a slow edit).
LOCK_STALE_ALIVE = 900.0


class Busy(ValueError):
    """Another writer held the lock too long; ``str()`` is one plain sentence."""


_held: dict[str, tuple[int, int]] = {}  # lock path -> (thread id, depth)
_held_lock = threading.Lock()


def _holder(path: Path) -> str:
    """``"gone"`` (its process ended: a crash), ``"alive"`` or ``"unknown"`` (cannot tell)."""
    try:
        pid = int(path.read_text(encoding="utf-8").split()[0])
    except (OSError, ValueError, IndexError):
        return "unknown"
    if pid == os.getpid():
        return "alive"  # another thread of this process
    if pid <= 0:
        return "unknown"
    try:
        os.kill(pid, 0)
    except ProcessLookupError:
        return "gone"
    except OSError:
        return "unknown"  # not ours to signal, or the sandbox refuses: go by age
    return "alive"


def _stale(path: Path, stale: float) -> bool:
    try:
        age = time.time() - path.stat().st_mtime
    except FileNotFoundError:
        return True
    holder = _holder(path)
    if holder == "gone":
        return True
    return age > (LOCK_STALE_ALIVE if holder == "alive" else stale)


@contextmanager
def file_lock(path: Path, wait: float = LOCK_WAIT, stale: float = LOCK_STALE) -> Iterator[None]:
    """Hold *path* as an exclusive lock file (``O_CREAT | O_EXCL``) for the block.

    Works across processes (gateway, runner thread, tool server). Re-entrant within
    one thread. A lock is broken when its process is gone (a crash), when its
    holder cannot be checked and it is older than *stale* seconds, or when it is
    older than :data:`LOCK_STALE_ALIVE`. Raises :class:`Busy` after *wait* seconds.
    """
    key = str(path)
    me = threading.get_ident()
    with _held_lock:
        owner = _held.get(key)
        if owner and owner[0] == me:
            _held[key] = (me, owner[1] + 1)
            nested = True
        else:
            nested = False
    if nested:
        try:
            yield
        finally:
            with _held_lock:
                tid, depth = _held[key]
                _held[key] = (tid, depth - 1)
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    deadline = time.monotonic() + wait
    while True:
        try:
            fd = os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o644)
        except FileExistsError:
            if _stale(path, stale):
                try:
                    path.unlink()
                except FileNotFoundError:
                    pass
                continue
            if time.monotonic() >= deadline:
                raise Busy("The project is busy with another change; try again in a moment") from None
            time.sleep(0.05)
            continue
        try:
            os.write(fd, f"{os.getpid()} {now()}\n".encode("ascii"))
        finally:
            os.close(fd)
        break
    with _held_lock:
        _held[key] = (me, 1)
    try:
        yield
    finally:
        with _held_lock:
            _held.pop(key, None)
        try:
            path.unlink()
        except OSError:
            pass
