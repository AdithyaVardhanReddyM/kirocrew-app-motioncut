"""Request-file job kinds for voice, music and sound (spec 04). Listed in ``jobs.FILE_KINDS``.

Provider calls run only here, in the backend's runner (req 6.3): the tool server
writes a request and waits. Every result goes through ``cache`` first, so asking
again with the same inputs never pays twice (req 6.1).

Files written into a project:

| File | What |
| --- | --- |
| ``audio/narration/<scene>.wav|mp3`` | one scene's speech |
| ``audio/narration/<scene>.words.json`` | ``{words, cues, provider, voice, chars}`` |
| ``audio/music/<name>`` and ``audio/sfx/<name>`` | picked or made tracks |
| ``beats/<audio path>.json`` | ``{bpm, beatTimes}`` from ``hyperframes beats`` |
"""

from __future__ import annotations

import json
import re
import shutil
import uuid
from pathlib import Path
from typing import Any

from . import cache, hf_runner, job_files, paths, projects, settings, timings
from .providers import elevenlabs, local
from .providers.base import ProviderError
from .runner import FileKinds, Job

SCENE = re.compile(r"^[a-z0-9][a-z0-9-]{0,47}$")
MAX_TEXT = 5000
MAX_PROMPT = 500


def _text(job: Job, name: str, limit: int) -> str:
    value = str(job.args.get(name) or "").strip()
    if not value:
        raise ValueError(f"{name} is empty")
    if len(value) > limit:
        raise ValueError(f"{name} is over {limit} characters; split it")
    return value


def _length(job: Job, default: float, low: float, high: float) -> float:
    try:
        value = float(job.args.get("length") or default)
    except (TypeError, ValueError):
        raise ValueError("length must be seconds") from None
    return max(low, min(high, value))


def _scratch(name: str) -> Path:
    folder = paths.runs_dir() / f"voice-{uuid.uuid4().hex[:10]}"
    folder.mkdir(parents=True, exist_ok=True)
    return folder / name


def _place(src: Path, project: Path, rel_dir: str, stem: str) -> str:
    """Copy *src* into the project as ``<rel_dir>/<stem><ext>``; the project-relative path."""
    target = project / rel_dir / f"{stem}{src.suffix.lower()}"
    target.parent.mkdir(parents=True, exist_ok=True)
    for old in target.parent.glob(f"{stem}.*"):  # a re-voice may change mp3 <-> wav
        if old.suffix.lower() in local.AUDIO and old != target:
            old.unlink(missing_ok=True)
    tmp = target.with_name(f".{target.name}.part")
    shutil.copyfile(src, tmp)
    tmp.replace(target)
    return target.relative_to(project).as_posix()


def _done(scratch: Path) -> None:
    shutil.rmtree(scratch.parent, ignore_errors=True)


def _cached(provider: str, voice: str, params: dict[str, Any], text: str,
            make: Any) -> tuple[Path, dict[str, Any], bool]:
    """``(cached audio, meta, hit)``; *make()* returns ``(audio, meta)`` on a miss."""
    h = cache.key(provider, voice, params, text)
    hit = cache.get(h)
    if hit is not None:
        return hit[0], hit[1], True
    audio, meta = make()
    try:
        return cache.put(h, audio, meta), meta, False
    finally:
        _done(audio)


def _clip_tag(rel: str, start: float, length: float, track: int, volume: float) -> str:
    cid = re.sub(r"[^a-z0-9-]+", "-", Path(rel).stem.lower()).strip("-") or "audio"
    return (f'<audio id="{cid}" class="clip" src="{rel}" data-start="{start:g}" data-duration="{length:g}" '
            f'data-track-index="{track}" data-volume="{volume:g}"></audio>')


# ── voices ──────────────────────────────────────────────────────────────────


