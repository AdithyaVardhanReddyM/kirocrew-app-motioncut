"""Read the styles in ``styles/<id>/`` (format: ``styles/README.md``, spec 05).

Spec 02 needs list and read only; spec 05 part B adds apply. Pure: imports nothing
from the gateway, so the tool server can use it.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

STYLE_ID = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")

#: Saved user styles (spec 06): ``<app data>/styles``. Set by whoever knows the data
#: folder (``backend/styles_user.py`` in the gateway, ``mcp/server.py`` in the tool server).
USER_DIR: list[Path] = []


def styles_dir(app_root: Path) -> Path:
    return app_root / "styles"


def _roots(app_root: Path) -> list[Path]:
    return [styles_dir(app_root), *USER_DIR]


def folder(app_root: Path, style_id: str) -> Path:
    """The folder of an existing style (built-in first, then saved); ``ValueError`` otherwise."""
    if not isinstance(style_id, str) or not STYLE_ID.match(style_id):
        raise ValueError(f"{style_id!r} is not a style id")
    for root in _roots(app_root):
        path = root / style_id
        if (path / "tokens.json").is_file() and (path / "starter" / "index.html").is_file():
            return path
    raise ValueError(f"No style {style_id!r}; call style_list to see the styles")


def tokens(app_root: Path, style_id: str) -> dict[str, Any]:
    data = json.loads((folder(app_root, style_id) / "tokens.json").read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError(f"Style {style_id!r} has a broken tokens.json")
    return data


def list_styles(app_root: Path) -> list[dict[str, Any]]:
    out = []
    seen: set[str] = set()
    for path in [p for root in _roots(app_root) for p in sorted(root.glob("*/tokens.json"))]:
        if path.parent.name in seen or not (path.parent / "starter" / "index.html").is_file():
            continue
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except ValueError:
            continue
        if isinstance(data, dict):
            seen.add(path.parent.name)
            out.append({
                "id": path.parent.name,
                "name": data.get("name", path.parent.name),
                "summary": data.get("summary", ""),
                "source": data.get("source", ""),
            })
    return out


def read(app_root: Path, style_id: str) -> dict[str, Any]:
    path = folder(app_root, style_id)
    md = path / "style.md"
    book = path / "playbook.md"
    return {
        "id": style_id,
        "styleMd": md.read_text(encoding="utf-8") if md.is_file() else "",
        # How to tell a story in this style (story shape, signature moves, pace); optional.
        "playbook": book.read_text(encoding="utf-8") if book.is_file() else "",
        "tokens": tokens(app_root, style_id),
        "starterScenes": sorted(p.stem for p in (path / "starter" / "compositions").glob("*.html")),
    }
