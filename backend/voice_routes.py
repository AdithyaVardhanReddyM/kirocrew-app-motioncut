"""Handlers for Settings → Voice and music and project audio (spec 04). Listed in ``routes.py`` ``VOICE_ROUTES``.

Contract for spec 00's Settings screen and the editor timeline (all JSON). The
ElevenLabs key goes in once and never comes back out: no answer carries it.

| Route | Body / answer |
| --- | --- |
| ``GET /settings/voice`` | ``{settings, choices, elevenlabs: {hasKey, canSave, reason}, musicNote, musicFolderMissing}`` |
| ``PUT /settings/voice`` | any of ``settings`` keys -> ``{settings}`` (owner) |
| ``GET /settings/voice/voices?provider=local|elevenlabs`` | ``{provider, default, voices: [{id, name, preview}]}`` |
| ``POST /settings/elevenlabs/key`` | ``{key}`` -> tests it, saves it -> ``{ok, plan, charsLeft}`` (owner) |
| ``DELETE /settings/elevenlabs/key`` | ``{ok}`` (owner) |
| ``POST /settings/elevenlabs/test`` | ``{ok, plan, charsLeft}`` with the saved key (owner) |
| ``GET /projects/{project_id}/audio`` | ``{narration: [...], music: [...], sfx: [...]}``, each with its words or beats |
"""

from __future__ import annotations

import asyncio
from pathlib import Path
from typing import Any

from aiohttp import web

from . import _host, job_files, paths, safe_path, secrets_store, settings
from .providers import elevenlabs, local
from .providers.base import ProviderError


def _refuse(message: str, status: int, code: str) -> web.Response:
    return web.json_response({"error": _host.scrub(message), "code": code}, status=status)


async def _body(request: Any) -> dict[str, Any]:
    try:
        data = await request.json()
    except Exception:  # noqa: BLE001 - any bad body is the same refusal
        return {}
    return data if isinstance(data, dict) else {}


def _key_state(ctx: Any) -> dict[str, Any]:
    reason = secrets_store.refusal(ctx)
    return {"hasKey": secrets_store.has_key(), "canSave": reason is None, "reason": reason or ""}


async def read_settings(request: Any, ctx: Any) -> web.Response:  # noqa: ARG001
    _host.bind(ctx)
    conf = settings.load()
    folder = str(conf.get("musicFolder") or "")
    return web.json_response({
        "settings": conf, "choices": {k: list(v) for k, v in settings.CHOICES.items()},
        "elevenlabs": _key_state(ctx), "musicNote": settings.MUSIC_NOTE,
        "musicFolderMissing": bool(folder) and not await asyncio.to_thread(Path(folder).is_dir),
    })


async def write_settings(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    if (denied := await _host.require_owner(ctx, request, "voice_settings")) is not None:
        return denied
    body = await _body(request)
    try:
        data = await asyncio.to_thread(settings.save, body)
    except ValueError as exc:
        return _refuse(str(exc), 400, "bad_settings")
    _host.audit("voice_settings", "ok", resources=",".join(sorted(settings.clean(body))))
    return web.json_response({"settings": data})


async def list_voices(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    provider = request.query.get("provider") or settings.load()["narration"]
    if provider not in ("local", "elevenlabs"):
        return _refuse("provider must be local or elevenlabs", 400, "bad_provider")
    speaker: Any = elevenlabs.ElevenLabs() if provider == "elevenlabs" else local.Local()
    try:
        found = await asyncio.to_thread(speaker.voices)
    except ProviderError as exc:
        return _refuse(str(exc), 502, "provider_failed")
    conf = settings.load()
    return web.json_response({
        "provider": provider, "default": conf["elevenlabsVoice"] if provider == "elevenlabs" else conf["localVoice"],
        "voices": [{"id": v.id, "name": _host.scrub(v.name), "preview": v.preview} for v in found],
    })


async def save_key(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    if (denied := await _host.require_owner(ctx, request, "elevenlabs_key")) is not None:
        return denied
    reason = secrets_store.refusal(ctx)
    if reason:
        _host.mark_degraded(ctx, reason)
        _host.audit("elevenlabs_key", "refused", error="sdk level below 10")
        return _refuse(reason, 403, "key_refused")
    body = await _body(request)
    try:
        key = secrets_store.check(body.get("key"))
        acct = await asyncio.to_thread(elevenlabs.account, key)
        await asyncio.to_thread(secrets_store.save, key)
    except (ValueError, ProviderError) as exc:
        _host.audit("elevenlabs_key", "failed", error=type(exc).__name__)
        return _refuse(str(exc), 400, "bad_key")
    _host.audit("elevenlabs_key", "ok")
    return web.json_response({"ok": True, "plan": acct["plan"], "charsLeft": acct["charsLeft"]})


async def delete_key(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    if (denied := await _host.require_owner(ctx, request, "elevenlabs_key_delete")) is not None:
        return denied
    await asyncio.to_thread(secrets_store.delete)
    _host.audit("elevenlabs_key_delete", "ok")
    return web.json_response({"ok": True})


async def test_key(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    if (denied := await _host.require_owner(ctx, request, "elevenlabs_test")) is not None:
        return denied
    try:
        acct = await asyncio.to_thread(elevenlabs.account)
    except ProviderError as exc:
        _host.audit("elevenlabs_test", "failed")
        return _refuse(str(exc), 400, "test_failed")
    _host.audit("elevenlabs_test", "ok")
    return web.json_response({"ok": True, "plan": acct["plan"], "charsLeft": acct["charsLeft"]})


def _audio(project: Any) -> dict[str, list[dict[str, Any]]]:
    out: dict[str, list[dict[str, Any]]] = {"narration": [], "music": [], "sfx": []}
    for kind in out:
        folder = project / "audio" / kind
        for f in sorted(folder.glob("*")) if folder.is_dir() else []:
            if f.suffix.lower() not in local.AUDIO or f.name.startswith("."):
                continue
            rel = f.relative_to(project).as_posix()
            row: dict[str, Any] = {"file": rel, "sizeBytes": f.stat().st_size}
            if kind == "narration":
                words = job_files.read_json(folder / f"{f.stem}.words.json") or {}
                row |= {"scene": f.stem, "words": words.get("words", []), "cues": words.get("cues", [])}
            else:
                beats = job_files.read_json(project / "beats" / f"{rel}.json") or {}
                row |= {"bpm": beats.get("bpm"), "beatTimes": beats.get("beatTimes", [])}
            out[kind].append(row)
    return out


async def project_audio(request: Any, ctx: Any) -> web.Response:
    _host.bind(ctx)
    try:
        project = safe_path.project_dir(paths.projects_dir(), request.match_info.get("project_id", ""))
    except safe_path.PathRefused as exc:
        return _refuse(str(exc), 404, "no_project")
    data = await asyncio.to_thread(_audio, project)
    for row in data["narration"]:
        for item in (*row["words"], *row["cues"]):
            item["text"] = _host.scrub(str(item.get("text", "")))
    return web.json_response(data)


ROUTES = (
    ("GET", "/settings/voice", read_settings),
    ("PUT", "/settings/voice", write_settings),
    ("GET", "/settings/voice/voices", list_voices),
    ("POST", "/settings/elevenlabs/key", save_key),
    ("DELETE", "/settings/elevenlabs/key", delete_key),
    ("POST", "/settings/elevenlabs/test", test_key),
    ("GET", "/projects/{project_id}/audio", project_audio),
)
