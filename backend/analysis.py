"""Measure a reference video with no model in the loop (spec 06, tasks 3.1 to 3.4, 4.2).

Request-file job kinds, run by ``backend/runner.py`` in a style draft project:

* ``style_analyze``: ffprobe facts (``measure probe``), ``measure cuts``, ``events --map``,
  ``look``, ``ink`` and ``curve``, FFmpeg ``palettegen`` at each cut, ``beats`` on a
  scratch project holding the audio as an ``<audio>`` clip, FFmpeg ``ebur128``, and
  local ``transcribe --engine whisper`` for words per minute. One source failing is
  recorded under ``errors`` and the rest still run. Writes
  ``<data>/references/<draft>/analysis.json``, stills and ``contact.png``, then sets the
  measured colours, pace and ease in the draft's tokens (``styles_user.apply_measured``).
* ``style_compare``: ``snapshot --against`` the reference: the sample's stills next to
  the original's frames at the same times.
"""

from __future__ import annotations

import json
import re
import statistics
from collections import Counter
from pathlib import Path
from typing import Any

from . import hf_runner, job_files, palette, procs, project_jobs, projects, styles_user
from .runner import FileKinds, Job

ENGINE = "hyperframes 0.9.81"
#: shortcut: only the first 2 minutes are measured; raise when long references matter.
WINDOW = 120.0
MAX_FRAMES = 8
MAX_PROBES = 6


def _json(text: str) -> dict[str, Any]:
    """The JSON object a ``--json`` run printed (pretty or one line), else ``{}``."""
    lines = text.splitlines()
    for i, line in enumerate(lines):
        if not line.lstrip().startswith("{"):
            continue
        for chunk in (line, "\n".join(lines[i:])):
            try:
                data = json.loads(chunk)
            except ValueError:
                continue
            if isinstance(data, dict):
                data.pop("_meta", None)
                return data
    return {}


class _Ctx:
    def __init__(self, job: Job) -> None:
        self.job = job
        self.data = job.project.parent.parent
        self.refs = styles_user.refs_dir(self.data, job.project.name)
        video = styles_user.reference_video(self.data, job.project.name)
        if video is None:
            raise ValueError("Drop a video on Learn a style first")
        self.video = video
        self.tools = project_jobs._tools()
        self.errors: dict[str, str] = {}

    def hf(self, args: list[str], timeout: float = 600, chrome: bool = False) -> dict[str, Any]:
        text = hf_runner.run(self.tools, args, key=self.job.key, cwd=self.refs,
                             writable=(self.refs, self.job.project), timeout=timeout, chrome=chrome)
        data = _json(text)
        if not data:
            raise hf_runner.Refusal(hf_runner.reason(text, args[0]))
        return data

    def measure(self, sub: str, *extra: str) -> dict[str, Any]:
        return self.hf(["measure", sub, str(self.video), *extra, "--json"])

    def ffmpeg(self, args: list[str], timeout: float = 600) -> str:
        ff = self.tools.ffmpeg
        assert ff is not None  # _tools() refuses without FFmpeg
        code, text = procs.run(self.job.key, [str(ff), *args], cwd=self.refs, env={"PATH": str(ff.parent)},
                               writable=(self.refs,), timeout=timeout)
        if code != 0:
            raise hf_runner.Refusal(hf_runner.reason(text, "FFmpeg"))
        return text

    def soft(self, name: str, fn: Any) -> Any:
        """Run one source; a failure is kept in ``errors`` and the job goes on."""
        try:
            return fn()
        except procs.Cancelled:
            raise
        except Exception as exc:  # noqa: BLE001 - one source must not sink the analysis
            self.errors[name] = str(exc)[:300] or type(exc).__name__
            return None


def frame_times(shots: list[dict[str, Any]], duration: float, n: int = MAX_FRAMES) -> list[float]:
    """One moment just after each cut (start of each shot), spread to at most *n*."""
    starts = [float(s.get("start", 0)) + min(0.3, float(s.get("seconds", s.get("end", 0) - s.get("start", 0))) / 2)
              for s in shots] or [duration / 2]
    if len(starts) > n:
        step = len(starts) / n
        starts = [starts[int(i * step)] for i in range(n)]
    return [round(min(t, max(0.0, duration - 0.05)), 3) for t in starts]


