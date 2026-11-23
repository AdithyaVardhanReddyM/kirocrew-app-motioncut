"""Resolve every path a tool or route takes, and refuse one that leaves its folder.

Shared by the tool server (``mcp/server.py``) and the backend routes. Imports
nothing from the gateway. A path is always given relative to a project (or the
projects folder); absolute paths, drive letters, UNC paths, ``..`` and symlinks
that point outside are refused before anything is read or written.
"""

from __future__ import annotations

import re
from pathlib import Path, PurePosixPath

#: A project id: lower-case words joined by ``-``, as :func:`projects.new_id` makes.
PROJECT_ID = re.compile(r"^[a-z0-9][a-z0-9-]{0,63}$")

#: Top-level names in a project that only the app writes (jobs, renders, state).
#: ``notes.json`` too: agents close notes with the ``note_done`` tool. Every name
#: starting with ``.`` (``.undo/``, ``.changed``, ``.lock``, ``.hyperframes/``) is the
#: app's as well, at any depth.
APP_OWNED = frozenset({"project.json", "jobs", "renders", "snapshots", ".changed", "poster.png", "notes.json"})
_OWNED_KEYS = frozenset(n.casefold() for n in APP_OWNED)


def _key(name: str) -> str:
    """A name as the file system compares it: case-folded (macOS, Windows) and, as
    Windows does, without trailing dots or spaces."""
    return name.rstrip(". ").casefold()


class PathRefused(ValueError):
    """The path leaves its folder or is not allowed; ``str()`` says why in one line."""


def _parts(rel: str) -> tuple[str, ...]:
    if not isinstance(rel, str) or not rel.strip():
        raise PathRefused("Give a path inside the project, like compositions/intro.html")
    if "\x00" in rel:
        raise PathRefused("The path has a NUL character")
    text = rel.strip().replace("\\", "/")
    if text.startswith("/") or re.match(r"^[A-Za-z]:", text):
        raise PathRefused(f"{rel!r} is absolute; give a path inside the project")
    parts = tuple(p for p in PurePosixPath(text).parts if p not in ("", "."))
    if not parts:
        raise PathRefused("Give a path inside the project, like compositions/intro.html")
    if ".." in parts:
        raise PathRefused(f"{rel!r} climbs out of the project")
    return parts


def inside(root: Path, rel: str) -> Path:
    """``root / rel`` with links followed, or :class:`PathRefused` if it leaves *root*."""
    base = root.resolve()
    target = base.joinpath(*_parts(rel)).resolve()
    if target != base and not target.is_relative_to(base):
        raise PathRefused(f"{rel!r} points outside the project")
    return target


def writable(root: Path, rel: str) -> Path:
    """Like :func:`inside`, but also refuses the files only the app writes."""
    target = inside(root, rel)
    parts = target.relative_to(root.resolve()).parts
    if not parts or _key(parts[0]) in _OWNED_KEYS or any(p.startswith(".") for p in (*parts, *_parts(rel))):
        raise PathRefused(f"{rel!r} is written by Motioncut itself, not by agents")
    return target


def project_dir(projects_root: Path, project_id: str) -> Path:
    """The folder of an existing project, or :class:`PathRefused`."""
    if not isinstance(project_id, str) or not PROJECT_ID.match(project_id):
        raise PathRefused(f"{project_id!r} is not a project id")
    folder = inside(projects_root, project_id)
    if not (folder / "project.json").is_file():
        raise PathRefused(f"No project {project_id!r}")
    return folder
