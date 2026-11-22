"""Project folders on disk: create from a style's starter, read, list, mount scenes.

Layout (``docs/PLAN.md``, "Projects on disk")::

    <projects>/<id>/project.json brief.md storyboard.md index.html notes.json
                    compositions/ assets/ audio/ jobs/ renders/

Pure: imports nothing from the gateway. The tool server and the routes both call it
with the projects folder they were given.
"""

from __future__ import annotations

import json
import re
import shutil
import uuid
from pathlib import Path
from typing import Any

from . import job_files, safe_path, styles

#: Frame size per ratio. The starters are authored at 16:9.
RATIOS: dict[str, tuple[int, int]] = {
    "16:9": (1920, 1080),
    "9:16": (1080, 1920),
    "1:1": (1080, 1080),
    "4:5": (1080, 1350),
}
SCENE_ID = re.compile(r"^[a-z][a-z0-9-]{0,39}$")

_VARS = re.compile(r"(data-composition-variables=')(\[.*?\])(')", re.S)
_ROOT_OPEN = re.compile(r'<div\b[^>]*\bid="root"[^>]*>', re.S)
_HOST = re.compile(r'<div\b[^>]*\bdata-composition-src="([^"]*)"[^>]*>\s*</div>', re.S)
_ATTR = re.compile(r'\b([a-z-]+)="([^"]*)"')


def app_root() -> Path:
    return Path(__file__).resolve().parent.parent


def new_id(title: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")[:40].strip("-") or "video"
    if not slug[0].isalnum():
        slug = "video-" + slug
    return f"{slug}-{uuid.uuid4().hex[:4]}"


def _meta_path(project: Path) -> Path:
    return project / "project.json"


def meta(project: Path) -> dict[str, Any]:
    data = job_files.read_json(_meta_path(project))
    return data if isinstance(data, dict) else {}


def update_meta(project: Path, **changes: Any) -> dict[str, Any]:
    data = {**meta(project), **changes, "updatedAt": job_files.now()}
    job_files.write_json(_meta_path(project), data)
    return data


def touch_changed(project: Path) -> int:
    """Bump ``.changed``: the editor polls it and reloads the preview."""
    path = project / ".changed"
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


def create(projects_root: Path, title: str, ratio: str = "16:9", style: str = "") -> dict[str, Any]:
    """Make a new project folder from *style*'s starter; returns its ``project.json``."""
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
        staging.rename(project)
    except BaseException:
        shutil.rmtree(staging, ignore_errors=True)
        raise
    return data


# ── read ────────────────────────────────────────────────────────────────────


def hosts(index_html: str) -> list[dict[str, Any]]:
    """The scenes mounted in ``index.html``, in file order."""
    out = []
    for m in _HOST.finditer(index_html):
        attrs = dict(_ATTR.findall(m.group(0)))
        try:
            start = float(attrs.get("data-start", "0"))
            dur = float(attrs.get("data-duration", "0"))
        except ValueError:
            start, dur = 0.0, 0.0
        out.append({"id": attrs.get("id", ""), "src": m.group(1), "start": start, "duration": dur})
    return out


def duration(project: Path) -> float:
    try:
        html = (project / "index.html").read_text(encoding="utf-8")
    except OSError:
        return 0.0
    m = _ROOT_OPEN.search(html)
    if m:
        attrs = dict(_ATTR.findall(m.group(0)))
        try:
            return float(attrs.get("data-duration", "0"))
        except ValueError:
            pass
    return max((h["start"] + h["duration"] for h in hosts(html)), default=0.0)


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
    return json.dumps(value, ensure_ascii=False).replace("&", "&amp;").replace("'", "&#39;")


def mount(project: Path, scene: str, start: float, length: float, params: dict[str, Any]) -> None:
    """Add (or replace) the host of ``compositions/<scene>.html`` in ``index.html``.

    Also stretches the root ``data-duration`` (and a ``const DUR = n;`` in the main
    script) to cover the new scene. shortcut: regex over the starter's own markup;
    move to an HTML parser if hand-written index files break it.
    """
    index = project / "index.html"
    html = index.read_text(encoding="utf-8")
    w, h = RATIOS.get(str(meta(project).get("ratio", "16:9")), RATIOS["16:9"])
    host = (
        f'<div id="{scene}" data-composition-id="{scene}" data-composition-src="compositions/{scene}.html"\n'
        f"        data-variable-values='{_attr_json(params)}'\n"
        f'        data-start="{start:g}" data-duration="{length:g}" data-track-index="1"'
        f' data-width="{w}" data-height="{h}"></div>'
    )
    existing = [m for m in _HOST.finditer(html) if dict(_ATTR.findall(m.group(0))).get("id") == scene]
    if existing:
        m = existing[0]
        html = html[: m.start()] + host + html[m.end():]
    else:
        last = None
        for last in _HOST.finditer(html):
            pass
        root = _ROOT_OPEN.search(html)
        if last is not None:
            at = last.end()
        elif root is not None:
            at = root.end()
        else:
            raise ValueError("index.html has no <div id=\"root\">; fix it with file_edit first")
        html = html[:at] + "\n      " + host + html[at:]
    end = max((x["start"] + x["duration"] for x in hosts(html)), default=0.0)
    root = _ROOT_OPEN.search(html)
    if root is not None:
        tag = re.sub(r'data-duration="[^"]*"', f'data-duration="{end:g}"', root.group(0), count=1)
        html = html[: root.start()] + tag + html[root.end():]
    html = re.sub(r"const DUR = [0-9.]+;", f"const DUR = {end:g};", html, count=1)
    index.write_text(html, encoding="utf-8")
