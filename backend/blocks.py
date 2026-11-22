"""The block library in ``blocks/<name>/`` (format: ``blocks/README.md``, spec 05).

``add`` copies one block into a project as an editable scene and mounts it in
``index.html``, so a scene is one tool call. Pure: no gateway imports.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from . import projects

BLOCK_NAME = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


def blocks_dir(app_root: Path) -> Path:
    return app_root / "blocks"


def _meta(app_root: Path, name: str) -> dict[str, Any]:
    if not isinstance(name, str) or not BLOCK_NAME.match(name):
        raise ValueError(f"{name!r} is not a block name")
    path = blocks_dir(app_root) / name / "block.json"
    if not path.is_file():
        raise ValueError(f"No block {name!r}; call block_list to see the blocks")
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError(f"Block {name!r} has a broken block.json")
    return data


def list_blocks(app_root: Path) -> list[dict[str, Any]]:
    out = []
    for path in sorted(blocks_dir(app_root).glob("*/block.json")):
        try:
            data = _meta(app_root, path.parent.name)
        except ValueError:
            continue
        out.append({
            "name": data.get("name", path.parent.name),
            "use": data.get("use", ""),
            "duration": data.get("duration"),
            "params": [{k: p.get(k) for k in ("id", "type", "default") if k in p} for p in data.get("params", [])],
        })
    return out


def add(
    app_root: Path,
    project: Path,
    block: str,
    scene: str,
    start: float,
    length: float | None = None,
    params: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Copy *block* to ``compositions/<scene>.html`` and mount it at *start* seconds."""
    data = _meta(app_root, block)
    if not isinstance(scene, str) or not projects.SCENE_ID.match(scene):
        raise ValueError("Scene id: lower-case letters, digits and -, starting with a letter")
    if scene in {"root", "main"}:
        raise ValueError(f"{scene!r} is reserved; pick another scene id")
    target = project / "compositions" / f"{scene}.html"
    if target.exists():
        raise ValueError(f"compositions/{scene}.html exists; pick a new scene id or edit that file")
    if not isinstance(start, (int, float)) or start < 0:
        raise ValueError("start must be seconds from 0")
    length = float(length or data.get("duration") or 4)
    if not 0.5 <= length <= 600:
        raise ValueError("duration must be 0.5 to 600 seconds")
    known = {p.get("id") for p in data.get("params", [])}
    values = {k: v for k, v in (params or {}).items() if k in known}
    unknown = sorted(set(params or {}) - known)
    html = (blocks_dir(app_root) / block / "block.html").read_text(encoding="utf-8")
    html = html.replace(str(data["prefix"]), scene)
    html = re.sub(
        rf'(id="{re.escape(scene)}-stage"[^>]*?data-duration=")[^"]*(")', rf"\g<1>{length:g}\g<2>", html, count=1
    )
    ratio = str(projects.meta(project).get("ratio", "16:9"))
    html = projects._apply_ratio(html, ratio if ratio in projects.RATIOS else "16:9", None)
    target.parent.mkdir(exist_ok=True)
    target.write_text(html, encoding="utf-8")
    projects.mount(project, scene, float(start), length, values)
    return {"scene": scene, "file": f"compositions/{scene}.html", "start": start, "duration": length,
            "params": values, "ignoredParams": unknown, "totalDuration": projects.duration(project)}
