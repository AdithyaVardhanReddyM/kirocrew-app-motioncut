"""Audio cache (spec 04 req 6): every result is stored by a hash of what made it.

``<app data>/cache/audio/<hash>.<ext>`` plus ``<hash>.json`` with the words or
other facts. A re-render or undo asks again with the same inputs and gets the
file back for free.
"""

from __future__ import annotations

import hashlib
import json
import shutil
from pathlib import Path
from typing import Any, Callable, TypeVar

from . import job_files, paths

T = TypeVar("T")


def key(provider: str, voice: str, settings: dict[str, Any], text: str) -> str:
    blob = json.dumps([provider, voice, settings, text], sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(blob.encode("utf-8")).hexdigest()


def _dir() -> Path:
    return paths.data() / "cache" / "audio"


def get(hash_: str) -> tuple[Path, dict[str, Any]] | None:
    meta = job_files.read_json(_dir() / f"{hash_}.json")
    if not isinstance(meta, dict):
        return None
    audio = _dir() / f"{hash_}{meta.get('ext', '')}"
    return (audio, meta) if audio.is_file() else None


def put(hash_: str, audio: Path, meta: dict[str, Any]) -> Path:
    """Copy *audio* in and write its facts. Returns the cached file."""
    folder = _dir()
    folder.mkdir(parents=True, exist_ok=True)
    target = folder / f"{hash_}{audio.suffix}"
    tmp = folder / f".{hash_}.part"
    shutil.copyfile(audio, tmp)
    tmp.replace(target)
    job_files.write_json(folder / f"{hash_}.json", {**meta, "ext": audio.suffix})
    return target


class Retryable(Exception):
    """A failure worth one more try (network, 429, 5xx). ``str()`` is plain."""


def retry_once(fn: Callable[[], T]) -> T:
    """Call *fn*; on :class:`Retryable`, once more. Never a third time (req 6.2)."""
    try:
        return fn()
    except Retryable:
        return fn()
