"""A stand-in for the Kiro Crew gateway, so tests need no Kiro Crew install.

:class:`FakeCtx` is the ``AppContext`` the hooks receive, with the fields Motioncut
reads. :class:`FakeJobSDK` records ``register`` calls. Later specs add fakes here
(sandboxed spawn, downloader, scrub, audit) in their own section.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from typing import Any


@dataclass
class FakeHealth:
    issues: list[str] = field(default_factory=list)

    def mark_degraded(self, issue: str) -> None:
        self.issues.append(issue)


@dataclass
class FakeJobSDK:
    registered: dict[str, tuple[Any, bool]] = field(default_factory=dict)

    def register(self, kind: str, fn: Any, *, cancellable: bool = False) -> None:
        self.registered[kind] = (fn, cancellable)


@dataclass
class FakeCtx:
    data_dir: Path
    sdk_level: int = 9
    health: FakeHealth = field(default_factory=FakeHealth)
    job: Any = field(default_factory=FakeJobSDK)
    owner: bool = True

    async def require_owner(self, request: Any, operation: str) -> Any | None:  # noqa: ARG002
        if self.owner:
            return None
        from aiohttp import web

        return web.json_response({"error": "owner authorization required"}, status=403)


# ── 01-engine-setup fakes ───────────────────────────────────────────────────


@dataclass
class FakeScrubbed:
    text: str


class FakeScrub:
    """``ctx.scrub``: replaces the word SECRET, like a credential redactor."""

    def outbound(self, text: str) -> FakeScrubbed:
        return FakeScrubbed(text.replace("SECRET", "[REDACTED]"))


# ── 02-agents-mcp-jobs fakes ────────────────────────────────────────────────
# ── 03-editor fakes ─────────────────────────────────────────────────────────


@dataclass
class FakeRequest:
    """Just what the handlers read: ``match_info`` and ``await request.json()``."""

    match_info: dict[str, str] = field(default_factory=dict)
    body: Any = None

    async def json(self) -> Any:
        if self.body is None:
            raise ValueError("no body")
        return self.body


# ── 04-voice-music fakes ────────────────────────────────────────────────────
