"""The editor's Files panel: what is in a project, and files the user adds to ``assets/``.

The page lists the folders a person cares about (``assets/`` and what the agent
made: ``audio/``, ``compositions/``, ``renders/``). Uploads land in ``assets/``
(or a folder inside it), the folder the agent already reads pictures, fonts and
clips from, and :func:`user_assets` is how ``project_read`` tells the agent about
them. Nothing here touches the video's HTML, so no undo and no ``.changed`` bump.
"""

from __future__ import annotations

import re
import uuid
from pathlib import Path, PurePosixPath
from typing import Any

from . import safe_path

#: Top-level folders the panel shows, in this order.
SHOWN = ("assets", "audio", "compositions", "renders")
#: Files a person may add, by kind. Everything the composition can load from ``assets/``.
KINDS: dict[str, str] = {
    **{e: "image" for e in (".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".svg")},
    **{e: "video" for e in (".mp4", ".mov", ".webm", ".m4v")},
    **{e: "audio" for e in (".mp3", ".wav", ".m4a", ".aac", ".ogg", ".flac")},
    **{e: "font" for e in (".woff2", ".woff", ".ttf", ".otf")},
}
#: Shown, not added by hand: the agent's own files.
OTHER_KINDS: dict[str, str] = {".html": "scene", ".js": "script", ".json": "data", ".css": "style",
                               ".md": "text", ".txt": "text", ".csv": "data", ".srt": "captions",
                               ".vtt": "captions"}
#: Files the style ships into every project; listed, but not offered to the agent as "yours".
STOCK = frozenset({"gsap.min.js"})
MAX_UPLOAD = 1024**3
MAX_FILES = 2000
MAX_DEPTH = 4
_SAFE = re.compile(r"[^A-Za-z0-9._-]+")


def kind_of(name: str) -> str:
    ext = PurePosixPath(name).suffix.lower()
    return KINDS.get(ext) or OTHER_KINDS.get(ext) or "file"


def _entry(project: Path, path: Path) -> dict[str, Any]:
    st = path.stat()
    return {"path": path.relative_to(project).as_posix(), "name": path.name, "kind": kind_of(path.name),
            "size": st.st_size, "modified": int(st.st_mtime)}


def _walk(project: Path, folder: Path, depth: int, out: list[dict[str, Any]]) -> None:
    if depth > MAX_DEPTH or len(out) >= MAX_FILES:
        return
    try:
        children = sorted(folder.iterdir(), key=lambda p: (p.is_file(), p.name.casefold()))
    except OSError:
        return
    for child in children:
        if child.name.startswith(".") or child.is_symlink() or child.name.endswith(".part"):
            continue
        if child.is_dir():
            _walk(project, child, depth + 1, out)
        elif child.is_file() and not child.name.endswith(".report.json"):
            out.append(_entry(project, child))
            if len(out) >= MAX_FILES:
                return


def listing(project: Path) -> dict[str, Any]:
    """``{folders: [...], files: [{path, name, kind, size, modified}]}`` for the shown folders.

    ``folders`` lists every folder (also empty ones) so a fresh ``assets/`` still shows.
    """
    files: list[dict[str, Any]] = []
    folders: list[str] = []
    for top in SHOWN:
        root = project / top
        if not root.is_dir() or root.is_symlink():
            continue
        folders.append(top)
        for sub in sorted(root.rglob("*")):
            rel = sub.relative_to(project)
            if (sub.is_dir() and not sub.is_symlink() and len(rel.parts) <= MAX_DEPTH
                    and not any(p.startswith(".") for p in rel.parts)):
                folders.append(rel.as_posix())
        _walk(project, root, 1, files)
    return {"folders": folders, "files": files, "upload": {"maxBytes": MAX_UPLOAD, "types": sorted(KINDS)}}


def user_assets(project: Path) -> list[dict[str, Any]]:
    """Files in ``assets/`` the agent may use, for ``project_read`` (fonts and the stock script left out)."""
    out: list[dict[str, Any]] = []
    root = project / "assets"
    if not root.is_dir():
        return out
    _walk(project, root, 1, out)
    return [{"path": f["path"], "kind": f["kind"], "size": f["size"]} for f in out
            if f["name"] not in STOCK and f["kind"] in ("image", "video", "audio")][:200]


def folder_for(project: Path, folder: str) -> Path:
    """The ``assets/`` folder an upload goes to: ``assets`` or a folder inside it (made if new)."""
    rel = (folder or "assets").strip().strip("/") or "assets"
    parts = PurePosixPath(rel).parts
    if parts[0] != "assets":
        raise ValueError("Files are added to assets/ or a folder inside it")
    if len(parts) > MAX_DEPTH or any(p.startswith(".") or _SAFE.sub("", p) != p for p in parts):
        raise ValueError("Folder names use letters, digits, dots, dashes and underscores")
    target = safe_path.inside(project, rel)
    target.mkdir(parents=True, exist_ok=True)
    return target


def safe_name(filename: str) -> str:
    """A plain file name for an upload, or :class:`ValueError` for a type the video cannot use."""
    raw = PurePosixPath(str(filename or "").replace("\\", "/")).name
    stem, ext = PurePosixPath(raw).stem, PurePosixPath(raw).suffix.lower()
    if ext not in KINDS:
        raise ValueError("Add a picture, video clip, sound or font (" + ", ".join(sorted(KINDS)) + ")")
    stem = _SAFE.sub("-", stem).strip("-.")[:80] or "file"
    return f"{stem}{ext}"


def free_path(folder: Path, name: str) -> Path:
    """*name* in *folder*, or ``name-2``, ``name-3``... when taken."""
    target = folder / name
    stem, ext = target.stem, target.suffix
    n = 2
    while target.exists():
        target = folder / f"{stem}-{n}{ext}"
        n += 1
    return target


def part_file(folder: Path) -> Path:
    return folder / f".{uuid.uuid4().hex[:10]}.part"


def finish(project: Path, part: Path, folder: Path, name: str) -> dict[str, Any]:
    target = free_path(folder, name)
    part.replace(target)
    return _entry(project, target)


def used_by(project: Path, rel: str) -> str | None:
    """The first video file (index.html or a scene) that names *rel*, if any."""
    name = PurePosixPath(rel).name
    for page in [project / "index.html", *sorted((project / "compositions").glob("*.html"))]:
        try:
            if name in page.read_text(encoding="utf-8", errors="replace"):
                return page.relative_to(project).as_posix()
        except OSError:
            continue
    return None


def remove(project: Path, rel: str) -> str:
    """Delete one file in ``assets/`` that the video does not use (never the stock script)."""
    parts = PurePosixPath(str(rel or "")).parts
    if len(parts) < 2 or parts[0] != "assets":
        raise ValueError("Only files in assets/ can be removed here")
    target = safe_path.inside(project, rel)
    if not target.is_file():
        raise ValueError("That file is not there")
    if target.name in STOCK:
        raise ValueError("The video needs that file")
    if (page := used_by(project, target.relative_to(project).as_posix())) is not None:
        raise ValueError(f"{page} uses that file; ask the agent to take it out first")
    target.unlink()
    return target.relative_to(project).as_posix()
