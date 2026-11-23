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

Each answer carries a ready ``clip`` tag for ``index.html``: narration ``vo-<scene>`` on
track 8 at the scene host's own start, music ``music-<name>-<suffix>`` on track 9 (quiet
under narration), sound ``sfx-<name>-<suffix>`` on track 10 at 0 s for the agent to move.
"""

from __future__ import annotations

import json
import re
import shutil
import subprocess
import uuid
import wave
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path
from typing import Any

from . import cache, hf_runner, job_files, paths, projects, settings, timings
from .providers import elevenlabs, local
from .providers.base import ProviderError
from .runner import FileKinds, Job

SCENE = re.compile(r"^[a-z0-9][a-z0-9-]{0,47}$")
MAX_TEXT = 5000
MAX_PROMPT = 500
#: Music volume under narration, and on its own.
MUSIC_UNDER_VOICE = 0.12
MUSIC_ALONE = 0.9
#: A brief.md line like "Sound: narrated, music low" plans narration; "Sound: text only" does not.
_SOUND_LINE = re.compile(r"^\W*(?:sound|narration|narrated|voice)\b.*$", re.I | re.M)
_SAYS_VOICE = re.compile(r"\b(?:narrat\w*|voice\w*|voiced|yes)\b", re.I)
_SAYS_NO_VOICE = re.compile(r"\b(?:text only|no narration|not narrated|no voice\w*|without narration)\b", re.I)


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


@contextmanager
def _scratch() -> Iterator[Path]:
    """A private work folder for one provider call, always removed afterwards."""
    folder = paths.runs_dir() / f"voice-{uuid.uuid4().hex[:10]}"
    folder.mkdir(parents=True, exist_ok=True)
    try:
        yield folder
    finally:
        shutil.rmtree(folder, ignore_errors=True)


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


def _cached(provider: str, voice: str, params: dict[str, Any], text: str, make: Any,
            keep: Any = None) -> tuple[Path, dict[str, Any], bool]:
    """``(audio, meta, hit)``; *make()* returns ``(audio, meta)`` on a miss.

    A miss is stored in the cache unless ``keep(meta)`` says no; then the made file is
    returned as is, and it lives only as long as the caller's scratch folder.
    """
    h = cache.key(provider, voice, params, text)
    hit = cache.get(h)
    if hit is not None:
        return hit[0], hit[1], True
    audio, meta = make()
    if keep is not None and not keep(meta):
        return audio, meta, False
    return cache.put(h, audio, meta), meta, False


def _suffix() -> str:
    return uuid.uuid4().hex[:6]


def _clip_id(kind: str, rel: str) -> str:
    """``<kind>-<file stem>-<random suffix>``: two mounts of one file never share an id."""
    stem = re.sub(r"[^a-z0-9-]+", "-", Path(rel).stem.lower()).strip("-").removeprefix(f"{kind}-")[:32] or "audio"
    return f"{kind}-{stem}-{_suffix()}"


def _clip_tag(cid: str, rel: str, start: float, length: float, track: int, volume: float) -> str:
    return (f'<audio id="{cid}" class="clip" src="{rel}" data-start="{start:g}" data-duration="{length:g}" '
            f'data-track-index="{track}" data-volume="{volume:g}"></audio>')


def _ffprobe() -> Path | None:
    try:
        from .setup import rows

        found = (rows.ffmpeg_tools() or {}).get("ffprobe")
    except Exception:  # noqa: BLE001 - no setup state yet: fall back to PATH
        found = None
    if found is None:
        which = shutil.which("ffprobe")
        found = Path(which) if which else None
    return found


def audio_seconds(path: Path) -> float:
    """The length of an audio file in seconds; 0 when it cannot be measured."""
    if path.suffix.lower() == ".wav":
        try:
            with wave.open(str(path), "rb") as w:
                rate = w.getframerate()
                return round(w.getnframes() / rate, 3) if rate else 0.0
        except (wave.Error, EOFError, OSError):
            pass
    probe = _ffprobe()
    if probe is None:
        return 0.0
    try:
        out = subprocess.run([str(probe), "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                              str(path)], capture_output=True, text=True, timeout=30, check=False)
        return round(max(0.0, float(out.stdout.strip().splitlines()[0])), 3)
    except (OSError, subprocess.SubprocessError, ValueError, IndexError):
        return 0.0


def scene_start(project: Path, scene: str) -> float | None:
    """Where the scene's host starts in ``index.html``; ``None`` when it is not mounted."""
    try:
        html = (project / "index.html").read_text(encoding="utf-8")
    except OSError:
        return None
    for host in projects.hosts(html):
        if host.get("id") == scene:
            return float(host.get("start") or 0.0)
    return None