def voices(job: Job) -> dict[str, Any]:
    conf = settings.load()
    provider = str(job.args.get("provider") or conf["narration"])
    if provider == "off":
        return {"provider": "off", "voices": [], "message": "Narration is Off in Settings"}
    speaker = elevenlabs.ElevenLabs() if provider == "elevenlabs" else local.Local(job.key, job.project)
    found = [{"id": v.id, "name": v.name, "preview": v.preview} for v in speaker.voices()]
    default = conf["elevenlabsVoice"] if provider == "elevenlabs" else conf["localVoice"]
    return {"provider": provider, "default": default, "voices": found, "message": f"{len(found)} voice(s)"}


# ── narration ───────────────────────────────────────────────────────────────


def narrate(job: Job) -> dict[str, Any]:
    scene = str(job.args.get("scene") or "")
    if not SCENE.match(scene):
        raise ValueError("scene must be a scene id like intro or scene-2")
    text = _text(job, "text", MAX_TEXT)
    conf = settings.load()
    provider = conf["narration"]
    if provider == "off":
        raise ProviderError("Narration is Off in Settings. Make this video with on-screen text and music.")
    voice = settings.voice_id(job.args.get("voice") or "", "voice") or (
        conf["elevenlabsVoice"] if provider == "elevenlabs" else conf["localVoice"])
    params: dict[str, Any] = {"speed": conf["speed"]}
    if provider == "elevenlabs":
        params |= {"stability": conf["stability"], "model": elevenlabs.TTS_MODEL}
    speaker: Any = elevenlabs.ElevenLabs() if provider == "elevenlabs" else local.Local(job.key, job.project)

    def make() -> tuple[Path, dict[str, Any]]:
        job.progress(0.1, f"Voicing {scene} ({len(text)} characters)")
        speech = speaker.speak(text, voice, _scratch(scene), params)
        return speech.audio, {"words": speech.words}

    audio, meta, hit = _cached(provider, voice, params, text, make)
    rel = _place(audio, job.project, "audio/narration", scene)
    words = timings.normalize(meta.get("words"))
    lines = timings.cues(words)
    words_rel = f"audio/narration/{scene}.words.json"
    job_files.write_json(job.project / words_rel, {
        "scene": scene, "audio": rel, "provider": provider, "voice": voice, "chars": len(text),
        "words": words, "cues": lines})
    projects.touch_changed(job.project)
    length = words[-1]["end"] if words else 0.0
    return {
        "scene": scene, "file": rel, "words": words_rel, "wordCount": len(words), "duration": length,
        "chars": len(text), "provider": provider, "voice": voice, "cached": hit,
        "captions": "ok" if words else "none: local captions (whisper-cpp) are not set up",
        "clip": _clip_tag(rel, 0, length or 5, 8, 1),
        "message": f"Voiced {scene}{' (from cache, no cost)' if hit else ''}",
    }


# ── music and sound ─────────────────────────────────────────────────────────


def _beats(job: Job, project: Path, rel: str) -> dict[str, Any] | None:
    """``hyperframes beats <file> --json`` into ``beats/<rel>.json``; ``None`` when it cannot run."""
    from .setup import rows

    try:
        out = hf_runner.run(rows.tools(), ["beats", str(project / rel), "--json"], key=job.key,
                            cwd=project, writable=(project,), timeout=300)
    except (hf_runner.Refusal, OSError, RuntimeError, ValueError):
        return None
    start = out.find("{")
    try:
        data = json.loads(out[start:]) if start >= 0 else None
    except ValueError:
        return None
    if not isinstance(data, dict) or not isinstance(data.get("beatTimes"), list):
        return None
    beats = {"audio": rel, "bpm": data.get("bpm"), "beatTimes": data["beatTimes"]}
    job_files.write_json(project / "beats" / f"{rel}.json", beats)
    return beats


