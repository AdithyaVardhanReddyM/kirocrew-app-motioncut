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
    assert settings.load()["narration"] == "off"
    assert settings.save({"narration": "local", "speed": 1.1})["speed"] == 1.1
    for bad in ({"narration": "loud"}, {"speed": 9}, {"elevenlabsVoice": "../x"}, {"musicFolder": "rel/x"}):
        with pytest.raises(ValueError):
            settings.save(bad)


def test_key_stays_in_memory_below_level_10(host: Any, tmp_path: Path) -> None:
    host.sdk_level = 9
    status, body = call(voice_routes.save_key, host, Req({"key": KEY}))
    assert status == 200 and body["ok"]
    assert secrets_store.read() == KEY and not secrets_store._file().exists()
    assert not any(KEY in f.read_text(errors="ignore") for f in tmp_path.rglob("*") if f.is_file())
    state = call(voice_routes.read_settings, host, Req())[1]["elevenlabs"]
    assert state["hasKey"] and state["memoryOnly"] and state["note"] and KEY not in json.dumps(state)
    assert call(voice_routes.delete_key, host, Req())[0] == 200
    assert not secrets_store.has_key()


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
    assert answers[1]["elevenlabs"] == {"hasKey": True, "canSave": True, "reason": "", "memoryOnly": False, "note": ""}
    assert secrets_store._file().exists()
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
    settings.save({"narration": "local"})
    project = tmp_path / "p"
    project.mkdir()
    with pytest.raises(ProviderError, match="Local voices are not set up"):
        voice_jobs.narrate(_job(project, "narrate", scene="intro", text="Hi"))


def test_a_missing_music_folder_is_kept_and_other_values_survive(host: Any, tmp_path: Path) -> None:
    gone = str(tmp_path / "unplugged-drive" / "Music")
    job_files.write_json(host.data_dir / "voice.json",
                         {"narration": "loud", "speed": 1.1, "musicFolder": gone, "stability": 0.2})
    conf = settings.load()
    assert conf["musicFolder"] == gone and conf["speed"] == 1.1 and conf["stability"] == 0.2
    assert conf["narration"] == "off"  # only the bad value falls back
    assert settings.save({"speed": 0.9})["musicFolder"] == gone
    assert job_files.read_json(host.data_dir / "voice.json")["musicFolder"] == gone
    with pytest.raises(ValueError):
        settings.save({"musicFolder": gone})  # a new choice must exist
    status, body = call(voice_routes.read_settings, host, Req())
    assert status == 200 and body["musicFolderMissing"] is True


# ── clip tags: where and how long each sound plays ──────────────────────────


def _wav(path: Path, seconds: float, rate: int = 8000) -> Path:
    import wave

    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(b"\0\0" * int(seconds * rate))
    return path


def _mounted_project(tmp_path: Path, scenes: dict[str, float]) -> Path:
    project = tmp_path / "p"
    project.mkdir()
    hosts = "".join(
        f'<div id="{sid}" data-composition-id="{sid}" data-composition-src="compositions/{sid}.html" '
        f'data-start="{start:g}" data-duration="4" data-track-index="1"></div>' for sid, start in scenes.items())
    (project / "index.html").write_text(
        f'<div id="root" data-composition-id="main" data-start="0" data-duration="20">{hosts}</div>', encoding="utf-8")
    return project


def _attrs(tag: str) -> dict[str, str]:
    import re

    return dict(re.findall(r'([a-z-]+)="([^"]*)"', tag))