def loudness(text: str) -> dict[str, float]:
    """The ``ebur128`` summary: integrated LUFS, range LU, true peak dBFS."""
    out: dict[str, float] = {}
    for key, pat in (("lufs", r"I:\s+(-?[\d.]+) LUFS"), ("range", r"LRA:\s+(-?[\d.]+) LU"),
                     ("peak", r"Peak:\s+(-?[\d.]+) dBFS")):
        found = re.findall(pat, text)
        if found:
            out[key] = float(found[-1])
    return out


def words_per_minute(result: dict[str, Any], folder: Path) -> float | None:
    """From a transcribe result's word list (inline or in the file it names). Verify the shape."""
    words = result.get("words")
    if not isinstance(words, list):
        for key in ("file", "output", "transcript"):
            if isinstance(result.get(key), str):
                path = Path(result[key])
                path = path if path.is_absolute() else folder / path
                data = job_files.read_json(path) if path.is_file() else None
                words = data.get("words") if isinstance(data, dict) else data
                break
    if not isinstance(words, list):
        return None
    times = [(float(w["start"]), float(w["end"])) for w in words
             if isinstance(w, dict) and "start" in w and "end" in w]
    if len(times) < 5:
        return None
    span = times[-1][1] - times[0][0]
    return round(len(times) / (span / 60), 1) if span > 0 else None


def derive(a: dict[str, Any]) -> dict[str, Any]:
    """The numbers the stylist and ``source.json`` use."""
    probe, cuts = a.get("probe") or {}, a.get("cuts") or {}
    shots = [float(s.get("seconds", 0)) for s in cuts.get("shots") or [] if s.get("seconds")]
    window = float(cuts.get("end") or probe.get("duration") or 0)
    events = a.get("events") or {}
    holds = [float(h.get("seconds", 0)) for h in events.get("holds") or []]
    moves = [m for c in a.get("curve") or [] for m in (c.get("moves") or []) if isinstance(m, dict)]
    eases = Counter(str(m.get("ease")) for m in moves if m.get("ease") not in (None, "none"))
    look = a.get("look") or {}
    d: dict[str, Any] = {
        "size": [probe.get("width"), probe.get("height")], "fps": probe.get("fps"),
        "duration": probe.get("duration"), "sound": bool(probe.get("audio")),
        "shots": len(shots),
        "shotSeconds": {"mean": round(statistics.mean(shots), 2), "median": round(statistics.median(shots), 2),
                        "min": round(min(shots), 2), "max": round(max(shots), 2)} if shots else None,
        "cutsPerMinute": round(len(cuts.get("cuts") or []) / (window / 60), 1) if window else None,
        "holds": {"count": len(holds), "mean": round(statistics.mean(holds), 2)} if holds else {"count": 0},
        "events": events.get("counts"),
        "look": {k: look.get(k) for k in ("luma", "contrast", "saturation", "bw_share", "warmth") if k in look},
        "palette": a.get("palette") or [],
        "eases": [e for e, _ in eases.most_common(3)],
        "moveSeconds": round(statistics.mean(float(m.get("duration_s", 0)) for m in moves), 2) if moves else None,
        "overshootPct": round(statistics.mean(float(m.get("overshoot_pct", 0)) for m in moves), 1) if moves else None,
    }
    audio = a.get("audio") or {}
    d.update({"bpm": (audio.get("beats") or {}).get("bpm"), "loudness": audio.get("loudness"),
              "wpm": (a.get("speech") or {}).get("wpm")})
    return d


def _beats_project(folder: Path, seconds: float) -> None:
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "assets").mkdir(exist_ok=True)
    job_files.write_json(folder / "hyperframes.json", {"paths": {"assets": "assets"}})
    (folder / "index.html").write_text(
        '<!doctype html>\n<html lang="en"><head><meta charset="UTF-8" /></head><body>\n'
        f'<div id="root" data-composition-id="main" data-start="0" data-duration="{seconds:g}" '
        'data-width="1280" data-height="720">\n'
        f'<audio id="music" class="clip" src="assets/music.wav" data-start="0" data-duration="{seconds:g}" '
        'data-track-index="0" data-volume="1"></audio>\n</div></body></html>\n', encoding="utf-8")


