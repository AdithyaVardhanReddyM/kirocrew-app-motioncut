"""Request-file job kinds for a project: ``check``, ``snapshot``, ``render``.

They run in the backend's runner (``backend/runner.py``) because each starts Chrome,
and the sandboxed spawn plus the Chrome-sandbox fallback live there (spec 01).
"""

from __future__ import annotations

import json
import re
import shutil
from pathlib import Path
from typing import Any

from . import hf_runner, job_files, procs, projects
from .runner import FileKinds, Job

QUALITIES = ("draft", "standard", "high", "looks", "delivery")  # standard/high: HyperFrames' aliases
_REPORT = re.compile(r"report saved to (\S+\.json)")
MAX_FINDINGS = 60
MAX_STILLS = 8


def _tools() -> hf_runner.Tools:
    from .setup import rows  # the setup card's choices: Node, FFmpeg, browser

    tools = rows.tools()
    missing = [n for n, v in (("FFmpeg", tools.ffmpeg), ("Browser", tools.browser)) if v is None]
    if missing:
        raise hf_runner.Refusal(f"Set up {' and '.join(missing)} on the Motioncut page first")
    return tools


def _envelope(text: str, project: Path, what: str = "check") -> dict[str, Any]:
    """The ``--json`` envelope: the saved report file if named, else the JSON on stdout.

    A failure envelope (``{"ok": false, "error": {code, message}}``: the command
    itself crashed, so there are no findings) becomes a :class:`hf_runner.Refusal`
    naming HyperFrames' message.
    """
    m = _REPORT.search(text)
    if m:
        path = Path(m.group(1))
        if path.is_file() and path.resolve().is_relative_to(project.resolve()):
            data = job_files.read_json(path)
            if isinstance(data, dict):
                return data
    lines = text.splitlines()
    for i, line in enumerate(lines):
        if line.strip() == "{":
            try:
                data = json.loads("\n".join(lines[i:]))
            except ValueError:
                continue
            if isinstance(data, dict):
                if data.get("ok") is False and isinstance(data.get("error"), (dict, str)):
                    raise hf_runner.Refusal(hf_runner.reason(text, what))
                return data
    raise hf_runner.Refusal(hf_runner.reason(text, what))


def findings(report: dict[str, Any]) -> list[str]:
    """``check --json`` as plain lines, errors first."""
    rank = {"error": 0, "warning": 1, "info": 2}
    rows: list[tuple[int, str]] = []
    for section, body in report.items():
        if not isinstance(body, dict):
            continue
        for f in body.get("findings") or []:
            if not isinstance(f, dict):
                continue
            sev = str(f.get("severity", "info"))
            where = ", ".join(
                x for x in (
                    str(f.get("selector") or ""),
                    f"in {f['sourceFile']}" if f.get("sourceFile") else "",
                    f"at {f['time']}s" if f.get("time") is not None else "",
                ) if x
            )
            hint = f" Try {f['suggestedColor']}." if f.get("suggestedColor") else ""
            rows.append((rank.get(sev, 3), f"{sev}: [{section}/{f.get('code', '?')}] {f.get('message', '')}"
                                           f"{f' ({where})' if where else ''}{hint}"))
    return [text for _, text in sorted(rows, key=lambda r: r[0])]


def check(job: Job) -> dict[str, Any]:
    job.progress(0.05, "Starting the check")
    text = hf_runner.run(
        _tools(), ["check", str(job.project), "--json"], key=job.key, cwd=job.project,
        writable=(job.project,), timeout=300, chrome=True, ok_codes=(0, 1),
    )
    report = _envelope(text, job.project, "check")
    lines = findings(report)
    errors = sum(1 for x in lines if x.startswith("error:"))
    warnings = sum(1 for x in lines if x.startswith("warning:"))
    ok = bool(report.get("ok")) and errors == 0
    summary = {"ok": ok, "errors": errors, "warnings": warnings, "at": job_files.now()}
    projects.update_meta(job.project, lastCheck=summary)
    return {**summary, "findings": lines[:MAX_FINDINGS], "more": max(0, len(lines) - MAX_FINDINGS),
            "message": "Clean" if ok else f"{errors} error(s), {warnings} warning(s)"}


