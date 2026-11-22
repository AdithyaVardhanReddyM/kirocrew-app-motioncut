"""Editor file work (spec 03): served files, variables, scene order, text, notes, one undo.

Pure: imports nothing from the gateway, so tests call it on a temp project. The
routes in ``editor_routes.py`` add the owner gate, scrub and audit.

Every editor write goes through :func:`edit`, which keeps ONE undo copy of the
video's HTML files in ``<project>/.undo/``. :func:`undo` puts it back, unless an
agent changed those files since; then it refuses rather than lose that work.
"""

from __future__ import annotations

import base64
import hashlib
import html
import json
import mimetypes
import re
import shutil
import uuid
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterator

from . import job_files, projects, safe_path

#: Fixed-depth file routes: ``/files/{p1}`` .. ``/files/{p1}/.../{p6}`` (no tail form).
MAX_DEPTH = 6
#: Text files larger than this are refused, not served unscanned.
MAX_TEXT_BYTES = 8 * 1024 * 1024
TEXT_TYPES = ("text/", "application/javascript", "application/json", "image/svg+xml")
#: Top-level names the preview never serves: job state and the undo copy.
HIDDEN = frozenset({"jobs"})

mimetypes.add_type("font/woff2", ".woff2")
mimetypes.add_type("font/woff", ".woff")
mimetypes.add_type("text/javascript", ".js")
mimetypes.add_type("text/javascript", ".mjs")


class Conflict(ValueError):
    """The files changed since the edit this would undo."""


# ── served files ────────────────────────────────────────────────────────────


def file_for(project: Path, parts: list[str]) -> tuple[Path, str]:
    """``(path, content type)`` of a preview file, or :class:`safe_path.PathRefused`."""
    if not 1 <= len(parts) <= MAX_DEPTH:
        raise safe_path.PathRefused("Files sit at most six folders deep")
    if any(p.startswith(".") for p in parts) or parts[0] in HIDDEN:
        raise safe_path.PathRefused("That file is not part of the video")
    path = safe_path.inside(project, "/".join(parts))
    if not path.is_file():
        raise safe_path.PathRefused("No such file")
    ctype = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    return path, ctype


def is_text(ctype: str) -> bool:
    return ctype.startswith(TEXT_TYPES)


# ── one undo ────────────────────────────────────────────────────────────────


def _video_files(project: Path) -> list[Path]:
    return [project / "index.html", *sorted((project / "compositions").glob("*.html"))]


def _digest(project: Path) -> dict[str, str]:
    return {p.relative_to(project).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
            for p in _video_files(project) if p.is_file()}


@contextmanager
def edit(project: Path, what: str) -> Iterator[None]:
    """Copy the HTML files, run the edit, then remember how they look after it.

    If the edit raises, the copy is put back and dropped, so a failed edit leaves
    no trace and the older undo is lost (shortcut: one undo level; keep a stack
    once the UI wants redo or many undos).
    """
    undo_dir = project / ".undo"
    staging = project / f".undo.{uuid.uuid4().hex[:6]}"
    staging.mkdir()
    before = _digest(project)
    for rel in before:
        target = staging / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(project / rel, target)
    try:
        yield
    except BaseException:
        for rel in before:
            shutil.copy2(staging / rel, project / rel)
        shutil.rmtree(staging, ignore_errors=True)
        raise
    job_files.write_json(staging / "undo.json", {"what": what, "before": sorted(before), "after": _digest(project),
                                                 "at": job_files.now()})
    shutil.rmtree(undo_dir, ignore_errors=True)
    staging.rename(undo_dir)
    projects.touch_changed(project)


def undo_info(project: Path) -> dict[str, Any] | None:
    data = job_files.read_json(project / ".undo" / "undo.json")
    return {"what": data.get("what"), "at": data.get("at")} if isinstance(data, dict) else None


def undo(project: Path) -> str:
    """Restore the copy taken before the last edit; returns what was undone."""
    undo_dir = project / ".undo"
    data = job_files.read_json(undo_dir / "undo.json")
    if not isinstance(data, dict):
        raise ValueError("Nothing to undo")
    if _digest(project) != data.get("after"):
        raise Conflict("The video changed after that edit, so undo would lose newer work")
    for rel in data.get("before") or []:
        target = safe_path.writable(project, str(rel))
        shutil.copy2(safe_path.inside(undo_dir, str(rel)), target)
    for rel in set(data.get("after") or {}) - set(data.get("before") or []):
        safe_path.writable(project, str(rel)).unlink(missing_ok=True)  # made by the edit
    shutil.rmtree(undo_dir, ignore_errors=True)
    projects.touch_changed(project)
    return str(data.get("what") or "edit")


# ── variables ───────────────────────────────────────────────────────────────

_VARS = re.compile(r"(data-composition-variables=')(\[.*?\])(')", re.S)
_COLOR = re.compile(r"^#[0-9a-fA-F]{3,8}$")


def _index(project: Path) -> str:
    return (project / "index.html").read_text(encoding="utf-8")


