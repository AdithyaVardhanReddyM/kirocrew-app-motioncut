"""Spec 04: settings, the key never leaving the backend, timings, cache, retry, narration via a fake ElevenLabs."""

from __future__ import annotations

import asyncio
import json
import logging
from pathlib import Path
from typing import Any

import pytest

from backend import _host, cache, job_files, secrets_store, settings, timings, voice_jobs, voice_routes
from backend.providers import elevenlabs, local
from backend.providers.base import ProviderError
from backend.runner import Job
from fakehost import FakeElevenLabs, FakeScrub

KEY = "sk_test_0123456789abcdef0123456789"


class Req:
    def __init__(self, body: Any = None, query: dict[str, str] | None = None, match: dict[str, str] | None = None):
        self._body, self.query, self.match_info = body, query or {}, match or {}

    async def json(self) -> Any:
        return self._body


def call(handler: Any, ctx: Any, req: Req) -> tuple[int, dict[str, Any]]:
    resp = asyncio.run(handler(req, ctx))
    return resp.status, json.loads(resp.body)


@pytest.fixture
def host(ctx: Any, monkeypatch: pytest.MonkeyPatch) -> Any:
    ctx.scrub = FakeScrub()
    ctx.sdk_level = 10
    _host.bind(ctx)
    fake = FakeElevenLabs()
    monkeypatch.setattr(elevenlabs, "_open", fake)
    ctx.fake = fake
    return ctx


def test_word_timings_from_characters() -> None:
    chars = list("Hi  there.")
    words = timings.words_from_chars(chars, [i * 0.1 for i in range(10)], [i * 0.1 + 0.1 for i in range(10)])
    assert words == [{"id": "w0", "text": "Hi", "start": 0.0, "end": 0.2},
                     {"id": "w1", "text": "there.", "start": 0.4, "end": 1.0}]
    assert timings.cues(words + [{"id": "w2", "text": "Next", "start": 1.2, "end": 1.5}])[0]["text"] == "Hi there."


def test_cache_key_is_stable_and_retry_is_once() -> None:
    assert cache.key("local", "af_heart", {"a": 1, "b": 2}, "x") == cache.key("local", "af_heart", {"b": 2, "a": 1}, "x")
    assert cache.key("local", "af_heart", {}, "x") != cache.key("local", "af_heart", {}, "y")
    calls: list[int] = []

    def flaky() -> int:
        calls.append(1)
        raise cache.Retryable("busy")

    with pytest.raises(cache.Retryable):
        cache.retry_once(flaky)
    assert len(calls) == 2


def test_settings_are_checked(host: Any) -> None:
    assert settings.load()["narration"] == "local"
    assert settings.save({"narration": "off", "speed": 1.1})["speed"] == 1.1
    for bad in ({"narration": "loud"}, {"speed": 9}, {"elevenlabsVoice": "../x"}, {"musicFolder": "rel/x"}):
        with pytest.raises(ValueError):
            settings.save(bad)


def test_key_is_refused_below_level_10(host: Any) -> None:
    host.sdk_level = 9
    status, body = call(voice_routes.save_key, host, Req({"key": KEY}))
    assert status == 403 and body["code"] == "key_refused"
    assert host.health.issues and not secrets_store.has_key()


def test_key_never_leaves_the_backend(host: Any, caplog: pytest.LogCaptureFixture) -> None:
    caplog.set_level(logging.DEBUG)
    status, body = call(voice_routes.save_key, host, Req({"key": KEY}))
    assert status == 200 and body == {"ok": True, "plan": "creator", "charsLeft": 99000}
    assert host.fake.requests[0].get_header("Xi-api-key") == KEY
    answers = [body]
    for handler, req in ((voice_routes.read_settings, Req()), (voice_routes.test_key, Req()),
                         (voice_routes.list_voices, Req(query={"provider": "elevenlabs"}))):
        status, body = call(handler, host, req)
        assert status == 200
        answers.append(body)
    assert answers[1]["elevenlabs"] == {"hasKey": True, "canSave": True, "reason": ""}
    assert KEY not in json.dumps(answers) and KEY not in caplog.text
    host.fake.fail = [401]
    status, body = call(voice_routes.test_key, host, Req())
    assert status == 400 and KEY not in json.dumps(body)


def test_owner_gate(host: Any) -> None:
    host.owner = False
    for handler in (voice_routes.write_settings, voice_routes.save_key, voice_routes.test_key, voice_routes.delete_key):
        assert call(handler, host, Req({"key": KEY}))[0] == 403


def _job(project: Path, kind: str, **args: Any) -> Job:
    return Job("j1", kind, project, args)


def test_elevenlabs_narration_is_cached(host: Any, tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(voice_jobs, "_beats", lambda *a: None)
    secrets_store.save(KEY)
    settings.save({"narration": "elevenlabs", "elevenlabsVoice": "v1"})
    project = tmp_path / "p"
    project.mkdir()
    first = voice_jobs.narrate(_job(project, "narrate", scene="intro", text="Hello big world."))
    assert first["cached"] is False and first["file"] == "audio/narration/intro.mp3"
    words = job_files.read_json(project / first["words"])
    assert [w["text"] for w in words["words"]] == ["Hello", "big", "world."]
    again = voice_jobs.narrate(_job(project, "narrate", scene="intro", text="Hello big world."))
    assert again["cached"] is True
    tts_calls = [r for r in host.fake.requests if "with-timestamps" in r.full_url]
    assert len(tts_calls) == 1


def test_busy_api_is_retried_once_then_fails(host: Any) -> None:
    secrets_store.save(KEY)
    host.fake.fail = [503, 503, 503]
    with pytest.raises(ProviderError):
        elevenlabs.account()
    assert len(host.fake.requests) == 2


def test_music_make_asks_first_and_sfx_uses_the_library(host: Any, tmp_path: Path,
                                                         monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(voice_jobs, "_beats", lambda *a: None)
    project = tmp_path / "p"
    project.mkdir()
    with pytest.raises(ProviderError, match="Ask the user first"):
        voice_jobs.music_make(_job(project, "music_make", prompt="calm piano"))
    out = voice_jobs.sfx_make(_job(project, "sfx_make", prompt="a soft whoosh transition"))
    assert out["file"].startswith("audio/sfx/whoosh") and (project / out["file"]).is_file()
    assert local.pick([{"tags": ["sad"]}, {"tags": ["happy"]}], "happy song")["tags"] == ["happy"]


def test_local_narration_without_kokoro_says_so(host: Any, tmp_path: Path) -> None:
    project = tmp_path / "p"
    project.mkdir()
    with pytest.raises(ProviderError, match="Local voices are not set up"):
        voice_jobs.narrate(_job(project, "narrate", scene="intro", text="Hi"))
