"""ElevenLabs over HTTPS, standard library only (spec 04 req 3.2, 5.3, 5.4, 1.2).

The key is read from ``secrets_store`` at call time and lives only in the
``xi-api-key`` header of one request. Error texts never carry it: they are built
from the status code and ElevenLabs' own short message, with the key cut out.
Shapes were taken from ElevenLabs' API reference on 2026-11-23 and are NOT
tested live (no key here); tests use ``tests/fakehost.py``'s fake.
"""

from __future__ import annotations

import base64
import json
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

from .. import cache, secrets_store, timings
from .base import ProviderError, Speech, Voice

API = "https://api.elevenlabs.io"
TTS_MODEL = "eleven_multilingual_v2"
#: shortcut: newest music model on 2026-11-23 (music_v1, music_v2, music_v2_5); re-check in task 1.
MUSIC_MODEL = "music_v2_5"
SFX_MODEL = "eleven_text_to_sound_v2"
TIMEOUT = 90


def _open(req: urllib.request.Request, timeout: float) -> Any:
    """The one network call. Tests replace this."""
    return urllib.request.urlopen(req, timeout=timeout)  # noqa: S310 - fixed https host


def _call(method: str, path: str, body: dict[str, Any] | None = None, *, key: str | None = None) -> bytes:
    key = key or secrets_store.read()
    if not key:
        raise ProviderError("No ElevenLabs key is saved. Add it in Settings → Voice and music.")
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(f"{API}{path}", data=data, method=method, headers={
        "xi-api-key": key, "Content-Type": "application/json", "Accept": "*/*",
    })

    def once() -> bytes:
        try:
            with _open(req, TIMEOUT) as resp:
                raw: bytes = resp.read()
                return raw
        except urllib.error.HTTPError as exc:
            detail = _detail(exc).replace(key, "[key]")
            if exc.code == 429 or exc.code >= 500:
                raise cache.Retryable(f"ElevenLabs is busy ({exc.code}). {detail}".strip()) from None
            if exc.code == 401:
                raise ProviderError("ElevenLabs refused the key (401). Check it in Settings.") from None
            raise ProviderError(f"ElevenLabs said no ({exc.code}). {detail}".strip()) from None
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            raise cache.Retryable(f"Could not reach ElevenLabs ({type(exc).__name__})") from None

    try:
        return cache.retry_once(once)
    except cache.Retryable as exc:
        raise ProviderError(str(exc)) from None


def _detail(exc: urllib.error.HTTPError) -> str:
    try:
        body = json.loads(exc.read() or b"{}")
    except (ValueError, OSError):
        return ""
    detail = body.get("detail") if isinstance(body, dict) else None
    if isinstance(detail, dict):
        detail = detail.get("message") or detail.get("status")
    return str(detail or "")[:200]


def _json(raw: bytes) -> dict[str, Any]:
    try:
        data = json.loads(raw)
    except ValueError:
        raise ProviderError("ElevenLabs sent an answer Motioncut could not read") from None
    if not isinstance(data, dict):
        raise ProviderError("ElevenLabs sent an answer Motioncut could not read")
    return data


def account(key: str | None = None) -> dict[str, Any]:
    """Plan name and characters left (the Settings **Test** button)."""
    data = _json(_call("GET", "/v1/user/subscription", key=key))
    limit, used = int(data.get("character_limit") or 0), int(data.get("character_count") or 0)
    return {"plan": str(data.get("tier") or "unknown"), "charsLeft": max(0, limit - used), "charLimit": limit}


class ElevenLabs:
    name = "elevenlabs"

    def voices(self) -> list[Voice]:
        data = _json(_call("GET", "/v1/voices"))
        return [Voice(str(v.get("voice_id")), str(v.get("name") or v.get("voice_id")), str(v.get("preview_url") or ""))
                for v in data.get("voices") or [] if isinstance(v, dict) and v.get("voice_id")]

    def speak(self, text: str, voice: str, out: Path, settings: dict[str, Any]) -> Speech:
        if not voice:
            raise ProviderError("Pick an ElevenLabs voice in Settings → Voice and music first")
        body = {"text": text, "model_id": TTS_MODEL, "voice_settings": {
            "stability": settings.get("stability", 0.5), "speed": settings.get("speed", 1.0)}}
        data = _json(_call("POST", f"/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128", body))
        try:
            audio = base64.b64decode(data["audio_base64"])
        except (KeyError, TypeError, ValueError):
            raise ProviderError("ElevenLabs sent no audio") from None
        align = data.get("alignment") or data.get("normalized_alignment") or {}
        words = timings.words_from_chars(
            list(align.get("characters") or []),
            list(align.get("character_start_times_seconds") or []),
            list(align.get("character_end_times_seconds") or []),
        )
        out = out.with_suffix(".mp3")
        out.write_bytes(audio)
        return Speech(out, words)

    def compose(self, prompt: str, length: float, out: Path) -> Path:
        ms = int(max(3.0, min(600.0, length)) * 1000)
        audio = _call("POST", "/v1/music?output_format=mp3_44100_128",
                      {"prompt": prompt, "music_length_ms": ms, "model_id": MUSIC_MODEL, "force_instrumental": True})
        out = out.with_suffix(".mp3")
        out.write_bytes(audio)
        return out

    def effect(self, prompt: str, length: float, out: Path) -> Path:
        secs = round(max(0.5, min(30.0, length)), 2)
        audio = _call("POST", "/v1/sound-generation?output_format=mp3_44100_128",
                      {"text": prompt, "duration_seconds": secs, "model_id": SFX_MODEL})
        out = out.with_suffix(".mp3")
        out.write_bytes(audio)
        return out
