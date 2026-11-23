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
from typing import Any, ContextManager, Iterable, Iterator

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


def locked(project: Path) -> ContextManager[Any]:
    """The project's write lock (:func:`projects.lock`) around a read-modify-write of its files.

    Every editor write that reads a file and writes it back runs inside this:
    variables, scene order, text, timeline edits, undo and the notes file.
    """
    return projects.lock(project)


@contextmanager
def edit(project: Path, what: str, files: Iterable[str] | None = None) -> Iterator[None]:
    """Copy the HTML files the edit may write, run it, then remember how they look after.

    *files* are the project paths the edit writes (``None``: every HTML file). Only
    those are copied, restored on failure and put back by :func:`undo`, so a scene
    the agent writes while a slow edit runs is never reverted with it.

    If the edit raises, the copied files that it changed are put back and the copy
    is dropped, so a failed edit leaves no trace and the older undo is lost
    (shortcut: one undo level; keep a stack once the UI wants redo or many undos).
    """
    undo_dir = project / ".undo"
    staging = project / f".undo.{uuid.uuid4().hex[:6]}"
    staging.mkdir()
    before_all = _digest(project)
    touched = sorted(before_all if files is None else {f for f in files if f in before_all})
    for rel in touched:
        target = staging / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(project / rel, target)
    try:
        yield
    except BaseException:
        now = _digest(project)
        for rel in touched:
            if now.get(rel) != before_all[rel]:
                shutil.copy2(staging / rel, project / rel)
        shutil.rmtree(staging, ignore_errors=True)
        raise
    after = _digest(project)
    made = sorted(set(after) - set(before_all)) if files is None else []
    job_files.write_json(staging / "undo.json", {"what": what, "before": touched, "made": made, "after": after,
                                                 "at": job_files.now()})
    shutil.rmtree(undo_dir, ignore_errors=True)
    staging.rename(undo_dir)
    projects.touch_changed(project)


def undo_info(project: Path) -> dict[str, Any] | None:
    """The edit :func:`undo` would take back, or ``None`` (none kept, or the files changed since)."""
    data = job_files.read_json(project / ".undo" / "undo.json")
    if not isinstance(data, dict) or _digest(project) != data.get("after"):
        return None
    return {"what": data.get("what"), "at": data.get("at")}


def undo(project: Path) -> str:
    """Restore the copy taken before the last edit; returns what was undone."""
    undo_dir = project / ".undo"
    with locked(project):
        data = job_files.read_json(undo_dir / "undo.json")
        if not isinstance(data, dict):
            raise ValueError("Nothing to undo")
        if _digest(project) != data.get("after"):
            raise Conflict("The video changed after that edit, so undo would lose newer work")
        before = [str(r) for r in data.get("before") or []]
        made = data["made"] if "made" in data else set(data.get("after") or {}) - set(before)
        for rel in before:
            target = safe_path.writable(project, rel)
            shutil.copy2(safe_path.inside(undo_dir, rel), target)
        for rel in made or []:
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
    with locked(project):
        return _set_variables(project, values)


def _set_variables(project: Path, values: Any) -> list[dict[str, Any]]:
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
    with edit(project, "variables", files=["index.html"]):
        text = _index(project)
        text = _VARS.sub(lambda m: f"{m.group(1)}[\n  {body}\n]{m.group(3)}", text, count=1)
        (project / "index.html").write_text(text, encoding="utf-8")
    return items


# ── scenes ──────────────────────────────────────────────────────────────────

# A scene's own fields: what the block declares (``data-composition-variables`` in its
# file) and what this video fills in (``data-variable-values`` on its host in index.html).
# Elements show them through ``data-var-text`` / ``data-var-src``, so picking an element
# on the preview leads to the field that fills it.

_SCENE_VARS = re.compile(r"""data-composition-variables\s*=\s*'(\[.*?\])'""", re.S)
_VAR_SRC = re.compile(r'data-var-src="([A-Za-z_][\w-]{0,79})"')
_VALUES_ATTR = re.compile(r"""\sdata-variable-values\s*=\s*(?:'[^']*'|"[^"]*")""", re.S)
_WEB_LINK = re.compile(r"^\s*(?:[a-z][a-z0-9+.-]*:)?//", re.I)


