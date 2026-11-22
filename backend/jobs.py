"""The job runner skeleton, started and stopped by ``backend.hooks``.

Two ways in, one runner (see spec 02, "Where each tool runs"):

* Page-started work goes through the host's ``ctx.job`` (``JobSDK``): kinds are
  registered here in ``on_startup`` and started from routes.
* MCP-started work cannot call ``ctx.job`` (the tool server is a separate,
  sandboxed process), so it writes ``<project>/jobs/<id>.request.json`` and the
  runner's watcher picks it up. The watcher lands in spec 02.

Specs add job kinds to ``KINDS`` only; they do not change the hooks.
"""

from __future__ import annotations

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

_state: dict[str, Any] = {"running": False, "job_sdk": False}


def state() -> dict[str, Any]:
    return dict(_state)


async def on_startup(ctx: Any) -> None:
    """Bind the context and register job kinds with ``ctx.job``. Idempotent."""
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
    _state["running"] = True
    logger.info("motioncut: job runner started (job sdk: %s)", _state["job_sdk"])


async def on_shutdown(ctx: Any) -> None:  # noqa: ARG001 - kept for the hook ABI
    """Stop the runner. Idempotent."""
    _state["running"] = False
    logger.info("motioncut: job runner stopped")
