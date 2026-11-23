"""The timeline: ``hyperframes timeline <dir> --json`` and its edit subcommands (0.9.81).

Read gives one track per timed element; edits (move, trim, split, delete) run
HyperFrames on the project folder, so the file stays the one source of truth.
Every edit goes through :func:`editor.edit`, so the editor's one undo covers it
(HyperFrames' own ``timeline undo <receipt>`` is not used: it needs the receipt
JSON and keeps its own history under the private HOME).
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from . import editor, hf_runner, projects

OPS = ("move", "trim", "split", "delete")
_REF = re.compile(r"^#[A-Za-z_][\w-]{0,79}$")
_KEEP = ("id", "ref", "kind", "trackKind", "start", "duration", "end", "absStart", "absEnd", "file",
         "trackIndex", "src", "nested", "label")


def _tools() -> hf_runner.Tools:
    from .setup import rows  # only Node is needed: timeline opens no browser

    return rows.tools()


def _json(text: str) -> dict[str, Any]:
    """The JSON object in a ``--json`` run's output (other lines may come first)."""
    start = text.find("{")
    while start != -1:
        try:
            data = json.loads(text[start:])
        except ValueError:
            start = text.find("{", start + 1)
            continue
        if isinstance(data, dict):
            return data
        break
    raise hf_runner.Refusal(hf_runner.reason(text, "timeline"))


def _run(project: Path, args: list[str]) -> dict[str, Any]:
    text = hf_runner.run(_tools(), ["timeline", *args, "--json"], key=f"timeline:{project.name}", cwd=project,
                         writable=(project,), timeout=60, ok_codes=(0, 1))
    data = _json(text)
    if data.get("ok") is False:
        err: dict[str, Any] = data["error"] if isinstance(data.get("error"), dict) else {}
        msg = str(err.get("message") or data.get("reason") or "the edit was refused")
        fix = str(err.get("hint") or data.get("fix") or "")
        raise ValueError(f"{msg[:200]}{f'. {fix[:200]}' if fix else ''}")
    return data


def _num(body: dict[str, Any], key: str, required: bool = False) -> str | None:
    value = body.get(key)
    if value is None and not required:
        return None
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not 0 <= value <= 36000:
        raise ValueError(f"{key} must be seconds, 0 or more")
    return f"{float(value):g}"


def tracks(data: dict[str, Any], scenes: list[dict[str, Any]]) -> dict[str, Any]:
    """The page's shape: tracks of rows, plus cut marks at scene edges."""
    tl: dict[str, Any] = data["timeline"] if isinstance(data.get("timeline"), dict) else {}
    out = []
    for track in tl.get("tracks") or []:
        if not isinstance(track, dict):
            continue
        rows = [{k: r.get(k) for k in _KEEP} for r in track.get("rows") or [] if isinstance(r, dict)]
        out.append({"kind": track.get("kind"), "rows": rows})
    cuts = sorted({round(s["start"], 3) for s in scenes if s["start"] > 0})
    return {"duration": tl.get("duration"), "tracks": out, "cuts": cuts,
            "beats": None, "waveform": None}  # filled by spec 04


def read(project: Path) -> dict[str, Any]:
    data = _run(project, [str(project)])
    index = (project / "index.html").read_text(encoding="utf-8")
    return tracks(data, projects.hosts(index))


def edit(project: Path, body: dict[str, Any]) -> dict[str, Any]:
    """One edit: ``{op, ref, time?, start?, end?, duration?}``. Returns the new timeline."""
    op, ref = body.get("op"), body.get("ref")
    if op not in OPS:
        raise ValueError(f"op must be one of {', '.join(OPS)}")
    if not isinstance(ref, str) or not _REF.match(ref):
        raise ValueError("ref must be a clip ref like #title, as the timeline lists it")
    args = [op, ref]
    if op in ("move", "split"):
        args.append(str(_num(body, "time", required=True)))
    if op in ("trim", "delete"):
        for key in ("start", "end", "duration") if op == "trim" else ("start", "end"):
            if (value := _num(body, key)) is not None:
                args += [f"--{key}", value]
        if op == "trim" and len(args) == 2:
            raise ValueError("trim needs start, end or duration")
    args += ["--dir", str(project)]
    with editor.locked(project):
        with editor.edit(project, f"{op} {ref}", files=_files_of(project, ref)):
            _run(project, args)
    return read(project)


def _files_of(project: Path, ref: str) -> list[str] | None:
    """The files an edit of *ref* writes: the one holding its element, plus index.html.

    ``None`` (every HTML file) when no file holds it, so the edit is still covered.
    """
    needle = re.compile(rf'\bid="{re.escape(ref[1:])}"')
    for rel in editor.text_files(project):
        try:
            if needle.search((project / rel).read_text(encoding="utf-8", errors="replace")):
                return sorted({rel, "index.html"})
        except OSError:
            continue
    return None
