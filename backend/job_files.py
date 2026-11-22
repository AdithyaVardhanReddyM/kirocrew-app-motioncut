"""Job files in ``<project>/jobs/``: the only channel between the tool server and the runner.

The tool server cannot call ``ctx.job`` (it is a separate, sandboxed process), so
it writes ``<id>.request.json`` and waits on ``<id>.json``. Cancel is an empty
``<id>.cancel`` file. Pure: imports nothing from the gateway.

``<id>.request.json``: ``{id, kind, project, args, createdAt}``.
``<id>.json``: ``{id, kind, state, progress, message, result, startedAt, endedAt}``.
"""

from __future__ import annotations

import json
import os
import re
import time
import uuid
from pathlib import Path
from typing import Any

STATES = ("queued", "running", "done", "failed", "cancelled")
TERMINAL = frozenset({"done", "failed", "cancelled"})
JOB_ID = re.compile(r"^[a-z0-9-]{4,40}$")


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
    return job_id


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


def cancel(project: Path, job_id: str) -> None:
    check_id(job_id)
    path = cancel_path(project, job_id)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.touch()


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
    return sorted(found.values(), key=lambda s: str(s.get("startedAt") or s.get("createdAt") or ""), reverse=True)