def variables(project: Path) -> list[dict[str, Any]]:
    """The video's variables (``data-composition-variables`` on ``index.html``)."""
    m = _VARS.search(_index(project))
    if not m:
        return []
    try:
        items = json.loads(html.unescape(m.group(2)))
    except ValueError:
        return []
    return [v for v in items if isinstance(v, dict) and isinstance(v.get("id"), str)]


def _checked(var: dict[str, Any], value: Any) -> Any:
    kind, name = var.get("type"), var["id"]
    if kind == "color":
        if not isinstance(value, str) or not _COLOR.match(value):
            raise ValueError(f"{name} takes a colour like #3f7a64")
    elif kind == "number":
        if isinstance(value, bool) or not isinstance(value, (int, float)) or value != value or abs(value) > 1e6:
            raise ValueError(f"{name} takes a number")
    elif kind == "boolean":
        if not isinstance(value, bool):
            raise ValueError(f"{name} takes true or false")
    elif not isinstance(value, str) or len(value) > 200 or "<" in value:
        raise ValueError(f"{name} takes text of up to 200 characters, no <")
    return value


def set_variables(project: Path, values: Any) -> list[dict[str, Any]]:
    """Change variable defaults in one place for the whole video."""
    if not isinstance(values, dict) or not values:
        raise ValueError("Send values as {id: value}")
    items = variables(project)
    by_id = {v["id"]: v for v in items}
    unknown = [k for k in values if k not in by_id]
    if unknown:
        raise ValueError(f"No variable {unknown[0]!r} in this video")
    for key, value in values.items():
        by_id[key]["default"] = _checked(by_id[key], value)
    body = ",\n  ".join(json.dumps(v, ensure_ascii=False).replace("&", "&amp;").replace("'", "&#39;")
                        for v in items)
    with edit(project, "variables"):
        text = _index(project)
        text = _VARS.sub(lambda m: f"{m.group(1)}[\n  {body}\n]{m.group(3)}", text, count=1)
        (project / "index.html").write_text(text, encoding="utf-8")
    return items


# ── scenes ──────────────────────────────────────────────────────────────────

_HOST = re.compile(r'<div\b[^>]*\bdata-composition-src="[^"]*"[^>]*>\s*</div>', re.S)
_ROOT_OPEN = re.compile(r'<div\b[^>]*\bid="root"[^>]*>', re.S)


def reorder(project: Path, order: Any) -> list[dict[str, Any]]:
    """Put the mounted scenes in *order*, back to back from the first one's start.

    shortcut: starts are re-laid end to end, so overlaps between scenes (cross
    fades) are dropped; keep per-gap offsets once transitions overlap scenes.
    """
    text = _index(project)
    # Overlay tracks (captions: ``data-track-kind``) span the film and keep their place.
    found = [m for m in _HOST.finditer(text) if "data-track-kind=" not in m.group(0)]
    by_id: dict[str, str] = {}
    for m in found:
        attrs = dict(re.findall(r'\b([a-z-]+)="([^"]*)"', m.group(0)))
        by_id[attrs.get("id", "")] = m.group(0)
    if not isinstance(order, list) or sorted(map(str, order)) != sorted(by_id):
        raise ValueError("order must list every scene id once")
    scenes = {s["id"]: s for s in projects.hosts(text) if s["id"] in by_id}
    at = min((s["start"] for s in scenes.values()), default=0.0)
    new_hosts = []
    for sid in order:
        tag = re.sub(r'data-start="[^"]*"', f'data-start="{at:g}"', by_id[sid], count=1)
        new_hosts.append(tag)
        at += scenes[sid]["duration"]
    out, last = [], 0
    for m, tag in zip(found, new_hosts):
        out += [text[last:m.start()], tag]
        last = m.end()
    out.append(text[last:])
    with edit(project, "scene order"):
        (project / "index.html").write_text("".join(out), encoding="utf-8")
    return projects.hosts("".join(out))


# ── text ────────────────────────────────────────────────────────────────────

_ELEMENT_ID = re.compile(r"^[A-Za-z][\w-]{0,79}$")


def text_files(project: Path) -> list[str]:
    return [p.relative_to(project).as_posix() for p in _video_files(project) if p.is_file()]


def set_text(project: Path, rel: str, element_id: str, value: Any) -> None:
    """Replace the text of the element ``id=element_id`` in *rel*. Only text-only elements."""
    if rel not in text_files(project):
        raise ValueError("file must be index.html or a scene in compositions/")
    if not isinstance(element_id, str) or not _ELEMENT_ID.match(element_id):
        raise ValueError("id must be an element id like title")
    if not isinstance(value, str) or len(value) > 2000:
        raise ValueError("text must be up to 2000 characters")
    path = project / rel
    source = path.read_text(encoding="utf-8")
    pattern = re.compile(rf'(<([a-zA-Z][\w-]*)\b[^>]*\bid="{re.escape(element_id)}"[^>]*>)([^<]*)(</\2>)')
    m = pattern.search(source)
    if not m:
        raise ValueError(f"No text-only element #{element_id} in {rel}")
    with edit(project, f"text of #{element_id}"):
        path.write_text(source[:m.start(3)] + html.escape(value, quote=False) + source[m.end(3):], encoding="utf-8")