def _times(raw: Any) -> list[float]:
    if raw in (None, "", []):
        return []
    items = raw.split(",") if isinstance(raw, str) else raw if isinstance(raw, list) else [raw]
    try:
        times = sorted({round(float(t), 3) for t in items})
    except (TypeError, ValueError):
        raise ValueError("at must be seconds, like [0.5, 2, 4.5]") from None
    if any(t < 0 for t in times) or len(times) > MAX_STILLS:
        raise ValueError(f"at takes 1 to {MAX_STILLS} times of 0 s or more")
    return times


#: Snapshot folders kept per project (plus any a note still points at).
KEEP_SNAPSHOTS = 20
#: Previews for the agent: JPEGs that fit in this many pixels each way.
PREVIEW_PX = 960


def _rel(project: Path, path: Path) -> str:
    return path.resolve().relative_to(project.resolve()).as_posix()


def _previews(tools: hf_runner.Tools, project: Path, frames: list[dict[str, Any]], out: Path, key: str) -> None:
    """Add ``preview`` (a small JPEG beside the full PNG) to each frame, in one FFmpeg run.

    A failure leaves the frames without previews (the contact sheet stands in).
    """
    if tools.ffmpeg is None or not frames:
        return
    from . import report as checks

    folder = out / "preview"
    folder.mkdir(parents=True, exist_ok=True)
    args = ["-hide_banner", "-loglevel", "error", "-y"]
    for f in frames:
        args += ["-i", str(project / f["file"])]
    targets = []
    for i, f in enumerate(frames):
        target = folder / (Path(f["file"]).stem + ".jpg")
        targets.append(target)
        args += ["-map", f"{i}:v", "-vf", f"scale={PREVIEW_PX}:{PREVIEW_PX}:force_original_aspect_ratio=decrease",
                 "-frames:v", "1", "-q:v", "4", str(target)]
    try:
        checks._run(tools.ffmpeg, args, key, writable=(out,), timeout=120)
    except (hf_runner.Refusal, OSError):
        return
    for f, target in zip(frames, targets):
        if target.is_file():
            f["preview"] = _rel(project, target)


def _prune_snapshots(project: Path, keep_folder: Path) -> None:
    """Keep the newest :data:`KEEP_SNAPSHOTS` per-job folders and any a note uses."""
    root = project / "snapshots"
    used = json.dumps(job_files.read_json(project / "notes.json") or {})
    folders = [p for p in root.iterdir() if p.is_dir() and not p.is_symlink() and job_files.JOB_ID.match(p.name)]
    folders.sort(key=lambda p: p.stat().st_mtime, reverse=True)
    for folder in folders[KEEP_SNAPSHOTS:]:
        if folder == keep_folder or f"snapshots/{folder.name}/" in used:
            continue
        try:
            procs.delete(folder)
        except OSError:
            pass


