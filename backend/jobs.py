"""The job runner, started and stopped by ``backend.hooks``.

Two ways in, one runner (see spec 02, "Where each tool runs"):

* Page-started work goes through the host's ``ctx.job`` (``JobSDK``): kinds are
  registered here in ``on_startup`` and started from routes.
* MCP-started work cannot call ``ctx.job`` (the tool server is a separate,
  sandboxed process), so it writes ``<project>/jobs/<id>.request.json`` and the
  request-file runner (``backend/runner.py``) picks it up.

Specs add job kinds to ``KINDS`` (``ctx.job``) or ``FILE_KINDS`` (request files) only.
"""

from __future__ import annotations

import asyncio
import logging
from typing import Any, Callable

from . import _host

logger = logging.getLogger("kirocrew.app.motioncut")

from .setup import rows as _setup_rows  # noqa: E402 - 01-engine-setup

#: kind -> (runner, cancellable). Each spec adds its own kinds here.
KINDS: dict[str, tuple[Callable[[Any], None], bool]] = {
    # ── 01-engine-setup ──
    **_setup_rows.KINDS,
}

# ── 02-agents-mcp-jobs: request-file kinds ──
from . import paths as _paths  # noqa: E402
from . import project_jobs as _project_jobs  # noqa: E402
from .runner import FileKinds as _FileKinds  # noqa: E402
from .runner import Runner as _Runner  # noqa: E402
from . import voice_jobs as _voice_jobs  # noqa: E402 - 04-voice-music
from . import analysis as _analysis  # noqa: E402 - 06-learn-style

#: kind -> (runner, lane) for jobs started by a request file. Each spec adds its own.
FILE_KINDS: _FileKinds = {
    # ── 02-agents-mcp-jobs ──
    **_project_jobs.KINDS,
    # ── 04-voice-music ──
    **_voice_jobs.KINDS,
    # ── 06-learn-style ──
    **_analysis.KINDS,
}

_state: dict[str, Any] = {"running": False, "job_sdk": False}
_runner: dict[str, _Runner] = {}
_swept: list[bool] = []  # non-empty once this process cleared old runs


def sweep_leftovers() -> int:
    """Once per gateway process: stop children a crashed gateway left running and
    delete the old ``runs/*`` folders. BLOCKING; never raises."""
    from . import procs

    if _swept:
        return 0
    _swept.append(True)
    try:
        count = procs.sweep_runs(_paths.runs_dir(), _paths.hyperframes_entry())
    except Exception:  # noqa: BLE001 - tidying must never stop the app starting
        logger.exception("motioncut: could not clear old runs")
        return 0
    if count:
        logger.info("motioncut: cleared %d old run folder(s)", count)
    return count


def state() -> dict[str, Any]:
    return dict(_state)


async def on_startup(ctx: Any) -> None:
    """Bind the context, register job kinds with ``ctx.job``, start the file runner. Idempotent."""
    _host.bind(ctx)
    job = getattr(ctx, "job", None)
    register = getattr(job, "register", None)
    if callable(register):
        # A re-enable hands a new JobSDK with no runners, so register every time.
        for kind, (fn, cancellable) in KINDS.items():
            register(kind, fn, cancellable=cancellable)
        _state["job_sdk"] = True
    else:
        _state["job_sdk"] = False
        _host.mark_degraded(ctx, "slow work is refused: this Kiro Crew has no job runner for apps")
    if "files" not in _runner:
        await asyncio.to_thread(sweep_leftovers)
        runner = _Runner(_paths.projects_dir, FILE_KINDS)
        runner.start()
        _runner["files"] = runner
    _state["running"] = True
    logger.info("motioncut: job runner started (job sdk: %s)", _state["job_sdk"])


async def on_shutdown(ctx: Any) -> None:  # noqa: ARG001 - kept for the hook ABI
    """Stop the runner. Idempotent."""
    runner = _runner.pop("files", None)
    if runner is not None:
        await asyncio.to_thread(runner.stop)
    _state["running"] = False
    logger.info("motioncut: job runner stopped")
