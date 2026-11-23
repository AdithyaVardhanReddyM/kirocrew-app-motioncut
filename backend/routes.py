"""The ``backend.hooks.routes`` hook: one route table, one section per spec.

Paths are relative to ``/api/apps/motioncut``. A ``{param}`` matches exactly one
path segment and there is no tail form, so nested project files need fixed-depth
routes. ``/config`` is taken by the gateway: settings live under ``/settings``.
Every mutating route calls ``_host.require_owner`` first, scrubs served text with
``ctx.scrub`` and audits with ``ctx.audit``.

Each spec adds rows ONLY inside its own section below, so parallel PRs do not
touch each other's lines.
"""

from __future__ import annotations

from typing import Any, Awaitable, Callable

from . import _host

_Handler = Callable[[Any, Any], Awaitable[Any]]

# ── 01-engine-setup: /setup/* ───────────────────────────────────────────────
from .setup import routes as _setup_routes  # noqa: E402 - kept inside this section

ENGINE_ROUTES: tuple[tuple[str, str, _Handler], ...] = _setup_routes.ROUTES

# ── 02-agents-mcp-jobs: /projects, /projects/{project_id}, /jobs/* ──────────
from . import project_routes as _project_routes  # noqa: E402 - kept inside this section

PROJECT_ROUTES: tuple[tuple[str, str, _Handler], ...] = _project_routes.ROUTES

# ── 03-editor: /projects/{project_id}/files/..., /timeline, /notes, /render ─
from . import editor_routes as _editor_routes  # noqa: E402 - kept inside this section

EDITOR_ROUTES: tuple[tuple[str, str, _Handler], ...] = _editor_routes.ROUTES

# ── 04-voice-music: /settings/voice, /settings/elevenlabs/* ────────────────
from . import voice_routes as _voice_routes  # noqa: E402 - kept inside this section

VOICE_ROUTES: tuple[tuple[str, str, _Handler], ...] = _voice_routes.ROUTES

# ── 05-styles-blocks: /styles, /styles/{style_id}, /blocks ──────────────────
from . import style_routes as _style_routes  # noqa: E402 - kept inside this section

STYLE_ROUTES: tuple[tuple[str, str, _Handler], ...] = _style_routes.ROUTES

# ── 06-learn-style: /styles/learn/*, /styles/mine/{style_id} ───────────────
from . import learn_routes as _learn_routes  # noqa: E402 - kept inside this section

LEARN_ROUTES: tuple[tuple[str, str, _Handler], ...] = _learn_routes.ROUTES

ROUTES: tuple[tuple[str, str, _Handler], ...] = (
    *ENGINE_ROUTES,
    *PROJECT_ROUTES,
    *EDITOR_ROUTES,
    *VOICE_ROUTES,
    *STYLE_ROUTES,
    *LEARN_ROUTES,
)


def register_routes(ctx: Any) -> list[_host.Route]:
    """Bind *ctx* and return the route records. Touches no file."""
    _host.bind(ctx)
    if _host.sdk_level(ctx) < _host.REQUIRED_SDK_LEVEL or not callable(
        getattr(ctx, "require_owner", None)
    ):
        _host.mark_degraded(ctx, "every change is refused: this Kiro Crew has no owner gate for apps")
    return [_host.Route(method, path, handler) for method, path, handler in ROUTES]
