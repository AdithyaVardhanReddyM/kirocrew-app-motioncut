"""Settings → Voice and music (spec 04): the provider per job, default voices, sliders.

Stored in ``<app data>/voice.json``. The ElevenLabs key is NOT here: it lives in
``secrets_store``. Every value is checked on save, so readers can trust the file.
"""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any

from . import job_files, paths

CHOICES: dict[str, tuple[str, ...]] = {
    "narration": ("local", "elevenlabs", "off"),
    "music": ("library", "elevenlabs", "off"),
    "sfx": ("library", "elevenlabs", "off"),
}

DEFAULTS: dict[str, Any] = {
    "narration": "local",
    "music": "library",
    "sfx": "library",
    "localVoice": "af_heart",
    "elevenlabsVoice": "",
    "speed": 1.0,
    "stability": 0.5,
    "musicFolder": "",
}

#: Shown under Music on the Settings screen (req 1.4).
MUSIC_NOTE = "What you may do with generated music depends on your ElevenLabs plan."


def _file() -> Path:
    return paths.data() / "voice.json"


def load() -> dict[str, Any]:
    raw = job_files.read_json(_file())
    out = dict(DEFAULTS)
    if isinstance(raw, dict):
        try:
            out.update(clean(raw))
        except ValueError:
            pass  # a hand-edited bad file falls back to the defaults
    return out


def voice_id(value: Any, name: str) -> str:
    text = str(value or "").strip()
    if len(text) > 64 or not all(c.isalnum() or c in "_-" for c in text):
        raise ValueError(f"{name} must be a voice id (letters, digits, _ or -)")
    return text


def _number(value: Any, name: str, low: float, high: float) -> float:
    try:
        num = float(value)
    except (TypeError, ValueError):
        raise ValueError(f"{name} must be a number") from None
    if not low <= num <= high:
        raise ValueError(f"{name} must be between {low:g} and {high:g}")
    return round(num, 3)


def clean(changes: dict[str, Any]) -> dict[str, Any]:
    """The known keys of *changes*, checked. Raises ``ValueError`` with a plain reason."""
    out: dict[str, Any] = {}
    for job, options in CHOICES.items():
        if job in changes:
            if changes[job] not in options:
                raise ValueError(f"{job} must be one of {', '.join(options)}")
            out[job] = changes[job]
    if "localVoice" in changes:
        out["localVoice"] = voice_id(changes["localVoice"], "localVoice") or DEFAULTS["localVoice"]
    if "elevenlabsVoice" in changes:
        out["elevenlabsVoice"] = voice_id(changes["elevenlabsVoice"], "elevenlabsVoice")
    if "speed" in changes:
        out["speed"] = _number(changes["speed"], "speed", 0.7, 1.2)
    if "stability" in changes:
        out["stability"] = _number(changes["stability"], "stability", 0.0, 1.0)
    if "musicFolder" in changes:
        folder = str(changes["musicFolder"] or "").strip()
        if folder and (not os.path.isabs(folder) or not Path(folder).is_dir()):
            raise ValueError("musicFolder must be the full path of a folder that exists")
        out["musicFolder"] = folder
    return out


def save(changes: dict[str, Any]) -> dict[str, Any]:
    merged = {**load(), **clean(changes)}
    job_files.write_json(_file(), merged)
    return merged