def _host(index_html: str, scene_id: str) -> tuple[re.Match[str], dict[str, str]]:
    for m, found in projects.host_matches(index_html):
        if found.get("id") == scene_id:
            return m, found
    raise ValueError(f"No scene {scene_id!r} in this video")


def _scene_defs(project: Path, src: str) -> tuple[list[dict[str, Any]], set[str]]:
    """The scene file's field definitions, and the fields used as a picture's ``src``."""
    try:
        text = safe_path.inside(project, src).read_text(encoding="utf-8")
    except (OSError, safe_path.PathRefused):
        return [], set()
    m = _SCENE_VARS.search(text)
    try:
        items = json.loads(html.unescape(m.group(1))) if m else []
    except ValueError:
        items = []
    defs = [v for v in items if isinstance(v, dict) and isinstance(v.get("id"), str)]
    return defs, set(_VAR_SRC.findall(text))


def scene_fields(project: Path, scene_id: str) -> dict[str, Any]:
    """``{scene, src, fields: [{id, type, label, value, picture, maxLength?, min?, max?, step?}]}``."""
    index = _index(project)
    _, found = _host(index, scene_id)
    src = found.get("data-composition-src", "")
    defs, pictures = _scene_defs(project, src)
    try:
        values = json.loads(found.get("data-variable-values") or "{}")
    except ValueError:
        values = {}
    values = values if isinstance(values, dict) else {}
    fields = []
    for d in defs:
        f = {k: d[k] for k in ("id", "type", "label", "maxLength", "min", "max", "step") if k in d}
        f["value"] = values.get(d["id"], d.get("default", ""))
        f["picture"] = d["id"] in pictures
        fields.append(f)
    return {"scene": scene_id, "src": src, "fields": fields}


def _field_value(project: Path, d: dict[str, Any], picture: bool, value: Any) -> Any:
    name, kind = d["id"], d.get("type", "string")
    if kind == "boolean":
        if not isinstance(value, bool):
            raise ValueError(f"{name} takes true or false")
        return value
    if kind == "number":
        if isinstance(value, bool) or not isinstance(value, (int, float)) or value != value:
            raise ValueError(f"{name} takes a number")
        lo, hi = d.get("min"), d.get("max")
        if (isinstance(lo, (int, float)) and value < lo) or (isinstance(hi, (int, float)) and value > hi):
            raise ValueError(f"{name} takes a number from {lo} to {hi}")
        return value
    if not isinstance(value, str):
        raise ValueError(f"{name} takes text")
    max_length = d.get("maxLength")
    limit = max_length if isinstance(max_length, int) else 2000
    if len(value) > limit:
        raise ValueError(f"{name} takes up to {limit} characters")
    if "<" in value:
        raise ValueError(f"{name} cannot hold <")
    if _WEB_LINK.match(value):
        raise ValueError(f"{name}: write a link without http(s)://; pictures must be files in assets/")
    if picture and value:
        if not value.startswith("assets/"):
            raise ValueError(f"{name} takes a picture in assets/, like assets/logo.png")
        if not safe_path.inside(project, value).is_file():
            raise ValueError(f"{value} is not in the project; add it in the Files panel first")
    return value


def set_scene_values(project: Path, scene_id: str, values: Any) -> dict[str, Any]:
    """Change some of a scene's fields (its host's ``data-variable-values``). One undo step."""
    if not isinstance(values, dict) or not values:
        raise ValueError("Send values as {field: value}")
    with locked(project):
        index = _index(project)
        m, found = _host(index, scene_id)
        defs, pictures = _scene_defs(project, found.get("data-composition-src", ""))
        by_id = {d["id"]: d for d in defs}
        try:
            current = json.loads(found.get("data-variable-values") or "{}")
        except ValueError:
            current = {}
        current = current if isinstance(current, dict) else {}
        for key, value in values.items():
            if key not in by_id:
                raise ValueError(f"Scene {scene_id} has no field {key!r}")
            current[key] = _field_value(project, by_id[key], key in pictures, value)
        body = re.sub(r"\n[ \t]*(?=\n)", "", _VALUES_ATTR.sub("", m.group(1)))
        body = f"{body.rstrip()}\n        data-variable-values='{projects._attr_json(current)}'"
        with edit(project, f"{scene_id} content", files=["index.html"]):
            text = _index(project)
            m2, _ = _host(text, scene_id)
            text = text[:m2.start(1)] + body + text[m2.end(1):]
            (project / "index.html").write_text(text, encoding="utf-8")
    return scene_fields(project, scene_id)