def snapshot(job: Job) -> dict[str, Any]:
    """Stills in ``snapshots/<job id>/``, so no snapshot clears another's (or a note's).

    Result: ``{frames: [{file, time, preview?}], sheets: [...], folder}``, paths
    relative to the project: ``file`` the full-size PNG
    (``snapshots/<job id>/frame-00-at-1.5s.png``), ``preview`` a JPEG at most
    :data:`PREVIEW_PX` px each way (``snapshots/<job id>/preview/frame-00-at-1.5s.jpg``),
    ``sheets`` HyperFrames' contact sheet(s).
    """
    times = _times(job.args.get("at"))
    out = job.project / "snapshots" / job.id
    out.mkdir(parents=True, exist_ok=True)
    args = ["snapshot", str(job.project), "-o", str(out), "--json"]
    args += ["--at", ",".join(f"{t:g}" for t in times), "--no-end"] if times else ["--frames", "4"]
    job.progress(0.05, "Taking stills")
    tools = _tools()
    text = hf_runner.run(tools, args, key=job.key, cwd=job.project, writable=(job.project,),
                         timeout=300, chrome=True)
    report = _envelope(text, job.project, "snapshot")
    frames = []
    for f in report.get("frames") or []:
        path = Path(str(f.get("path", "")))
        if path.is_file() and path.resolve().is_relative_to(out.resolve()):
            frames.append({"file": _rel(job.project, path), "time": f.get("time")})
    if not frames:
        raise hf_runner.Refusal("The snapshot finished but saved no stills")
    sheets = [_rel(job.project, Path(str(p))) for p in report.get("contactSheets") or []
              if Path(str(p)).is_file() and Path(str(p)).resolve().is_relative_to(out.resolve())]
    job.progress(0.9, "Making previews")
    _previews(tools, job.project, frames, out, job.key)
    poster = job.project / "poster.png"
    if not poster.exists():
        shutil.copy2(job.project / frames[len(frames) // 2]["file"], poster)
    _prune_snapshots(job.project, out)
    return {"frames": frames, "sheets": sheets, "folder": _rel(job.project, out),
            "message": f"{len(frames)} still(s)"}


def _next_number(renders: Path) -> int:
    nums = [int(m.group(1)) for p in renders.iterdir() if (m := re.match(r"^(\d+)[.-]", p.name))]
    return max(nums, default=0) + 1


# ── 03-editor: render options and the report ──
#: format -> (HyperFrames --format, output suffix; "" = a folder of frames)
FORMATS = {"mp4": ("mp4", ".mp4"), "webm": ("webm", ".webm"), "gif": ("gif", ".gif"),
           "png": ("png-sequence", "")}
FPS = (30, 60)


def render_options(args: dict[str, Any]) -> tuple[str, str, int | None]:
    """``(format, quality, fps)`` from a job's args, or ``ValueError``. Defaults: mp4, draft, the video's own."""
    fmt = str(args.get("format") or "mp4")
    quality = str(args.get("quality") or "draft")
    fps = args.get("fps")
    if fmt not in FORMATS:
        raise ValueError(f"format must be one of {', '.join(FORMATS)}")
    if quality not in QUALITIES:
        raise ValueError(f"quality must be one of {', '.join(QUALITIES)}")
    if fps is not None and fps not in FPS:
        raise ValueError("fps must be 30 or 60")
    return fmt, quality, fps


def _size(path: Path) -> int:
    return sum(p.stat().st_size for p in path.rglob("*") if p.is_file()) if path.is_dir() else path.stat().st_size


def render(job: Job) -> dict[str, Any]:
    fmt, quality, fps = render_options(job.args)
    hf_format, suffix = FORMATS[fmt]
    renders = job.project / "renders"
    renders.mkdir(exist_ok=True)
    n = _next_number(renders)
    name = f"{n:03d}"
    out_name = f"{name}{suffix}" if suffix else f"{name}-frames"
    tmp = renders / f".{name}.part{suffix}"
    procs.delete(tmp)
    started = job_files.now()
    job.progress(0.01, "Starting the render")
    tools = _tools()
    args = ["render", str(job.project), "-o", str(tmp), "--format", hf_format, "--refuse-outside-files",
            "-q", quality]
    if fps:
        args += ["--fps", str(fps)]
    hf_runner.run(
        tools, args, key=job.key, cwd=job.project, writable=(job.project,), timeout=3600, chrome=True,
        on_progress=lambda pct: job.progress(pct * 0.9, f"Rendering {int(pct * 100)}%"),
    )
    if not tmp.exists():
        raise hf_runner.Refusal("HyperFrames finished but wrote no video")
    final = renders / out_name
    procs.replace(tmp, final)
    meta = projects.meta(job.project)
    report: dict[str, Any] = {
        "n": n, "file": f"renders/{out_name}", "format": fmt, "quality": quality, "fps": fps,
        "sizeBytes": _size(final), "duration": projects.duration(job.project), "ratio": meta.get("ratio"),
        "style": meta.get("style"), "lastCheck": meta.get("lastCheck"), "job": job.id, "startedAt": started,
    }
    if fmt in ("mp4", "webm"):
        job.progress(0.92, "Checking the video")
        from . import report as checks

        try:
            report["checks"] = checks.build(tools, final, job.key)
        except procs.Cancelled:  # the video is done: keep it, skip only the checks
            report["checks"] = {"error": "cancelled"}
        except (hf_runner.Refusal, OSError) as exc:  # a check that fails never loses the render
            report["checks"] = {"error": str(exc)}
    report["endedAt"] = job_files.now()
    job_files.write_json(renders / f"{name}.report.json", report)
    projects.update_meta(job.project, lastRender={"file": report["file"], "n": n, "at": report["endedAt"],
                                                  "quality": quality, "format": fmt, "fps": fps},
                         status="rendered")
    skipped = " (checks skipped: cancelled)" if report.get("checks") == {"error": "cancelled"} else ""
    return {**report, "path": str(final), "message": f"Rendered {report['file']}{skipped}"}


KINDS: FileKinds = {
    "check": (check, "quick"),
    "snapshot": (snapshot, "quick"),
    "render": (render, "render"),
}
