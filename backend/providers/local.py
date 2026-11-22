"""Local provider (spec 04 req 3.3, 4.1, 5.1, 5.4): Kokoro, Whisper, the bundled library.

* Speech: ``hyperframes tts`` (Kokoro) with ``HYPERFRAMES_PYTHON`` set to the venv
  in ``<app data>/kokoro/venv`` (needs ``kokoro-onnx`` and ``soundfile``).
* Words: ``hyperframes transcribe --engine whisper --no-runtime-install``. The
  ``heygen`` engine is never used (req 4.2).
* Music and sound: ``music/tags.json`` and ``sfx/tags.json`` in the app, plus the
  user's music folder from Settings.
"""

from __future__ import annotations

import re
import sys
import uuid
from dataclasses import replace
from pathlib import Path
from typing import Any

from .. import hf_runner, job_files, paths, timings
from .base import ProviderError, Speech, Voice

#: ``hyperframes tts --help`` voices, v0.9.81.
VOICES = (
    Voice("af_heart", "Heart"), Voice("af_nova", "Nova"), Voice("af_sky", "Sky"),
    Voice("am_adam", "Adam"), Voice("am_michael", "Michael"), Voice("bf_emma", "Emma"),
    Voice("bf_isabella", "Isabella"), Voice("bm_george", "George"), Voice("ef_dora", "Dora"),
    Voice("ff_siwis", "Siwis"), Voice("jf_alpha", "Alpha"), Voice("zf_xiaobei", "Xiaobei"),
)
AUDIO = {".mp3", ".wav", ".m4a", ".ogg", ".aac", ".flac"}
NOT_SET_UP = ("Local voices are not set up yet. Create <app data>/kokoro/venv with Python 3.10+ "
              "and `pip install kokoro-onnx soundfile` (the setup card row arrives later).")


def kokoro_python() -> Path:
    venv = paths.data() / "kokoro" / "venv"
    return venv / ("Scripts/python.exe" if sys.platform.startswith("win") else "bin/python")


def _tools(python: bool = False) -> hf_runner.Tools:
    from ..setup import rows

    tools = rows.tools()
    if python:
        py = kokoro_python()
        if not py.is_file():
            raise ProviderError(NOT_SET_UP)
        tools = replace(tools, python=py)
    return tools


def transcribe(audio: Path, project: Path, key: str) -> list[dict[str, Any]]:
    """Word timings for *audio* with local Whisper; ``[]`` when whisper-cpp is missing."""
    work = paths.runs_dir() / f"tx-{uuid.uuid4().hex[:10]}"
    work.mkdir(parents=True, exist_ok=True)
    try:
        hf_runner.run(_tools(), ["transcribe", str(audio), "-d", str(work), "--engine", "whisper",
                                 "--model", "small.en", "--no-runtime-install", "--optional", "--json"],
                      key=key, cwd=project, writable=(project, work), timeout=900)
        return timings.normalize(job_files.read_json(work / "transcript.json"))
    finally:
        for f in work.glob("*"):
            f.unlink(missing_ok=True)
        work.rmdir()


class Local:
    name = "local"

    def __init__(self, key: str = "voice", project: Path | None = None) -> None:
        self.key = key
        self.project = project

    def voices(self) -> list[Voice]:
        return list(VOICES)

    def speak(self, text: str, voice: str, out: Path, settings: dict[str, Any]) -> Speech:
        if voice not in {v.id for v in VOICES}:
            raise ProviderError(f"{voice!r} is not a local voice; call voice_list")
        out = out.with_suffix(".wav")
        script = out.with_suffix(".txt")
        script.write_text(text, encoding="utf-8")  # a file, so text starting with "-" is never a flag
        project = self.project or out.parent
        try:
            hf_runner.run(_tools(python=True), ["tts", str(script), "-o", str(out), "-v", voice,
                                                "-s", f"{settings.get('speed', 1.0):g}", "--json"],
                          key=self.key, cwd=project, writable=(project,), timeout=900)
        finally:
            script.unlink(missing_ok=True)
        if not out.is_file():
            raise ProviderError("Kokoro finished but wrote no audio")
        return Speech(out, transcribe(out, project, self.key))


# ── library ─────────────────────────────────────────────────────────────────


def _words(text: str) -> set[str]:
    return {w for w in re.split(r"[^a-z0-9]+", text.lower()) if w}


def library(kind: str, user_folder: str = "") -> list[dict[str, Any]]:
    """Bundled ``music``/``sfx`` items from ``tags.json``, plus audio files in *user_folder*."""
    root = paths.APP_ROOT / kind
    data = job_files.read_json(root / "tags.json")
    items: list[dict[str, Any]] = []
    for row in (data or {}).get("items", []) if isinstance(data, dict) else []:
        if isinstance(row, dict) and (root / str(row.get("file", ""))).is_file():
            items.append({**row, "path": str(root / row["file"]), "source": "library"})
    if user_folder and Path(user_folder).is_dir():
        for f in sorted(Path(user_folder).iterdir()):
            if f.suffix.lower() in AUDIO and f.is_file():
                items.append({"file": f.name, "title": f.stem, "tags": sorted(_words(f.stem)),
                              "path": str(f), "source": "yours"})
    return items


def pick(items: list[dict[str, Any]], wanted: str, tempo: str = "", length: float = 0) -> dict[str, Any]:
    """The item whose tags best match *wanted* (and *tempo*, *length*). Ties keep library order."""
    if not items:
        raise ProviderError("The library is empty. Add music to the folder set in Settings → Voice and music.")
    want = _words(wanted)

    def score(item: dict[str, Any]) -> float:
        tags = {t.lower() for t in item.get("tags", [])} | _words(str(item.get("title", "")))
        s = 2.0 * len(want & tags)
        if tempo and str(item.get("tempo", "")).lower() == tempo.lower():
            s += 1.5
        if length and item.get("length"):
            s -= min(1.0, abs(float(item["length"]) - length) / max(length, 1.0))
        return s

    return max(items, key=score)