def reorder(project: Path, order: Any) -> list[dict[str, Any]]:
    """Put the mounted scenes in *order*, back to back from the first one's start.

    shortcut: starts are re-laid end to end, so overlaps between scenes (cross
    fades) are dropped; keep per-gap offsets once transitions overlap scenes.
    """
    with locked(project):
        return _reorder(project, order)


def _reorder(project: Path, order: Any) -> list[dict[str, Any]]:
    text = _index(project)
    # Overlay tracks (captions: ``data-track-kind``) span the film and keep their place.
    # Quote-aware: a ``>`` inside a block's params must not end the tag early.
    found = [m for m, a in projects.host_matches(text) if "data-track-kind" not in a]
    by_id: dict[str, str] = {}
    for m, a in projects.host_matches(text):
        if "data-track-kind" not in a:
            by_id[a.get("id", "")] = m.group(0)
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
    with edit(project, "scene order", files=["index.html"]):
        (project / "index.html").write_text("".join(out), encoding="utf-8")
    return projects.hosts("".join(out))


# ── text ────────────────────────────────────────────────────────────────────

_ELEMENT_ID = re.compile(r"^[A-Za-z][\w-]{0,79}$")


def text_files(project: Path) -> list[str]:
    return [p.relative_to(project).as_posix() for p in _video_files(project) if p.is_file()]


def set_text(project: Path, rel: str, element_id: str, value: Any) -> None:
    """Replace the text of the element ``id=element_id`` in *rel*. Only text-only elements."""
    with locked(project):
        _set_text(project, rel, element_id, value)


def _set_text(project: Path, rel: str, element_id: str, value: Any) -> None:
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
    with edit(project, f"text of #{element_id}", files=[rel]):
        path.write_text(source[:m.start(3)] + html.escape(value, quote=False) + source[m.end(3):], encoding="utf-8")


# ── notes ───────────────────────────────────────────────────────────────────

MAX_STILL_BYTES = 4 * 1024 * 1024
_PNG = re.compile(r"^data:image/png;base64,([A-Za-z0-9+/=\s]+)$")


def _frac(value: Any, name: str) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not 0 <= value <= 100:
        raise ValueError(f"{name} must be a percent of the frame, 0 to 100")
    return round(float(value), 2)


def _save_notes(project: Path, items: list[dict[str, Any]]) -> None:
    # Callers hold :func:`locked`; note_done (tool server) writes the same file.
    job_files.write_json(project / "notes.json", {"notes": items})


#: Points in one freehand Draw mark (the page thins longer strokes first).
MAX_STROKE = 400
_TARGET = re.compile(r"^#[A-Za-z_][\w-]{0,79}$")


def _where(n: dict[str, Any]) -> str:
    """Where a note sits, in words the agent can act on."""
    stroke = n.get("stroke") if isinstance(n.get("stroke"), list) else None
    spot = n.get("circle") if isinstance(n.get("circle"), dict) else n.get("spot")
    spot = spot if isinstance(spot, dict) else {}
    if stroke:
        xs = [p[0] for p in stroke if isinstance(p, list) and len(p) == 2]
        ys = [p[1] for p in stroke if isinstance(p, list) and len(p) == 2]
        where = (f"marked by hand from {min(xs):g}% to {max(xs):g}% across, {min(ys):g}% to {max(ys):g}% down"
                 if xs and ys else "marked by hand")
    elif "r" in spot:
        where = f"circle at {spot.get('x')}%, {spot.get('y')}% r {spot.get('r')}%"
    else:
        where = f"at {spot.get('x')}% across, {spot.get('y')}% down"
    if isinstance(n.get("target"), str):
        where += f", on element {n['target']}"
    return where