def narrated(project: Path) -> bool:
    """Narration is in the project already, or ``brief.md`` plans it (a ``Sound: narrated`` line)."""
    folder = project / "audio" / "narration"
    if folder.is_dir() and any(f.suffix.lower() in local.AUDIO for f in folder.iterdir()):
        return True
    try:
        brief = (project / "brief.md").read_text(encoding="utf-8")[:20000]
    except OSError:
        return False
    for m in _SOUND_LINE.finditer(brief):
        line = m.group(0)
        if _SAYS_VOICE.search(line) and not _SAYS_NO_VOICE.search(line):
            return True
    return False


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

    def keep(meta: dict[str, Any]) -> bool:
        # local speech whose words did not come out (no whisper yet) is not cached, so a
        # later call, once whisper is set up, voices it again and gets captions
        return provider != "local" or bool(meta.get("words"))

    with _scratch() as work:
        def make() -> tuple[Path, dict[str, Any]]:
            job.progress(0.1, f"Voicing {scene} ({len(text)} characters)")
            speech = speaker.speak(text, voice, work / scene, params)
            return speech.audio, {"words": speech.words}

        audio, meta, hit = _cached(provider, voice, params, text, make, keep)
        rel = _place(audio, job.project, "audio/narration", scene)
    words = timings.normalize(meta.get("words"))
    if not words and provider == "local" and hit:  # cached before whisper was set up
        words = timings.normalize(local.transcribe(job.project / rel, job.project, job.key))
        if words:
            cache.put(cache.key(provider, voice, params, text), job.project / rel, {**meta, "words": words})
    lines = timings.cues(words)
    words_rel = f"audio/narration/{scene}.words.json"
    job_files.write_json(job.project / words_rel, {
        "scene": scene, "audio": rel, "provider": provider, "voice": voice, "chars": len(text),
        "words": words, "cues": lines})
    projects.touch_changed(job.project)
    length = audio_seconds(job.project / rel) or (words[-1]["end"] if words else 0.0) or 5.0
    start = scene_start(job.project, scene)
    answer = {
        "scene": scene, "file": rel, "words": words_rel, "wordCount": len(words), "duration": length,
        "start": start if start is not None else 0.0,
        "chars": len(text), "provider": provider, "voice": voice, "cached": hit,
        "captions": "ok" if words else "none: local captions (whisper-cpp) are not set up",
        "clip": _clip_tag(f"vo-{scene}", rel, start or 0.0, length, 8, 1),
        "message": f"Voiced {scene}{' (from cache, no cost)' if hit else ''}",
    }
    if start is None:
        answer["note"] = (f"No scene {scene!r} is mounted yet, so the clip starts at 0 s: set its data-start "
                          "to the scene's start when you mount it.")
    return answer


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
    volume = MUSIC_UNDER_VOICE if narrated(job.project) else MUSIC_ALONE
    return {"file": rel, "clip": _clip_tag(_clip_id("music", rel), rel, 0, length, 9, volume), "volume": volume,
            "beats": f"beats/{rel}.json" if beats else None, "bpm": (beats or {}).get("bpm"), **extra}


def _music_length(job: Job) -> float:
    """``length`` when given, else the video's length (30 s for an empty project)."""
    if job.args.get("length"):
        return _length(job, 30, 3, 600)
    return max(3.0, min(600.0, projects.duration(job.project) or 30.0))


def music_pick(job: Job) -> dict[str, Any]:
    conf = settings.load()
    if conf["music"] == "off":
        raise ProviderError("Music is Off in Settings")
    mood = str(job.args.get("mood") or "")[:MAX_PROMPT]
    length = _music_length(job)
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
    length = _music_length(job)

    with _scratch() as work:
        def make() -> tuple[Path, dict[str, Any]]:
            job.progress(0.1, "Making music with ElevenLabs")
            return elevenlabs.ElevenLabs().compose(prompt, length, work / "music"), {}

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
        with _scratch() as work:
            def make() -> tuple[Path, dict[str, Any]]:
                job.progress(0.1, "Making a sound with ElevenLabs")
                return elevenlabs.ElevenLabs().effect(prompt, length, work / "sfx"), {}

            audio, _, hit = _cached("elevenlabs", elevenlabs.SFX_MODEL, {"length": length}, prompt, make)
            rel = _place(audio, job.project, "audio/sfx", f"sfx-{cache.key('', '', {}, prompt)[:8]}")
        extra: dict[str, Any] = {"cached": hit, "source": "elevenlabs"}
    else:
        item = local.pick(local.library("sfx"), prompt, "", length)
        rel = _place(Path(item["path"]), job.project, "audio/sfx", Path(item["path"]).stem)
        extra = {"source": "library", "title": item.get("title")}
        length = float(item.get("length") or length)
    projects.touch_changed(job.project)
    length = audio_seconds(job.project / rel) or length
    return {"file": rel, "clip": _clip_tag(_clip_id("sfx", rel), rel, 0, length, 10, 0.8), **extra,
            "next": "Set the clip's data-start to the moment the sound belongs to, then mount it in index.html.",
            "message": f"Added {rel}"}


KINDS: FileKinds = {
    "voices": (voices, "quick"),
    "narrate": (narrate, "quick"),
    "music_pick": (music_pick, "quick"),
    "music_make": (music_make, "quick"),
    "sfx_make": (sfx_make, "quick"),
}