def style_analyze(job: Job) -> dict[str, Any]:
    c = _Ctx(job)
    job.progress(0.03, "Reading the video")
    probe = c.measure("probe")
    duration = float(probe.get("duration") or 0)
    if duration <= 0:
        raise ValueError("That file has no video frames")
    end = f"{min(duration, WINDOW):g}"
    a: dict[str, Any] = {"engine": ENGINE, "probe": probe, "window": [0, float(end)]}
    job.progress(0.1, "Finding the cuts")
    a["cuts"] = c.soft("cuts", lambda: c.measure("cuts", "--end", end)) or {}
    job.progress(0.2, "Finding what changes on screen")
    a["events"] = c.soft("events", lambda: c.measure("events", "--map", "--end", end, "-o",
                                                     str(c.refs / "events"))) or {}
    a["look"] = c.soft("look", lambda: c.measure("look", "--end", end)) or {}

    job.progress(0.35, "Taking stills at each cut")
    frames = c.refs / "frames"
    frames.mkdir(exist_ok=True)
    for old in frames.glob("*.png"):
        old.unlink()
    times = frame_times(a["cuts"].get("shots") or [], float(end))
    taken: list[float] = []
    for i, t in enumerate(times):
        ok = c.soft(f"frame {t:g}s", lambda t=t, i=i: c.ffmpeg([
            "-y", "-loglevel", "error", "-ss", f"{t:g}", "-i", str(c.video), "-frames:v", "1",
            "-vf", "scale=640:-2", str(frames / f"ref-{i + 1:02d}.png"),
            "-frames:v", "1", "-vf", "scale=320:-2", str(frames / f"thumb-{i + 1:02d}.png")]))
        if ok is not None:
            taken.append(t)
    a["stills"] = [{"file": f"ref-{i + 1:02d}.png", "time": t} for i, t in enumerate(taken)]

    if taken:
        job.progress(0.45, "Ranking the colours")
        work = c.refs / "work"
        work.mkdir(exist_ok=True)
        seq = str(frames / "ref-%02d.png")

        def colours() -> list[dict[str, Any]]:
            c.ffmpeg(palette.args_palettegen(seq, work / "palette.png"))
            c.ffmpeg(palette.args_map(seq, work / "palette.png", work / "mapped.rgb"))
            return palette.rank((work / "mapped.rgb").read_bytes())

        a["palette"] = c.soft("palette", colours) or []
        c.soft("contact", lambda: c.ffmpeg(["-y", "-loglevel", "error", "-i", str(frames / "thumb-%02d.png"),
                                            "-vf", "tile=4x2", "-frames:v", "1", str(c.refs / "contact.png")]))

    job.progress(0.55, "Measuring text and moves")
    shots = (a["cuts"].get("shots") or [])[:MAX_PROBES]
    a["ink"] = [r for t in taken[:MAX_PROBES]
                if (r := c.soft(f"ink {t:g}s", lambda t=t: c.measure("ink", "--at", f"{t:g}")))]
    a["curve"] = [r for s in shots
                  if (r := c.soft(f"curve {s.get('start')}s", lambda s=s: c.measure(
                      "curve", "--start", f"{float(s.get('start', 0)):g}",
                      "--end", f"{min(float(s.get('end', 0)), float(s.get('start', 0)) + 3):g}")))]

    a["audio"], a["speech"] = {}, {}
    if probe.get("audio"):
        job.progress(0.7, "Measuring the sound")
        text = c.soft("loudness", lambda: c.ffmpeg(["-nostats", "-i", str(c.video), "-t", end,
                                                    "-filter_complex", "ebur128=peak=true", "-f", "null", "-"]))
        a["audio"]["loudness"] = loudness(text) if text else None
        beats = c.refs / "beats"

        def find_beats() -> dict[str, Any]:
            _beats_project(beats, float(end))
            c.ffmpeg(["-y", "-loglevel", "error", "-i", str(c.video), "-t", end, "-vn", "-ac", "2",
                      "-ar", "44100", str(beats / "assets" / "music.wav")])
            return c.hf(["beats", str(beats), "--json"])

        a["audio"]["beats"] = c.soft("beats", find_beats)
        job.progress(0.8, "Listening for speech (on this computer)")

        def speech() -> dict[str, Any]:
            tr = c.refs / "work" / "transcribe"
            tr.mkdir(parents=True, exist_ok=True)
            r = c.hf(["transcribe", str(c.video), "--engine", "whisper", "--json", "--no-runtime-install",
                      "--optional", "-d", str(tr)], timeout=1200)
            if r.get("skipped"):
                return {"skipped": r.get("reason", "skipped")}
            return {"wpm": words_per_minute(r, tr)}

        a["speech"] = c.soft("transcribe", speech) or {}
        procs.delete(beats / "assets" / "music.wav")  # audio is never kept

    a["derived"] = derive(a)
    job.progress(0.95, "Setting the draft's colours and pace")
    applied = c.soft("tokens", lambda: styles_user.apply_measured(c.data, job.project.name, a["derived"])) or []
    a["errors"] = c.errors
    a["applied"] = applied
    a["measuredAt"] = job_files.now()
    job_files.write_json(c.refs / "analysis.json", a)
    ok = len(a["stills"])
    return {"stills": ok, "errors": len(c.errors), "derived": a["derived"], "applied": applied,
            "message": f"Measured: {a['derived']['shots']} shot(s), {ok} still(s), {len(applied)} value(s) set"
                       + (f", {len(c.errors)} part(s) failed" if c.errors else "")}


