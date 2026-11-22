"""Make the bundled sound-effect set: small synthesized WAVs, CC0 (made here, no samples).

Run from the repo root: ``python scripts/make_sfx.py``. Writes ``sfx/*.wav`` and
``sfx/tags.json``. Deterministic (fixed seed), standard library only.
"""

from __future__ import annotations

import json
import math
import random
import struct
import wave
from pathlib import Path
from typing import Callable

RATE = 22050
OUT = Path(__file__).resolve().parent.parent / "sfx"


def _write(name: str, samples: list[float]) -> float:
    peak = max(1e-9, max(abs(s) for s in samples))
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(b"".join(struct.pack("<h", int(s / peak * 0.8 * 32767)) for s in samples))
    return round(len(samples) / RATE, 3)


def _env(t: float, length: float, attack: float = 0.005) -> float:
    return min(1.0, t / attack) * max(0.0, 1 - t / length)


def _make(length: float, fn: Callable[[float], float]) -> list[float]:
    return [fn(i / RATE) for i in range(int(length * RATE))]


def main() -> None:
    rng = random.Random(7)
    OUT.mkdir(exist_ok=True)
    noise = [rng.uniform(-1, 1) for _ in range(RATE * 2)]

    def whoosh(length: float, rising: bool) -> list[float]:
        out, low = [], 0.0
        for i in range(int(length * RATE)):
            t = i / RATE
            x = t / length if rising else 1 - t / length
            a = 0.02 + 0.25 * x  # one-pole low-pass that opens as it goes
            low += a * (noise[i] - low)
            out.append(low * math.sin(math.pi * t / length) ** 2)
        return out

    sounds = {
        "whoosh": (whoosh(0.6, True), ["whoosh", "swoosh", "transition", "swipe", "fast"]),
        "whoosh-out": (whoosh(0.5, False), ["whoosh", "out", "exit", "transition", "swipe"]),
        "click": (_make(0.05, lambda t: math.sin(2 * math.pi * 2200 * t) * math.exp(-t * 120)),
                  ["click", "tap", "button", "ui"]),
        "tick": (_make(0.03, lambda t: math.sin(2 * math.pi * 4200 * t) * math.exp(-t * 220)),
                 ["tick", "count", "counter", "clock", "number"]),
        "pop": (_make(0.12, lambda t: math.sin(2 * math.pi * (900 - 4000 * t) * t) * _env(t, 0.12)),
                ["pop", "appear", "bubble", "icon", "in"]),
        "ding": (_make(1.2, lambda t: (math.sin(2 * math.pi * 1320 * t) + 0.4 * math.sin(2 * math.pi * 2640 * t))
                       * math.exp(-t * 3.5) * min(1.0, t / 0.003)),
                 ["ding", "bell", "success", "done", "notify", "chime"]),
        "thud": (_make(0.35, lambda t: math.sin(2 * math.pi * (90 - 80 * t) * t) * math.exp(-t * 12)),
                 ["thud", "impact", "hit", "drop", "land", "big"]),
        "rise": (_make(1.0, lambda t: math.sin(2 * math.pi * (200 + 500 * t) * t) * _env(t, 1.0, 0.6) * 0.6),
                 ["rise", "riser", "build", "up", "reveal", "tension"]),
    }
    items = []
    for name, (samples, tags) in sounds.items():
        items.append({"file": f"{name}.wav", "title": name, "tags": tags, "length": _write(name, samples),
                      "license": "CC0-1.0"})
    (OUT / "tags.json").write_text(json.dumps({"items": items}, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
