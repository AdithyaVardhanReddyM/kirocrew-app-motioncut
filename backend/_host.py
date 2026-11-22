"""Every place Motioncut reaches into the Kiro Crew gateway, in one module.

Same pattern as PPTX Maker's ``backend/_host.py``: public App Kit seams are read
off ``ctx`` with ``getattr``; host controls with no seam yet (sandboxed spawn,
verified downloader) are looked up lazily through :func:`_host_attr`. When one is
missing, the operation that needs it is refused, never run without it.
``tests/fakehost.py`` answers :func:`_host_attr` so tests need no Kiro Crew.
"""

from __future__ import annotations

import importlib
import threading
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Awaitable, Callable

APP_NAME = "motioncut"

#: The App Kit seam level this app is written against. shortcut: level 1 like
#: PPTX Maker; raise it when a spec needs a newer seam (verify in task 1 of 01).
REQUIRED_SDK_LEVEL = 1


def _host_attr(module: str, name: str) -> Any | None:
    """``module.name`` from the running gateway, or ``None`` when it has none."""
    try:
        mod = importlib.import_module(module)
    except Exception:  # noqa: BLE001 - any import failure means "not provided"
        return None
    return getattr(mod, name, None)


@dataclass(frozen=True)
class Route:
    """One ``hooks.routes`` record. ``path`` is relative to ``/api/apps/motioncut``."""

    method: str
    path: str
    handler: Callable[[Any, Any], Awaitable[Any]]


_ctx: Any | None = None
_ctx_lock = threading.Lock()


def bind(ctx: Any) -> None:
    """Remember the context the gateway handed to a hook. A later one replaces it."""
    global _ctx
    with _ctx_lock:
        _ctx = ctx


def bound() -> Any | None:
    with _ctx_lock:
        return _ctx


def data_dir() -> Path:
    """The app's data directory. Raises rather than guess when no context is bound."""
    path = getattr(bound(), "data_dir", None)
    if path is None:
        raise RuntimeError("motioncut: no app context is bound")
    return Path(path)


def sdk_level(ctx: Any) -> int:
    level = getattr(ctx, "sdk_level", 0)
    return level if isinstance(level, int) and not isinstance(level, bool) else 0


def mark_degraded(ctx: Any, issue: str) -> None:
    """Report a missing capability through ``ctx.health`` when the host has it."""
    mark = getattr(getattr(ctx, "health", None), "mark_degraded", None)
    if callable(mark):
        mark(issue)


async def require_owner(ctx: Any, request: Any, operation: str) -> Any | None:
    """``None`` when the caller is the owner, else the refusal to return.

    Every mutating route calls this first. A gateway without the seam refuses everyone.
    """
    gate = getattr(ctx, "require_owner", None)
    if not callable(gate):
        from aiohttp import web

        return web.json_response(
            {"error": "owner authorization required", "code": "owner_only"}, status=403
        )
    return await gate(request, operation)