NO_VIDEO = "This draft has no reference video to compare against."
COMPARE_STILLS = 4


def compare_times(project: Path, reference: float = 0.0, n: int = COMPARE_STILLS) -> list[float]:
    """Default Compare moments: the draft sample is the whole starter (about 20 s of scenes),
    so take one moment well into each of its first scenes, spread over the sample, and keep
    them inside the reference video (when its length is known)."""
    try:
        scenes = projects.hosts((project / "index.html").read_text(encoding="utf-8"))
    except OSError:
        scenes = []
    times = [s["start"] + min(s["duration"] * 0.6, 2.5) for s in scenes if s["duration"] > 0]
    if len(times) > n:
        step = len(times) / n
        times = [times[int(i * step)] for i in range(n)]
    times = times or [1.0, 2.5, 4.0, 5.5]
    if reference > 0:
        inside = [t for t in times if t < reference - 0.1]
        times = inside or [round(reference * (i + 1) / (n + 1), 2) for i in range(n)]
    return [round(t, 2) for t in times]


def style_compare(job: Job) -> dict[str, Any]:
    """``snapshot --against``: the sample's stills paired with the original's frames."""
    data = job.project.parent.parent
    video = styles_user.reference_video(data, job.project.name)
    if video is None:
        raise ValueError(NO_VIDEO)
    analysis = job_files.read_json(styles_user.refs_dir(data, job.project.name) / "analysis.json")
    probe = analysis.get("probe") if isinstance(analysis, dict) else None
    times = project_jobs._times(job.args.get("at")) or compare_times(
        job.project, float((probe or {}).get("duration") or 0))
    out = job.project / "snapshots" / "compare"
    if out.exists():
        procs.delete(out)
    job.progress(0.05, "Taking stills of the sample and the original")
    text = hf_runner.run(project_jobs._tools(), [
        "snapshot", str(job.project), "-o", str(out), "--at", ",".join(f"{t:g}" for t in times), "--no-end",
        "--against", str(video), "--json"], key=job.key, cwd=job.project,
        writable=(job.project,), timeout=300, chrome=True)
    files = sorted(p.relative_to(job.project).as_posix() for p in out.rglob("*")
                   if p.suffix.lower() in (".png", ".jpg"))
    if not files:
        raise hf_runner.Refusal(hf_runner.reason(text, "snapshot"))
    sheets = [f for f in files if "pair" in f or "sheet" in f]
    return {"files": files, "sheets": sheets, "times": times,
            "message": f"{len(files)} still(s) side by side"}


KINDS: FileKinds = {
    "style_analyze": (style_analyze, "quick"),
    "style_compare": (style_compare, "quick"),
}
