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


# ── 01-engine-setup: scrub, audit, sandboxed spawn, verified download ────────

#: What a text the gateway could not scan is replaced with. Never the text itself.
WITHHELD = "[withheld: this Kiro Crew could not scan it]"

NO_HOST_SANDBOX = (
    "This Kiro Crew does not provide the sandboxed process launch Motioncut needs "
    "to run the video engine safely, so nothing was run. Update Kiro Crew."
)


def scrub(text: str) -> str:
    """*text* through ``ctx.scrub.outbound``; :data:`WITHHELD` when it cannot be scanned."""
    outbound = getattr(getattr(bound(), "scrub", None), "outbound", None)
    if not callable(outbound):
        return WITHHELD
    try:
        cleaned = getattr(outbound(text), "text", None)
    except Exception:  # noqa: BLE001 - fail closed: withhold, never serve unscanned
        return WITHHELD
    return cleaned if isinstance(cleaned, str) else WITHHELD


def audit(operation: str, outcome: str, *, resources: str = "", error: str = "") -> None:
    """One row through ``ctx.audit.record``. Never breaks the operation."""
    record = getattr(getattr(bound(), "audit", None), "record", None)
    if not callable(record):
        return
    try:
        record(operation, outcome, resources=scrub(resources)[:200], error=scrub(error)[:200])
    except Exception:  # noqa: BLE001 - auditing must never break the operation
        pass


class SandboxUnavailableError(RuntimeError):
    """No child was started: the gateway could not (or cannot) sandbox it."""


def sandboxed_spawn_argv(
    argv: list[str], mode: str = "strict", **kwargs: Any
) -> tuple[list[str], dict[str, str], str | None]:
    """The gateway's sandbox chokepoint: ``(wrapped argv, scrubbed env, cleanup path)``."""
    impl = _host_attr("kiro_crew.sandbox", "sandboxed_spawn_argv")
    if not callable(impl):
        raise SandboxUnavailableError(NO_HOST_SANDBOX)
    err = _host_attr("kiro_crew.sandbox", "SandboxUnavailableError")
    errors = (err,) if isinstance(err, type) and issubclass(err, BaseException) else ()
    try:
        result: tuple[list[str], dict[str, str], str | None] = impl(argv, mode, **kwargs)
    except errors as exc:
        raise SandboxUnavailableError(str(exc)) from exc
    return result


def popen_limited(argv: list[str], **kwargs: Any) -> Any:
    """``subprocess.Popen`` with the gateway's resource limits. Refused without it."""
    impl = _host_attr("kiro_crew.sandbox", "popen_limited")
    if not callable(impl):
        raise SandboxUnavailableError(NO_HOST_SANDBOX)
    return impl(argv, **kwargs)


def download_to(dest: Path, url: str, **kwargs: Any) -> tuple[bool, str]:
    """The gateway's sha256-verifying, https-only downloader: ``(ok, error)``."""
    impl = _host_attr("kiro_crew.asset_downloader", "download_to")
    if not callable(impl):
        return False, "this Kiro Crew has no verified downloader (update Kiro Crew)"
    result: tuple[bool, str] = impl(dest, url, **kwargs)
    return result