def _music_answer(job: Job, rel: str, length: float, extra: dict[str, Any]) -> dict[str, Any]:
    beats = _beats(job, job.project, rel)
    projects.touch_changed(job.project)
    volume = 0.12 if (job.project / "audio" / "narration").is_dir() else 0.9
    return {"file": rel, "clip": _clip_tag(rel, 0, length, 9, volume),
            "beats": f"beats/{rel}.json" if beats else None, "bpm": (beats or {}).get("bpm"), **extra}


def music_pick(job: Job) -> dict[str, Any]:
    conf = settings.load()
    if conf["music"] == "off":
        raise ProviderError("Music is Off in Settings")
    mood = str(job.args.get("mood") or "")[:MAX_PROMPT]
    length = _length(job, 30, 3, 600)
    item = local.pick(local.library("music", conf["musicFolder"]), mood, str(job.args.get("tempo") or ""), length)
    src = Path(item["path"])
    rel = _place(src, job.project, "audio/music", re.sub(r"[^A-Za-z0-9_-]+", "-", src.stem)[:48])
    return _music_answer(job, rel, length, {
        "title": item.get("title"), "source": item.get("source"), "license": item.get("license", "yours"),
        "message": f"Picked {item.get('title')}"})


def music_make(job: Job) -> dict[str, Any]:
    if job.args.get("confirmed") is not True:
        raise ProviderError("Ask the user first: making music spends ElevenLabs credits. "
                            "Call music_make again with confirmed: true once they say yes.")
    if settings.load()["music"] != "elevenlabs":
        raise ProviderError("Music is not set to ElevenLabs in Settings; use music_pick")
    prompt = _text(job, "prompt", MAX_PROMPT)
    length = _length(job, 30, 3, 600)

    def make() -> tuple[Path, dict[str, Any]]:
        job.progress(0.1, "Making music with ElevenLabs")
        return elevenlabs.ElevenLabs().compose(prompt, length, _scratch("music")), {}

    audio, _, hit = _cached("elevenlabs", elevenlabs.MUSIC_MODEL, {"length": length}, prompt, make)
    stem = f"made-{cache.key('', '', {}, prompt)[:8]}"
    rel = _place(audio, job.project, "audio/music", stem)
    return _music_answer(job, rel, length, {"cached": hit, "note": settings.MUSIC_NOTE,
                                            "message": f"Made {rel}{' (from cache)' if hit else ''}"})


def sfx_make(job: Job) -> dict[str, Any]:
    conf = settings.load()
    if conf["sfx"] == "off":
        raise ProviderError("Sound effects are Off in Settings")
    prompt = _text(job, "prompt", MAX_PROMPT)
    length = _length(job, 1, 0.5, 30)
    if conf["sfx"] == "elevenlabs":
        def make() -> tuple[Path, dict[str, Any]]:
            job.progress(0.1, "Making a sound with ElevenLabs")
            return elevenlabs.ElevenLabs().effect(prompt, length, _scratch("sfx")), {}

        audio, _, hit = _cached("elevenlabs", elevenlabs.SFX_MODEL, {"length": length}, prompt, make)
        rel = _place(audio, job.project, "audio/sfx", f"sfx-{cache.key('', '', {}, prompt)[:8]}")
        extra: dict[str, Any] = {"cached": hit, "source": "elevenlabs"}
    else:
        item = local.pick(local.library("sfx"), prompt, "", length)
        rel = _place(Path(item["path"]), job.project, "audio/sfx", Path(item["path"]).stem)
        extra = {"source": "library", "title": item.get("title")}
        length = float(item.get("length") or length)
    projects.touch_changed(job.project)
    return {"file": rel, "clip": _clip_tag(rel, 0, length, 10, 0.8), **extra, "message": f"Added {rel}"}


KINDS: FileKinds = {
    "voices": (voices, "quick"),
    "narrate": (narrate, "quick"),
    "music_pick": (music_pick, "quick"),
    "music_make": (music_make, "quick"),
    "sfx_make": (sfx_make, "quick"),
}