def add_note(project: Path, body: dict[str, Any]) -> dict[str, Any]:
    """A Comment pin (``spot``) or a Draw mark (``stroke``, or the older ``circle``) at a moment.

    ``target`` is the element under the note (``#id``) when the page could tell."""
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
    stroke = body.get("stroke")
    if stroke is not None:
        if not isinstance(stroke, list) or not 2 <= len(stroke) <= MAX_STROKE:
            raise ValueError(f"stroke must be 2 to {MAX_STROKE} [x, y] points")
        pts = []
        for pt in stroke:
            if not isinstance(pt, list) or len(pt) != 2:
                raise ValueError("stroke must be [x, y] points")
            pts.append([_frac(pt[0], "stroke x"), _frac(pt[1], "stroke y")])
        note["stroke"] = pts
    target = body.get("target")
    if target is not None:
        if not isinstance(target, str) or not _TARGET.match(target):
            raise ValueError("target must be an element id like #title")
        note["target"] = target
    still = body.get("still")
    data = b""
    if still:
        m = _PNG.match(still) if isinstance(still, str) else None
        if not m:
            raise ValueError("still must be a data:image/png;base64 URL")
        data = base64.b64decode(m.group(1), validate=False)
        if len(data) > MAX_STILL_BYTES or not data.startswith(b"\x89PNG"):
            raise ValueError("still must be a PNG of up to 4 MB")
    with locked(project):
        if data:
            (project / "notes").mkdir(exist_ok=True)
            (project / "notes" / f"{note['id']}.png").write_bytes(data)
            note["still"] = f"notes/{note['id']}.png"
        else:
            note["stillJob"] = job_files.submit(project, "snapshot", {"at": [note["time"]]})
        _save_notes(project, [*projects.notes(project), note])
    return note


def remove_note(project: Path, note_id: str) -> None:
    with locked(project):
        items = projects.notes(project)
        kept = [n for n in items if n.get("id") != note_id]
        if len(kept) == len(items):
            raise ValueError(f"No note {note_id!r}")
        _save_notes(project, kept)


_ENDED = frozenset({"done", "failed", "cancelled", "unknown"})


def _resolve_still(project: Path, note: dict[str, Any]) -> None:
    """Fill ``still`` from the note's snapshot job once it is done (its result names the file).

    A job that ended without a usable still clears ``stillJob``, so the page stops waiting.
    """
    job = note.get("stillJob")
    if note.get("still") or not job:
        return
    try:
        state = job_files.read(project, str(job))
    except ValueError:
        note["stillJob"] = None
        return
    if state.get("state") not in _ENDED:
        return
    raw = state.get("result")
    result: dict[str, Any] = raw if isinstance(raw, dict) else {}
    frames = result.get("frames") if state.get("state") == "done" else None
    first = frames[0] if isinstance(frames, list) and frames and isinstance(frames[0], dict) else {}
    rel = first.get("file")
    if isinstance(rel, str) and rel:
        try:
            file_for(project, rel.split("/"))
        except safe_path.PathRefused:
            rel = None
    note["still"] = rel if isinstance(rel, str) and rel else None
    note["stillJob"] = None if note["still"] is None else job


def notes(project: Path) -> list[dict[str, Any]]:
    """The notes as the page shows them: stills filled in from finished snapshot jobs."""
    items = projects.notes(project)
    for n in items:
        _resolve_still(project, n)
    return items


def clock(seconds: float) -> str:
    """``mm:ss.f``"""
    tenths = int(round(float(seconds) * 10))
    return f"{tenths // 600:02d}:{tenths % 600 // 10:02d}.{tenths % 10}"


def _num(value: Any) -> float:
    return float(value) if isinstance(value, (int, float)) and not isinstance(value, bool) else 0.0


def send(project: Path) -> dict[str, Any]:
    """The chat message for every open note; marks them sent. The page posts it."""
    with locked(project):
        items = projects.notes(project)
        open_notes = [n for n in items if n.get("status", "open") == "open" and isinstance(n.get("id"), str)]
        if not open_notes:
            raise ValueError("No open notes to send")
        meta = projects.meta(project)
        title = str(meta.get("title") or project.name) if isinstance(meta, dict) else project.name
        lines = [f"Project \"{title}\" (id {project.name}): {len(open_notes)} note(s) on the video. "
                 "Fix each, then call note_done with its id and a one-line reply."]
        for n in sorted(open_notes, key=lambda x: _num(x.get("time"))):
            _resolve_still(project, n)
            lines += ["", f"[{n['id']}] {clock(_num(n.get('time')))}, {_where(n)}", str(n.get("text", "")),
                      f"still: {n['still']}" if n.get("still") else "still: not ready"]
            n["sentAt"] = job_files.now()
        _save_notes(project, items)
    return {"message": "\n".join(lines), "notes": open_notes,
            "stills": [n["still"] for n in open_notes if n.get("still")]}
