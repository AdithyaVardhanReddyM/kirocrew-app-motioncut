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


class FakeResponse:
    def __init__(self, body: bytes) -> None:
        self.body = body

    def read(self) -> bytes:
        return self.body

    def __enter__(self) -> "FakeResponse":
        return self

    def __exit__(self, *exc: Any) -> None:
        return None


@dataclass
class FakeElevenLabs:
    """Stands in for ``providers.elevenlabs._open``: canned answers by path, every request kept.

    Shapes follow ElevenLabs' API reference (2026-11-23); not recorded from a live key.
    ``fail`` holds HTTP codes to raise, one per call, before answering normally.
    """

    requests: list[Any] = field(default_factory=list)
    fail: list[int] = field(default_factory=list)

    def __call__(self, req: Any, timeout: float) -> FakeResponse:  # noqa: ARG002
        import base64
        import io
        import json
        import urllib.error

        self.requests.append(req)
        if self.fail:
            code = self.fail.pop(0)
            raise urllib.error.HTTPError(req.full_url, code, "fake", {}, io.BytesIO(b'{"detail": "nope"}'))  # type: ignore[arg-type]
        path = req.full_url.split("elevenlabs.io", 1)[1]
        if path.startswith("/v1/user/subscription"):
            body: Any = {"tier": "creator", "character_count": 1000, "character_limit": 100000}
        elif path.startswith("/v1/voices"):
            body = {"voices": [{"voice_id": "v1", "name": "River", "preview_url": "https://x/p.mp3"}]}
        elif "/with-timestamps" in path:
            text = json.loads(req.data)["text"]
            body = {"audio_base64": base64.b64encode(b"ID3fake-mp3").decode(), "alignment": {
                "characters": list(text),
                "character_start_times_seconds": [i * 0.1 for i in range(len(text))],
                "character_end_times_seconds": [i * 0.1 + 0.1 for i in range(len(text))]}}
        else:  # /v1/music, /v1/sound-generation: raw audio bytes
            return FakeResponse(b"ID3fake-audio")
        return FakeResponse(json.dumps(body).encode())
