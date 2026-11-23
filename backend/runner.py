"""The request-file job runner: watches ``<projects>/*/jobs/*.request.json`` and runs them.

Started by ``jobs.on_startup``, stopped by ``jobs.on_shutdown``. Two lanes, one
thread each: ``render`` (so at most one render runs per machine) and ``quick``
(check, snapshot). Other jobs queue behind the one running in their lane.

* Cancel: an ``<id>.cancel`` file. Checked every poll for the running job (its
  processes are stopped through ``procs.cancel``) and when a queued job is picked.
* Restart: a job that was ``queued`` or ``running`` when the runner last stopped
  is marked failed, "stopped by a restart", and never started again.
"""

from __future__ import annotations

import logging
import queue
import threading
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable

from . import job_files, procs

logger = logging.getLogger("kirocrew.app.motioncut")

RESTART_MESSAGE = "stopped by a restart"

#: kind -> (runner, lane). A runner returns the job's ``result`` dict.
FileKinds = dict[str, tuple[Callable[["Job"], dict[str, Any]], str]]


@dataclass
class Job:
    id: str
    kind: str
    project: Path
    args: dict[str, Any]
    state: dict[str, Any] = field(default_factory=dict)

    @property
    def key(self) -> str:
        """The ``procs`` key of this job's child process."""
        return f"job:{self.id}"

    def write(self, **changes: Any) -> None:
        self.state.update(changes)
        job_files.write_json(job_files.state_path(self.project, self.id), self.state)

    def progress(self, pct: float, message: str = "") -> None:
        self.write(progress=round(max(0.0, min(1.0, pct)), 3), message=message or self.state.get("message", ""))


def _end(job: Job, state: str, message: str, result: dict[str, Any] | None = None) -> None:
    job.write(state=state, message=message, result=result, endedAt=job_files.now(),
              progress=1.0 if state == "done" else job.state.get("progress", 0.0))
    for path in (job_files.request_path(job.project, job.id), job_files.cancel_path(job.project, job.id)):
        try:
            path.unlink(missing_ok=True)
        except OSError:
            pass


def sweep(projects_root: Path) -> int:
    """Mark every job left ``queued`` or ``running`` as failed. Returns how many."""
    count = 0
    for path in projects_root.glob("*/jobs/*.json"):
        if path.name.endswith(".request.json"):
            continue
        state = job_files.read_json(path)
        if isinstance(state, dict) and state.get("state") in {"queued", "running"} and state.get("id"):
            job = Job(str(state["id"]), str(state.get("kind", "")), path.parent.parent, {}, state)
            _end(job, "failed", RESTART_MESSAGE)
            count += 1
    return count


class Runner:
    def __init__(self, projects_root: Callable[[], Path], kinds: FileKinds, poll: float = 0.3) -> None:
        self._root = projects_root
        self._kinds = kinds
        self._poll = poll
        self._stop = threading.Event()
        self._lanes: dict[str, queue.Queue[Job | None]] = {"render": queue.Queue(), "quick": queue.Queue()}
        self._running: dict[str, Job] = {}
        self._known: set[str] = set()
        self._lock = threading.Lock()
        self._threads: list[threading.Thread] = []

    # lifecycle

    def start(self) -> None:
        root = self._root()
        root.mkdir(parents=True, exist_ok=True)
        swept = sweep(root)
        if swept:
            logger.info("motioncut: %d job(s) %s", swept, RESTART_MESSAGE)
        self._stop.clear()
        self._threads = [threading.Thread(target=self._watch, name="motioncut-jobs-watch", daemon=True)]
        self._threads += [
            threading.Thread(target=self._lane, args=(name,), name=f"motioncut-jobs-{name}", daemon=True)
            for name in self._lanes
        ]
        for thread in self._threads:
            thread.start()

    def stop(self, timeout: float = 10) -> None:
        self._stop.set()
        with self._lock:
            running = list(self._running.values())
        for job in running:
            procs.cancel(job.key)
        for lane in self._lanes.values():
            lane.put(None)
        for thread in self._threads:
            thread.join(timeout)
        self._threads = []

    def running(self) -> list[str]:
        with self._lock:
            return list(self._running)

    # watcher

    def scan(self) -> None:
        """One poll: pick up new requests, pass on cancels. Public for tests."""
        root = self._root()
        for req_path in sorted(root.glob("*/jobs/*.request.json")):
            job_id = req_path.name.removesuffix(".request.json")
            if job_id in self._known:
                continue
            self._known.add(job_id)
            self._accept(req_path, job_id)
        with self._lock:
            running = list(self._running.values())
        for job in running:
            if job_files.cancel_path(job.project, job.id).exists():
                procs.cancel(job.key)

    def _accept(self, req_path: Path, job_id: str) -> None:
        project = req_path.parent.parent
        req = job_files.read_json(req_path)
        if not job_files.JOB_ID.match(job_id) or not isinstance(req, dict):
            logger.warning("motioncut: ignoring a bad job request %s", req_path.name)
            return
        if job_files.read_json(job_files.state_path(project, job_id)) is not None:
            return  # already ran (its request file could not be removed)
        kind = str(req.get("kind", ""))
        args = req.get("args") if isinstance(req.get("args"), dict) else {}
        job = Job(job_id, kind, project, args or {}, {
            "id": job_id, "kind": kind, "args": args or {}, "state": "queued", "progress": 0.0, "message": "Queued",
            "result": None, "createdAt": req.get("createdAt"), "startedAt": None, "endedAt": None,
        })
        if kind not in self._kinds:
            _end(job, "failed", f"Unknown job kind {kind!r}")
            return
        job.write()
        self._lanes[self._kinds[kind][1]].put(job)

    def _watch(self) -> None:
        while not self._stop.is_set():
            try:
                self.scan()
            except Exception:  # noqa: BLE001 - one bad poll must not stop the runner
                logger.exception("motioncut: job watcher poll failed")
            self._stop.wait(self._poll)

    # lanes

    def _lane(self, name: str) -> None:
        lane = self._lanes[name]
        while True:
            job = lane.get()
            if job is None or self._stop.is_set():
                if job is not None:
                    _end(job, "failed", RESTART_MESSAGE)
                return
            self.run(job)

    def run(self, job: Job) -> None:
        """Run one job to its end state. Public for tests."""
        if job_files.cancel_path(job.project, job.id).exists():
            _end(job, "cancelled", "Cancelled before it started")
            return
        fn = self._kinds[job.kind][0]
        with self._lock:
            self._running[job.id] = job
        job.write(state="running", startedAt=job_files.now(), message="Running")
        started = time.monotonic()
        try:
            result = fn(job)
        except procs.Cancelled:
            _end(job, "failed" if self._stop.is_set() else "cancelled",
                 RESTART_MESSAGE if self._stop.is_set() else "Cancelled")
        except Exception as exc:  # noqa: BLE001 - every failure ends the job with a reason
            message = str(exc) if _plain(exc) else f"Something went wrong ({type(exc).__name__})"
            if not _plain(exc):
                logger.exception("motioncut: job %s (%s) failed", job.id, job.kind)
            _end(job, "failed", message)
        else:
            result = dict(result or {})
            result.setdefault("seconds", round(time.monotonic() - started, 1))
            _end(job, "done", str(result.pop("message", "Done")), result)
        finally:
            with self._lock:
                self._running.pop(job.id, None)


def _plain(exc: Exception) -> bool:
    """Errors whose text is already one plain sentence for the user."""
    from . import _host, hf_runner, procs

    return isinstance(exc, (hf_runner.Refusal, _host.SandboxUnavailableError, ValueError, procs.TimedOut))
