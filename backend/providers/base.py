"""One small interface per job (spec 04 req 7). Local and ElevenLabs implement them."""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Protocol


class ProviderError(ValueError):
    """A plain-sentence refusal or failure. A ``ValueError``, so the runner shows its text."""


@dataclass
class Speech:
    audio: Path
    #: ``timings`` word shape; empty when the provider gives none (Local transcribes after).
    words: list[dict[str, Any]] = field(default_factory=list)


@dataclass(frozen=True)
class Voice:
    id: str
    name: str
    preview: str = ""


class Speaker(Protocol):
    name: str

    def voices(self) -> list[Voice]: ...

    def speak(self, text: str, voice: str, out: Path, settings: dict[str, Any]) -> Speech: ...


class Composer(Protocol):
    name: str

    def compose(self, prompt: str, length: float, out: Path) -> Path: ...


class Effects(Protocol):
    name: str

    def effect(self, prompt: str, length: float, out: Path) -> Path: ...
