"""Project folders on disk: create from a style's starter, read, list, mount scenes.

Layout (``docs/PLAN.md``, "Projects on disk")::

    <projects>/<id>/project.json brief.md storyboard.md index.html notes.json
                    compositions/ assets/ audio/ jobs/ renders/

Pure: imports nothing from the gateway. The tool server and the routes both call it
with the projects folder they were given.
"""

from __future__ import annotations

import html as _html
import json
import os
import re
import shutil
import uuid
from contextlib import AbstractContextManager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from . import job_files, project_files, safe_path, styles

#: Frame size per ratio. The starters are authored at 16:9.
RATIOS: dict[str, tuple[int, int]] = {
    "16:9": (1920, 1080),
    "9:16": (1080, 1920),
    "1:1": (1080, 1080),
    "4:5": (1080, 1350),
}
SCENE_ID = re.compile(r"^[a-z][a-z0-9-]{0,39}$")

_VARS = re.compile(r"(data-composition-variables=')(\[.*?\])(')", re.S)
#: Inside a tag: any run of characters that are not ``>`` or a quote, or a whole quoted
#: value, so a ``>`` inside an attribute never ends the tag.
TAG_BODY = r"""(?:[^>"']|"[^"]*"|'[^']*')*"""
#: An opening ``<div ...>`` (group 1: its attributes).
DIV_OPEN = re.compile(r"<div\b(" + TAG_BODY + r")>", re.S | re.I)
#: An empty ``<div ...></div>``, the shape of a scene host (group 1: its attributes).
EMPTY_DIV = re.compile(r"<div\b(" + TAG_BODY + r")>\s*</div>", re.S | re.I)
_ATTR = re.compile(r"""([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?""", re.S)


def app_root() -> Path:
    return Path(__file__).resolve().parent.parent


