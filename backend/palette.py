"""Ranked colours of a reference: FFmpeg ``palettegen`` over the stills at each cut,
then ``paletteuse`` maps a small copy of the stills onto that palette and the pixels
are counted, so colours come out ranked by area (spec 06 design, task 3.2).
"""

from __future__ import annotations

from collections import Counter
from pathlib import Path
from typing import Any

MIN_SHARE = 0.005


def args_palettegen(frames: str, out: Path, colours: int = 8) -> list[str]:
    return ["-y", "-loglevel", "error", "-i", frames, "-vf",
            f"palettegen=max_colors={max(4, colours)}:reserve_transparent=0:stats_mode=full", str(out)]


def args_map(frames: str, palette: Path, out: Path) -> list[str]:
    return ["-y", "-loglevel", "error", "-i", frames, "-i", str(palette), "-lavfi",
            "[0:v]scale=160:-2[s];[s][1:v]paletteuse=dither=none", "-f", "rawvideo", "-pix_fmt", "rgb24", str(out)]


def rank(raw: bytes, top: int = 8) -> list[dict[str, Any]]:
    """``rgb24`` pixels -> ``[{hex, share}]`` largest area first, tiny specks dropped."""
    n = len(raw) // 3
    if n == 0:
        return []
    counts = Counter(raw[i:i + 3] for i in range(0, n * 3, 3))
    return [{"hex": "#" + px.hex(), "share": round(c / n, 3)}
            for px, c in counts.most_common(top) if c / n >= MIN_SHARE]