# ── notes ───────────────────────────────────────────────────────────────────

MAX_STILL_BYTES = 4 * 1024 * 1024
_PNG = re.compile(r"^data:image/png;base64,([A-Za-z0-9+/=\s]+)$")


def _frac(value: Any, name: str) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not 0 <= value <= 100:
        raise ValueError(f"{name} must be a percent of the frame, 0 to 100")
    return round(float(value), 2)


def _save_notes(project: Path, items: list[dict[str, Any]]) -> None:
    # shortcut: read-modify-write with no lock; note_done (tool server) writes the same
    # file. Add a lock file if a lost reply is ever seen.
    job_files.write_json(project / "notes.json", {"notes": items})


def add_note(project: Path, body: dict[str, Any]) -> dict[str, Any]:
    """A Comment pin (``spot``) or a Draw circle (``circle``) at a moment."""
    t = body.get("time")
    if isinstance(t, bool) or not isinstance(t, (int, float)) or not 0 <= t <= 36000:
        raise ValueError("time must be seconds from the start")
    text = str(body.get("text") or "").strip()
    if not 1 <= len(text) <= 2000:
        raise ValueError("Write a note of 1 to 2000 characters")
    spot = body.get("spot") or {}
    if not isinstance(spot, dict):
        raise ValueError("spot must be {x, y}")
    note: dict[str, Any] = {
        "id": f"n-{uuid.uuid4().hex[:8]}", "time": round(float(t), 2),
        "spot": {"x": _frac(spot.get("x"), "spot.x"), "y": _frac(spot.get("y"), "spot.y")},
        "circle": None, "text": text, "still": None, "stillJob": None, "status": "open",
        "createdAt": job_files.now(), "sentAt": None, "reply": None, "doneAt": None,
    }
    circle = body.get("circle")
    if circle is not None:
        if not isinstance(circle, dict):
            raise ValueError("circle must be {x, y, r}")
        note["circle"] = {k: _frac(circle.get(k), f"circle.{k}") for k in ("x", "y", "r")}
    still = body.get("still")
    if still:
        m = _PNG.match(still) if isinstance(still, str) else None
        if not m:
            raise ValueError("still must be a data:image/png;base64 URL")
        data = base64.b64decode(m.group(1), validate=False)
        if len(data) > MAX_STILL_BYTES or not data.startswith(b"\x89PNG"):
            raise ValueError("still must be a PNG of up to 4 MB")
        (project / "notes").mkdir(exist_ok=True)
        (project / "notes" / f"{note['id']}.png").write_bytes(data)
        note["still"] = f"notes/{note['id']}.png"
    else:
        note["stillJob"] = job_files.submit(project, "snapshot", {"at": [note["time"]]})
    _save_notes(project, [*projects.notes(project), note])
    return note


def remove_note(project: Path, note_id: str) -> None:
    items = projects.notes(project)
    kept = [n for n in items if n.get("id") != note_id]
    if len(kept) == len(items):
        raise ValueError(f"No note {note_id!r}")
    _save_notes(project, kept)


def _resolve_still(project: Path, note: dict[str, Any]) -> None:
    if note.get("still") or not note.get("stillJob"):
        return
    state = job_files.read(project, str(note["stillJob"]))
    frames = (state.get("result") or {}).get("frames") if state.get("state") == "done" else None
    if frames:
        note["still"] = frames[0].get("file")


def clock(seconds: float) -> str:
    """``mm:ss.f``"""
    tenths = int(round(float(seconds) * 10))
    return f"{tenths // 600:02d}:{tenths % 600 // 10:02d}.{tenths % 10}"


def send(project: Path) -> dict[str, Any]:
    """The chat message for every open note; marks them sent. The page posts it."""
    items = projects.notes(project)
    open_notes = [n for n in items if n.get("status", "open") == "open"]
    if not open_notes:
        raise ValueError("No open notes to send")
    lines = [f"{len(open_notes)} note(s) on the video. Fix each, then call note_done with its id and a "
             "one-line reply."]
    for n in sorted(open_notes, key=lambda x: float(x.get("time") or 0)):
        _resolve_still(project, n)
        spot = n.get("circle") or n.get("spot") or {}
        where = f"circle at {spot.get('x')}%, {spot.get('y')}% r {spot['r']}%" if "r" in spot else \
            f"at {spot.get('x')}% across, {spot.get('y')}% down"
        lines += ["", f"[{n['id']}] {clock(n.get('time') or 0)}, {where}", str(n.get("text", "")),
                  f"still: {n['still']}" if n.get("still") else "still: not ready"]
        n["sentAt"] = job_files.now()
    _save_notes(project, items)
    return {"message": "\n".join(lines), "notes": open_notes,
            "stills": [n["still"] for n in open_notes if n.get("still")]}
