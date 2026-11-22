"""The ElevenLabs key: written and read by the backend only (spec 04 req 2).

The file sits under the manifest's ``credentialMasks`` folder, so the sandbox
cannot see it. Below App Kit level 10 that mask does not hide it from agents'
file tools, so saving a key is refused there. Nothing here returns the key to a
route or writes it to a log; :func:`read` is for provider calls inside a job.
"""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

from . import _host, paths

#: The App Kit level at which ``credentialMasks`` also hides files from agents.
MASK_LEVEL = 10

REFUSED = (
    "Saving an ElevenLabs key is off: this Kiro Crew cannot hide the key file from agents "
    "(needs App Kit level 10). Use Local voices and the library until Kiro Crew is updated."
)


def _file() -> Path:
    return paths.data() / "secrets" / "elevenlabs.json"


def refusal(ctx: Any) -> str | None:
    """Why a key may not be saved on this host, or ``None`` when it may."""
    return REFUSED if _host.sdk_level(ctx) < MASK_LEVEL else None


def check(key: Any) -> str:
    text = key.strip() if isinstance(key, str) else ""
    if not 16 <= len(text) <= 200 or not text.isascii() or any(c.isspace() for c in text):
        raise ValueError("That does not look like an ElevenLabs key")
    return text


def save(key: str) -> None:
    path = _file()
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(f".{path.name}.tmp")
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as fh:
        json.dump({"key": check(key)}, fh)
    os.replace(tmp, path)


def has_key() -> bool:
    return read() is not None


def read() -> str | None:
    """The saved key, for a provider call in a job. Never pass it to a route answer."""
    try:
        data = json.loads(_file().read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None
    key = data.get("key") if isinstance(data, dict) else None
    return key if isinstance(key, str) and key else None


def delete() -> None:
    _file().unlink(missing_ok=True)