def test_narration_clip_starts_with_its_scene(host: Any, tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(voice_jobs, "_ffprobe", lambda: None)
    secrets_store.save(KEY)
    settings.save({"narration": "elevenlabs", "elevenlabsVoice": "v1"})
    project = _mounted_project(tmp_path, {"intro": 0, "point": 6.5})
    out = voice_jobs.narrate(_job(project, "narrate", scene="point", text="Hello big world."))
    clip = _attrs(out["clip"])
    assert clip["id"] == "vo-point" and clip["data-start"] == "6.5" and clip["data-track-index"] == "8"
    words = job_files.read_json(project / out["words"])["words"]
    assert float(clip["data-duration"]) == out["duration"] == words[-1]["end"]
    assert out["start"] == 6.5 and "note" not in out
    lone = voice_jobs.narrate(_job(project, "narrate", scene="later", text="Not mounted yet."))
    assert _attrs(lone["clip"])["data-start"] == "0" and "data-start" in lone["note"]


def test_local_narration_without_words_is_measured_and_not_cached(
        host: Any, tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    from backend import paths
    from backend.providers.base import Speech

    settings.save({"narration": "local"})
    spoken: list[str] = []

    def speak(self: Any, text: str, voice: str, out: Path, conf: dict[str, Any]) -> Speech:
        spoken.append(text)
        audio = _wav(out.with_suffix(".wav"), 2.5)
        return Speech(audio, local.transcribe(audio, out.parent, "k"))  # as the real one does

    monkeypatch.setattr(local.Local, "speak", speak)
    monkeypatch.setattr(local, "transcribe", lambda *a: [])
    project = _mounted_project(tmp_path, {"intro": 0})
    first = voice_jobs.narrate(_job(project, "narrate", scene="intro", text="Hello there."))
    assert first["duration"] == 2.5 and _attrs(first["clip"])["data-duration"] == "2.5"
    assert first["captions"].startswith("none") and first["cached"] is False
    again = voice_jobs.narrate(_job(project, "narrate", scene="intro", text="Hello there."))
    assert again["cached"] is False and len(spoken) == 2  # no words: voiced again, so whisper can add them
    monkeypatch.setattr(local, "transcribe",
                        lambda *a: [{"text": "Hello", "start": 0.1, "end": 0.5}, {"text": "there.", "start": 0.6, "end": 1}])
    third = voice_jobs.narrate(_job(project, "narrate", scene="intro", text="Hello there."))
    assert third["captions"] == "ok" and third["wordCount"] == 2
    assert not list(paths.runs_dir().glob("voice-*"))


def test_an_old_cached_take_without_words_is_transcribed_on_a_hit(
        host: Any, tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    project = _mounted_project(tmp_path, {"intro": 0})
    conf = settings.save({"narration": "local"})
    params = {"speed": conf["speed"]}
    h = cache.key("local", conf["localVoice"], params, "Hi you.")
    cache.put(h, _wav(tmp_path / "old.wav", 1.0), {"words": []})
    monkeypatch.setattr(local.Local, "speak", lambda *a: pytest.fail("a cached take is not voiced again"))
    monkeypatch.setattr(local, "transcribe", lambda *a: [{"text": "Hi", "start": 0, "end": 0.3},
                                                         {"text": "you.", "start": 0.4, "end": 0.8}])
    out = voice_jobs.narrate(_job(project, "narrate", scene="intro", text="Hi you."))
    assert out["cached"] is True and out["captions"] == "ok"
    assert len(cache.get(h)[1]["words"]) == 2


def test_the_scratch_folder_goes_even_when_a_provider_fails(
        host: Any, tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    from backend import paths

    def speak(self: Any, text: str, voice: str, out: Path, conf: dict[str, Any]) -> Any:
        _wav(out.with_suffix(".wav"), 0.5)
        raise ProviderError("Kokoro fell over")

    monkeypatch.setattr(local.Local, "speak", speak)
    with pytest.raises(ProviderError):
        voice_jobs.narrate(_job(_mounted_project(tmp_path, {}), "narrate", scene="intro", text="Hi"))
    assert not list(paths.runs_dir().glob("voice-*"))


def test_music_is_quiet_under_planned_narration_and_clip_ids_are_unique(
        host: Any, tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(voice_jobs, "_beats", lambda *a: None)
    folder = tmp_path / "Music"
    _wav(folder / "calm piano.wav", 3.0)
    settings.save({"musicFolder": str(folder)})
    project = _mounted_project(tmp_path, {"intro": 0})
    loud = voice_jobs.music_pick(_job(project, "music_pick", mood="calm"))
    assert loud["volume"] == voice_jobs.MUSIC_ALONE and _attrs(loud["clip"])["data-duration"] == "20"
    (project / "brief.md").write_text("# Brief\n\n- Sound: narrated, soft music under it\n", encoding="utf-8")
    quiet = voice_jobs.music_pick(_job(project, "music_pick", mood="calm", length=12))
    assert quiet["volume"] == voice_jobs.MUSIC_UNDER_VOICE
    assert _attrs(quiet["clip"])["data-volume"] == "0.12" and _attrs(quiet["clip"])["data-duration"] == "12"
    a, b = _attrs(loud["clip"])["id"], _attrs(quiet["clip"])["id"]
    assert a.startswith("music-calm-piano-") and b.startswith("music-calm-piano-") and a != b
    (project / "brief.md").write_text("Sound: text only, music\n", encoding="utf-8")
    assert voice_jobs.narrated(project) is False
    sfx = voice_jobs.sfx_make(_job(project, "sfx_make", prompt="a soft whoosh transition"))
    sid = _attrs(sfx["clip"])["id"]
    assert sid.startswith("sfx-") and not sid.startswith("sfx-sfx-") and sid != "sfx"
