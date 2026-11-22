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

QUALITIES = ("draft", "looks", "delivery")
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


def _envelope(text: str, project: Path) -> dict[str, Any]:
    """The ``--json`` envelope: the saved report file if named, else the JSON on stdout."""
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
                return data
    raise hf_runner.Refusal(hf_runner.reason(text, "check"))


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
    report = _envelope(text, job.project)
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


def snapshot(job: Job) -> dict[str, Any]:
    times = _times(job.args.get("at"))
    out = job.project / "snapshots"
    args = ["snapshot", str(job.project), "-o", str(out), "--json"]
    args += ["--at", ",".join(f"{t:g}" for t in times), "--no-end"] if times else ["--frames", "4"]
    job.progress(0.05, "Taking stills")
    text = hf_runner.run(_tools(), args, key=job.key, cwd=job.project, writable=(job.project,),
                         timeout=300, chrome=True)
    report = _envelope(text, job.project)
    frames = []
    for f in report.get("frames") or []:
        path = Path(str(f.get("path", "")))
        if path.is_file() and path.resolve().is_relative_to(out.resolve()):
            frames.append({"file": path.resolve().relative_to(job.project.resolve()).as_posix(),
                           "time": f.get("time")})
    if not frames:
        raise hf_runner.Refusal("The snapshot finished but saved no stills")
    poster = job.project / "poster.png"
    if not poster.exists():
        shutil.copy2(job.project / frames[len(frames) // 2]["file"], poster)
    return {"frames": frames, "message": f"{len(frames)} still(s)"}


def _next_number(renders: Path) -> int:
    nums = [int(p.stem) for p in renders.glob("*.mp4") if p.stem.isdigit()]
    return max(nums, default=0) + 1


def render(job: Job) -> dict[str, Any]:
    quality = str(job.args.get("quality") or "draft")
    if quality not in QUALITIES:
        raise ValueError(f"quality must be one of {', '.join(QUALITIES)}")
    renders = job.project / "renders"
    renders.mkdir(exist_ok=True)
    n = _next_number(renders)
    name = f"{n:03d}"
    tmp = renders / f".{name}.part.mp4"
    procs.delete(tmp)
    started = job_files.now()
    job.progress(0.01, "Starting the render")
    hf_runner.run(
        _tools(),
        ["render", str(job.project), "-o", str(tmp), "--format", "mp4", "--refuse-outside-files", "-q", quality],
        key=job.key, cwd=job.project, writable=(job.project,), timeout=3600, chrome=True,
        on_progress=lambda pct: job.progress(pct * 0.98, f"Rendering {int(pct * 100)}%"),
    )
    if not tmp.is_file():
        raise hf_runner.Refusal("HyperFrames finished but wrote no video")
    final = renders / f"{name}.mp4"
    procs.replace(tmp, final)
    meta = projects.meta(job.project)
    report = {
        "n": n, "file": f"renders/{name}.mp4", "quality": quality, "sizeBytes": final.stat().st_size,
        "duration": projects.duration(job.project), "ratio": meta.get("ratio"), "style": meta.get("style"),
        "lastCheck": meta.get("lastCheck"), "job": job.id, "startedAt": started, "endedAt": job_files.now(),
    }
    job_files.write_json(renders / f"{name}.report.json", report)
    projects.update_meta(job.project, lastRender={"file": report["file"], "n": n, "at": report["endedAt"],
                                                  "quality": quality}, status="rendered")
    return {**report, "path": str(final), "message": f"Rendered {report['file']}"}


KINDS: FileKinds = {
    "check": (check, "quick"),
    "snapshot": (snapshot, "quick"),
    "render": (render, "render"),
}
