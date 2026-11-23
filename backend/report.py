"""Render report checks: ffprobe for length and size, FFmpeg for frozen stretches and audio.

One FFmpeg pass decodes the video with ``freezedetect`` and, when there is sound,
``silencedetect`` plus ``volumedetect`` (a peak at or above ``CLIP_DB`` counts as
clipped). Both tools run through ``procs.run``, the same sandboxed launch as the engine.
The parsers are pure so tests feed them saved FFmpeg output.
"""

from __future__ import annotations

import json
import re
import uuid
from pathlib import Path
from typing import Any

from . import hf_runner, paths, procs

FREEZE_SECONDS = 1.0
SILENCE_DB = -50
SILENCE_SECONDS = 1.0
CLIP_DB = -0.1
MAX_STRETCHES = 30

_NUM = r"(-?[0-9.]+)"


def probe_summary(data: dict[str, Any]) -> dict[str, Any]:
    fmt: dict[str, Any] = data["format"] if isinstance(data.get("format"), dict) else {}
    streams = [s for s in data.get("streams") or [] if isinstance(s, dict)]
    video: dict[str, Any] = next((s for s in streams if s.get("codec_type") == "video"), {})

    def num(value: Any) -> float | None:
        try:
            return round(float(value), 3)
        except (TypeError, ValueError):
            return None

    return {"duration": num(fmt.get("duration")), "sizeBytes": int(num(fmt.get("size")) or 0),
            "width": video.get("width"), "height": video.get("height"),
            "fps": video.get("r_frame_rate"), "hasAudio": any(s.get("codec_type") == "audio" for s in streams)}


def _pairs(text: str, name: str) -> list[dict[str, float | None]]:
    starts = [float(x) for x in re.findall(rf"{name}_start: {_NUM}", text)]
    ends = [float(x) for x in re.findall(rf"{name}_end: {_NUM}", text)]
    out = []
    for i, s in enumerate(starts[:MAX_STRETCHES]):
        e = ends[i] if i < len(ends) else None  # still frozen or silent at the end
        out.append({"start": round(s, 3), "end": None if e is None else round(e, 3),
                    "duration": None if e is None else round(e - s, 3)})
    return out


def parse_detect(text: str) -> dict[str, Any]:
    """Frozen and silent stretches and the audio peak from one FFmpeg run's log."""
    peak = re.search(rf"max_volume: {_NUM} dB", text)
    max_db = float(peak.group(1)) if peak else None
    return {"frozen": _pairs(text, "freeze"), "silent": _pairs(text, "silence"),
            "maxVolumeDb": max_db, "clipped": max_db is not None and max_db >= CLIP_DB}


def _run(tool: Path, args: list[str], key: str, writable: tuple[Path, ...] = (), timeout: float = 900) -> str:
    """Run FFmpeg or ffprobe in a fresh ``runs/`` folder; its output, or :class:`hf_runner.Refusal`."""
    tmp = paths.runs_dir() / uuid.uuid4().hex[:12]
    tmp.mkdir(parents=True, exist_ok=True)
    try:
        code, text = procs.run(key, [str(tool), *args], cwd=tmp, env={"PATH": str(tool.parent)}, tmpdir=tmp,
                               writable=writable, timeout=timeout)
    except procs.TimedOut as exc:
        raise hf_runner.Refusal(f"{tool.stem} failed: {exc}") from None
    finally:
        procs.delete(tmp)
    if code != 0:
        raise hf_runner.Refusal(hf_runner.reason(text, tool.stem))
    return text


def build(tools: hf_runner.Tools, video: Path, key: str) -> dict[str, Any]:
    """Length, size and checks of a rendered video file. BLOCKING."""
    if tools.ffprobe is None or tools.ffmpeg is None:
        raise hf_runner.Refusal("FFmpeg is not set up, so the render was not checked")
    out = _run(tools.ffprobe, ["-v", "error", "-show_entries",
                               "format=duration,size:stream=codec_type,width,height,r_frame_rate",
                               "-of", "json", str(video)], key)
    try:
        summary = probe_summary(json.loads(out[out.find("{"):]))
    except ValueError:
        raise hf_runner.Refusal("ffprobe gave no readable answer") from None
    args = ["-hide_banner", "-nostats", "-i", str(video), "-vf", f"freezedetect=n=0.003:d={FREEZE_SECONDS:g}"]
    if summary["hasAudio"]:
        args += ["-af", f"silencedetect=n={SILENCE_DB}dB:d={SILENCE_SECONDS:g},volumedetect"]
    args += ["-f", "null", "-"]
    return {**summary, **parse_detect(_run(tools.ffmpeg, args, key))}
