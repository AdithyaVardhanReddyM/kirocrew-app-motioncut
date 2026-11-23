"""The ElevenLabs key: written and read by the backend only (spec 04 req 2).

The file sits under the manifest's ``credentialMasks`` folder, so the sandbox
cannot see it. Below App Kit level 10 that mask does not hide it from agents'
file tools, so there the key is kept in this process's memory only and never
written: agents cannot read another process's memory, and routes and the job
runner share this process. The owner pastes it again after a restart. Nothing
here returns the key to a route or writes it to a log; :func:`read` is for
provider calls inside a job.
"""

from __future__ import annotations

import json
import os
import threading
from pathlib import Path
from typing import Any

from . import _host, paths

#: The App Kit level at which ``credentialMasks`` also hides files from agents.
MASK_LEVEL = 10

MEMORY_ONLY = (
    "This Kiro Crew cannot hide key files from agents yet (needs App Kit level 10), so the key "
    "is kept in memory only and never written to disk. Paste it again after Kiro Crew restarts."
)

_lock = threading.Lock()
_memory: str | None = None


def _file() -> Path:
    return paths.data() / "secrets" / "elevenlabs.json"


def durable(ctx: Any) -> bool:
    """Whether this host can hide a key file from agents, so a key may go to disk."""
    return _host.sdk_level(ctx) >= MASK_LEVEL


def check(key: Any) -> str:
    text = key.strip() if isinstance(key, str) else ""
    if not 16 <= len(text) <= 200 or not text.isascii() or any(c.isspace() for c in text):
        raise ValueError("That does not look like an ElevenLabs key")
    return text


def save(key: str, *, durable: bool = True) -> None:
    """Keep *key*: on disk when *durable*, else in this process's memory only."""
    global _memory
    text = check(key)
    if not durable:
        with _lock:
            _memory = text
        return
    path = _file()
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(f".{path.name}.tmp")
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as fh:
        json.dump({"key": text}, fh)
    os.replace(tmp, path)


def has_key() -> bool:
    return read() is not None


def read() -> str | None:
    """The saved key, for a provider call in a job. Never pass it to a route answer."""
    with _lock:
        if _memory:
            return _memory
    try:
        data = json.loads(_file().read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None
    key = data.get("key") if isinstance(data, dict) else None
    return key if isinstance(key, str) and key else None


def delete() -> None:
    global _memory
    with _lock:
        _memory = None
    _file().unlink(missing_ok=True)


def delete_memory_for_tests() -> None:
    """Forget the in-memory key without touching the file. Tests only."""
    global _memory
    with _lock:
        _memory = None