def new_id(title: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")[:40].strip("-") or "video"
    if not slug[0].isalnum():
        slug = "video-" + slug
    return f"{slug}-{uuid.uuid4().hex[:4]}"


def _meta_path(project: Path) -> Path:
    return project / "project.json"


#: The lock file :func:`lock` holds; app-owned (``safe_path`` refuses dot names).
LOCK_FILE = ".lock"
#: Raised by :func:`lock` when another writer holds the project too long (a ``ValueError``).
Busy = job_files.Busy


def lock(project: Path) -> AbstractContextManager[None]:
    """The project's write lock, for a read-modify-write of its files.

    ``with projects.lock(project): ...``. One lock file per project
    (``<project>/.lock``, ``O_CREAT | O_EXCL``), so it holds across the gateway,
    the runner thread and the tool server. Re-entrant in one thread; a lock left by
    a crash is broken after ``job_files.LOCK_STALE`` seconds; raises :data:`Busy`
    (a ``ValueError``) after ``job_files.LOCK_WAIT`` seconds.
    """
    return job_files.file_lock(project.resolve() / LOCK_FILE)


def meta(project: Path) -> dict[str, Any]:
    data = job_files.read_json(_meta_path(project))
    return data if isinstance(data, dict) else {}


def update_meta(project: Path, **changes: Any) -> dict[str, Any]:
    with lock(project):
        data = {**meta(project), **changes, "updatedAt": job_files.now()}
        job_files.write_json(_meta_path(project), data)
    return data


def touch_changed(project: Path) -> int:
    """Bump ``.changed``: the editor polls it and reloads the preview."""
    path = project / ".changed"
    with lock(project):
        try:
            count = int(path.read_text(encoding="utf-8").strip() or 0) + 1
        except (OSError, ValueError):
            count = 1
        path.write_text(str(count), encoding="utf-8")
    return count


def changed(project: Path) -> int:
    try:
        return int((project / ".changed").read_text(encoding="utf-8").strip() or 0)
    except (OSError, ValueError):
        return 0


# ── create ──────────────────────────────────────────────────────────────────


def _apply_ratio(html: str, ratio: str, sizes: dict[str, Any] | None) -> str:
    """Rewrite a 16:9 starter file for *ratio*: frame size and the per-ratio sizes.

    shortcut: plain text replacement of the 1920x1080 spellings the starters use;
    spec 05 part B's apply replaces this when styles switch ratio.
    """
    w, h = RATIOS[ratio]
    if ratio != "16:9":
        html = html.replace('data-width="1920"', f'data-width="{w}"')
        html = html.replace('data-height="1080"', f'data-height="{h}"')
        html = html.replace("width=1920, height=1080", f"width={w}, height={h}")
        html = html.replace("width: 1920px; height: 1080px", f"width: {w}px; height: {h}px")
    if sizes:
        def fix(m: re.Match[str]) -> str:
            try:
                variables = json.loads(m.group(2))
            except ValueError:
                return m.group(0)
            for var in variables:
                key = str(var.get("id", "")).removeprefix("mc-size-")
                if var.get("id") == "mc-margin":
                    key = "margin"
                if str(var.get("id", "")).startswith(("mc-size-", "mc-margin")) and key in sizes:
                    var["default"] = sizes[key]
            body = ",\n  ".join(json.dumps(v, ensure_ascii=False) for v in variables)
            return f"{m.group(1)}[\n  {body}\n]{m.group(3)}"

        html = _VARS.sub(fix, html, count=1)
    return html


def create(projects_root: Path, title: str, ratio: str = "16:9", style: str = "",
           examples: bool = True) -> dict[str, Any]:
    """Make a new project folder from *style*'s starter; returns its ``project.json``.

    ``examples=False`` starts with none of the starter's example scenes: their hosts
    are taken out of ``index.html`` and their ``compositions/`` files deleted.
    """
    title = (title or "").strip()
    if not 1 <= len(title) <= 80:
        raise ValueError("Give the video a title of 1 to 80 characters")
    if ratio not in RATIOS:
        raise ValueError(f"Ratio must be one of {', '.join(RATIOS)}")
    root = app_root()
    if not style:
        found = styles.list_styles(root)
        if not found:
            raise ValueError("No styles are installed")
        style = "plain" if any(s["id"] == "plain" for s in found) else found[0]["id"]
    src = styles.folder(root, style)
    tokens = styles.tokens(root, style)
    projects_root.mkdir(parents=True, exist_ok=True)
    pid = new_id(title)
    project = safe_path.inside(projects_root, pid)
    staging = projects_root / f".{pid}.creating"
    shutil.copytree(src / "starter", staging)
    try:
        sizes = (tokens.get("type") or {}).get("sizes", {}).get(ratio)
        for html_file in [staging / "index.html", *(staging / "compositions").glob("*.html")]:
            html_file.write_text(_apply_ratio(html_file.read_text(encoding="utf-8"), ratio, sizes), encoding="utf-8")
        assets = staging / "assets"
        (assets / "fonts").mkdir(parents=True, exist_ok=True)
        shutil.copy2(root / "samples" / "hello" / "assets" / "gsap.min.js", assets / "gsap.min.js")
        for font in tokens.get("fonts") or []:
            font_src = safe_path.inside(root / "fonts", str(font.get("file", "")))
            if font_src.is_file():
                shutil.copy2(font_src, assets / "fonts" / font_src.name)
        for sub in ("compositions", "audio", "jobs", "renders"):
            (staging / sub).mkdir(exist_ok=True)
        (staging / "brief.md").write_text(f"# {title}\n\n_Brief not written yet._\n", encoding="utf-8")
        (staging / "storyboard.md").write_text(f"# {title}: storyboard\n\n_No scenes planned yet._\n",
                                               encoding="utf-8")
        job_files.write_json(staging / "notes.json", {"notes": []})
        w, h = RATIOS[ratio]
        data = {
            "id": pid, "title": title, "ratio": ratio, "width": w, "height": h, "style": style,
            "status": "draft", "chat": None, "lastCheck": None, "lastRender": None,
            "createdAt": job_files.now(), "updatedAt": job_files.now(),
        }
        job_files.write_json(staging / "project.json", data)
        if not examples:
            unmount(staging, [h["id"] for h in hosts((staging / "index.html").read_text(encoding="utf-8"))])
        staging.rename(project)
    except BaseException:
        shutil.rmtree(staging, ignore_errors=True)
        raise
    return data


# ── read ────────────────────────────────────────────────────────────────────


def attrs(tag_body: str) -> dict[str, str]:
    """The attributes of one tag (the text between ``<div`` and ``>``), values unescaped.

    Quote-aware: a ``>`` or ``name="x"`` inside a quoted value is part of that value.
    The first spelling of a repeated name wins, as in a browser.
    """
    out: dict[str, str] = {}
    for m in _ATTR.finditer(tag_body):
        name = m.group(1).lower()
        value = next((g for g in m.groups()[1:] if g is not None), "")
        out.setdefault(name, _html.unescape(value))
    return out


def host_matches(index_html: str) -> list[tuple[re.Match[str], dict[str, str]]]:
    """Each scene host (an empty ``<div data-composition-src=...></div>``) with its attributes."""
    out = []
    for m in EMPTY_DIV.finditer(index_html):
        found = attrs(m.group(1))
        if "data-composition-src" in found:
            out.append((m, found))
    return out


def root_match(index_html: str) -> re.Match[str] | None:
    """The opening tag of ``<div id="root">``, or ``None``."""
    for m in DIV_OPEN.finditer(index_html):
        if attrs(m.group(1)).get("id") == "root":
            return m
    return None


def hosts(index_html: str) -> list[dict[str, Any]]:
    """The scenes mounted in ``index.html``, in file order."""
    out = []
    for _, found in host_matches(index_html):
        try:
            start = float(found.get("data-start", "0") or 0)
            dur = float(found.get("data-duration", "0") or 0)
        except ValueError:
            start, dur = 0.0, 0.0
        out.append({"id": found.get("id", ""), "src": found["data-composition-src"], "start": start, "duration": dur})
    return out


def _end(index_html: str) -> float:
    return max((h["start"] + h["duration"] for h in hosts(index_html)), default=0.0)


def duration(project: Path) -> float:
    """The root's ``data-duration``; the end of the last scene when the root has none."""
    try:
        html = (project / "index.html").read_text(encoding="utf-8")
    except OSError:
        return 0.0
    m = root_match(html)
    if m:
        raw = attrs(m.group(1)).get("data-duration")
        if raw:
            try:
                return float(raw)
            except ValueError:
                pass
    return _end(html)


def notes(project: Path) -> list[dict[str, Any]]:
    data = job_files.read_json(project / "notes.json")
    items = data.get("notes") if isinstance(data, dict) else None
    return [n for n in items if isinstance(n, dict)] if isinstance(items, list) else []


def _read_text(path: Path, limit: int = 20000) -> str:
    try:
        return path.read_text(encoding="utf-8")[:limit]
    except OSError:
        return ""


def read(projects_root: Path, project_id: str) -> dict[str, Any]:
    project = safe_path.project_dir(projects_root, project_id)
    index = _read_text(project / "index.html", 400000)
    return {
        "project": meta(project),
        "path": str(project),
        "duration": duration(project),
        "brief": _read_text(project / "brief.md"),
        "storyboard": _read_text(project / "storyboard.md"),
        "scenes": hosts(index),
        "sceneFiles": sorted(p.relative_to(project).as_posix() for p in (project / "compositions").glob("*.html")),
        "openNotes": [n for n in notes(project) if n.get("status", "open") == "open"],
        # Pictures, clips and sounds the user added in the editor's Files panel (or asset_fetch saved).
        "assets": project_files.user_assets(project),
    }


def card(project: Path) -> dict[str, Any]:
    data = meta(project)
    return {
        "id": project.name,
        "title": data.get("title", project.name),
        "ratio": data.get("ratio", ""),
        "style": data.get("style", ""),
        "duration": duration(project),
        "status": data.get("status", ""),
        "lastRender": data.get("lastRender"),
        "poster": "poster.png" if (project / "poster.png").is_file() else None,
        "chat": data.get("chat"),
        "updatedAt": data.get("updatedAt", ""),
    }


def list_all(projects_root: Path) -> list[dict[str, Any]]:
    if not projects_root.is_dir():
        return []
    cards = [card(p.parent) for p in projects_root.glob("*/project.json")
             if safe_path.PROJECT_ID.match(p.parent.name) and "styleDraft" not in meta(p.parent)]
    return sorted(cards, key=lambda c: str(c["updatedAt"]), reverse=True)


#: Deleted projects wait in ``<data>/deleted-projects/<id>-<UTC stamp>`` this many days,
#: then the next delete clears them. The folder can be moved back by hand until then.
BIN_DAYS = 30
_BIN_NAME = re.compile(r"^[a-z0-9][a-z0-9-]*-(?P<at>\d{8}T\d{6}Z)(?:-\d+)?$")


def bin_dir(projects_root: Path) -> Path:
    return projects_root.parent / "deleted-projects"


def remove(projects_root: Path, project_id: str, now: datetime | None = None) -> dict[str, Any]:
    """Move a project out of the list into the bin; refuse while one of its jobs runs.

    Raises :class:`safe_path.PathRefused` for an unknown id and ``RuntimeError`` for a busy one.
    """
    project = safe_path.project_dir(projects_root, project_id)
    busy = [j for j in job_files.list_jobs(project) if j.get("state") in ("queued", "running")]
    if busy:
        kind = str(busy[0].get("kind") or "job")
        raise RuntimeError(f"A {kind} is still running in this project. Cancel it or let it finish first.")
    when = (now or datetime.now(timezone.utc)).astimezone(timezone.utc)
    folder = bin_dir(projects_root)
    folder.mkdir(parents=True, exist_ok=True)
    target = folder / f"{project.name}-{when:%Y%m%dT%H%M%SZ}"
    n = 1
    while target.exists():
        n += 1
        target = folder / f"{project.name}-{when:%Y%m%dT%H%M%SZ}-{n}"
    os.replace(project, target)
    _empty_bin(folder, when)
    return {"deleted": project.name, "bin": target.name, "days": BIN_DAYS}


def _empty_bin(folder: Path, now: datetime) -> None:
    """Clear bin entries older than :data:`BIN_DAYS`. Names it did not make are left alone."""
    cutoff = now - timedelta(days=BIN_DAYS)
    for entry in folder.iterdir():
        m = _BIN_NAME.match(entry.name)
        if not m or entry.is_symlink() or not entry.is_dir():
            continue
        try:
            at = datetime.strptime(m.group("at"), "%Y%m%dT%H%M%SZ").replace(tzinfo=timezone.utc)
        except ValueError:
            continue
        if at < cutoff:
            shutil.rmtree(entry, ignore_errors=True)


def set_chat(projects_root: Path, project_id: str, slot_key: str, agent: str = "") -> dict[str, Any]:
    project = safe_path.project_dir(projects_root, project_id)
    if not isinstance(slot_key, str) or not re.match(r"^[\w.:-]{1,200}$", slot_key):
        raise ValueError("slotKey must be 1 to 200 letters, digits or . : - _")
    return update_meta(project, chat={"slotKey": slot_key, "agent": agent[:80], "at": job_files.now()})


def by_chat(projects_root: Path, slot_key: str) -> dict[str, Any] | None:
    """The newest project tied to chat *slot_key* (spec 07's Video tab), or None."""
    if not isinstance(slot_key, str) or not re.match(r"^[\w.:-]{1,200}$", slot_key):
        raise ValueError("slotKey must be 1 to 200 letters, digits or . : - _")
    for c in list_all(projects_root):  # newest first
        if isinstance(c.get("chat"), dict) and c["chat"].get("slotKey") == slot_key:
            return read(projects_root, c["id"])
    return None


# ── scenes ──────────────────────────────────────────────────────────────────


def _attr_json(value: Any) -> str:
    """*value* as JSON for a single-quoted attribute: ``& ' < >`` escaped."""
    return (json.dumps(value, ensure_ascii=False).replace("&", "&amp;").replace("'", "&#39;")
            .replace("<", "&lt;").replace(">", "&gt;"))


def set_duration(index_html: str, end: float) -> str:
    """Write *end* as the root's ``data-duration`` (adding it if missing) and ``const DUR = n;``."""
    root = root_match(index_html)
    if root is not None:
        body = root.group(1)
        new_body, n = _sub_attr(body, "data-duration", f'"{end:g}"')
        if n == 0:
            new_body = f'{body.rstrip()} data-duration="{end:g}"'
        index_html = index_html[: root.start(1)] + new_body + index_html[root.end(1):]
    return re.sub(r"const DUR = [0-9.]+;", f"const DUR = {end:g};", index_html, count=1)


def _sub_attr(body: str, name: str, quoted: str) -> tuple[str, int]:
    """Replace the value of attribute *name* in a tag body, quote-aware."""
    for m in _ATTR.finditer(body):
        if m.group(1).lower() == name and m.group(0) != m.group(1):
            return body[: m.start()] + f"{m.group(1)}={quoted}" + body[m.end():], 1
    return body, 0


def mount(project: Path, scene: str, start: float, length: float, params: dict[str, Any]) -> None:
    """Add (or replace) the host of ``compositions/<scene>.html`` in ``index.html``.

    Also stretches the root ``data-duration`` (adding one if missing, and a
    ``const DUR = n;`` in the main script) to cover the new scene. Runs under
    :func:`lock`. shortcut: quote-aware regex over the starter's own markup; move
    to an HTML parser if hand-written index files break it.
    """
    index = project / "index.html"
    with lock(project):
        html = index.read_text(encoding="utf-8")
        w, h = RATIOS.get(str(meta(project).get("ratio", "16:9")), RATIOS["16:9"])
        host = (
            f'<div id="{scene}" data-composition-id="{scene}" data-composition-src="compositions/{scene}.html"\n'
            f"        data-variable-values='{_attr_json(params)}'\n"
            f'        data-start="{start:g}" data-duration="{length:g}" data-track-index="1"'
            f' data-width="{w}" data-height="{h}"></div>'
        )
        found = host_matches(html)
        existing = [m for m, a in found if a.get("id") == scene]
        if existing:
            m = existing[0]
            html = html[: m.start()] + host + html[m.end():]
        else:
            root = root_match(html)
            if found:
                at = found[-1][0].end()
            elif root is not None:
                at = root.end()
            else:
                raise ValueError("index.html has no <div id=\"root\">; fix it with file_edit first")
            html = html[:at] + "\n      " + host + html[at:]
        html = set_duration(html, _end(html))
        index.write_text(html, encoding="utf-8")


def unmount(project: Path, scenes: list[str]) -> dict[str, Any]:
    """Take scenes out of ``index.html`` and delete their ``compositions/`` files.

    The root ``data-duration`` and ``const DUR`` become the end of the last scene
    left; the other scenes keep their start times. A composition file still used by
    another host is kept. Runs under :func:`lock`. Returns
    ``{removed, notMounted, deletedFiles, scenes, totalDuration}``.
    """
    wanted = [str(s) for s in scenes]
    index = project / "index.html"
    with lock(project):
        html = index.read_text(encoding="utf-8")
        found = host_matches(html)
        gone = [(m, a) for m, a in found if a.get("id") in wanted]
        for m, _ in sorted(gone, key=lambda x: x[0].start(), reverse=True):
            start = m.start()
            while start > 0 and html[start - 1] in " \t":
                start -= 1
            if start > 0 and html[start - 1] == "\n":
                start -= 1
            html = html[:start] + html[m.end():]
        still_used = {h["src"] for h in hosts(html)}
        deleted = []
        for _, a in gone:
            src = a.get("data-composition-src", "")
            if not src.startswith("compositions/") or src in still_used:
                continue
            try:
                path = safe_path.inside(project, src)
            except safe_path.PathRefused:
                continue
            if path.is_file():
                path.unlink()
                deleted.append(src)
        end = _end(html)
        html = set_duration(html, end)
        index.write_text(html, encoding="utf-8")
    removed = [a.get("id", "") for _, a in gone]
    return {"removed": removed, "notMounted": [s for s in wanted if s not in removed],
            "deletedFiles": sorted(set(deleted)), "scenes": hosts(html), "totalDuration": end}
