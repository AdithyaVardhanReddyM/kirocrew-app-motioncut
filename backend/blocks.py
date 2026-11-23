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
#: A web link in a param value: pictures and fonts must be files in assets/ (``asset_fetch``).
WEB_VALUE = re.compile(r"\bhttps?://|(?:^|\|)\s*//", re.I)
_CHOICE = re.compile(r"^[a-z0-9][a-z0-9-]*$")
#: What block_list tells about each param.
PARAM_FIELDS = ("id", "type", "label", "default", "maxLength", "min", "max", "step")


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


def choices(label: str) -> list[str]:
    """The fixed words a label offers ("Field: bg, surface or text (dark)" -> bg, surface, text)."""
    text = re.sub(r"\([^)]*\)", "", str(label or "")).rsplit(": ", 1)[-1].strip().rstrip(".")
    items = [x.strip() for x in re.split(r",\s*|\s+or\s+", text) if x.strip()]
    return items if len(items) >= 2 and all(_CHOICE.match(x) for x in items) else []


def describe(param: dict[str, Any]) -> dict[str, Any]:
    """One param as block_list shows it: what it means, its default and its limits."""
    out = {k: param[k] for k in PARAM_FIELDS if k in param}
    found = choices(str(param.get("label", "")))
    if found:
        out["choices"] = found
    if "assets/" in str(param.get("label", "")):
        out["asset"] = True  # an image path in assets/, saved there by asset_fetch
    return out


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
            "params": [describe(p) for p in data.get("params", []) if isinstance(p, dict)],
        })
    return out


def check_params(data: dict[str, Any], params: dict[str, Any]) -> tuple[dict[str, Any], list[str], list[str]]:
    """``(values, unknown ids, notes)`` for *params* against the block's own params.

    Refuses a web link in any value and a string over the param's ``maxLength``; a
    number outside ``min``..``max`` is clamped and noted.
    """
    spec = {p.get("id"): p for p in data.get("params", []) if isinstance(p, dict)}
    values: dict[str, Any] = {}
    notes: list[str] = []
    for key, value in (params or {}).items():
        if key not in spec:
            continue
        p = spec[key]
        if p.get("type") == "number" and not isinstance(value, bool):
            try:
                num = float(value)
            except (TypeError, ValueError):
                raise ValueError(f"{key} must be a number") from None
            low, high = p.get("min"), p.get("max")
            clamped = min(max(num, low if low is not None else num), high if high is not None else num)
            if clamped != num:
                notes.append(f"{key} {num:g} is outside {low}..{high}; used {clamped:g}")
            values[key] = int(clamped) if clamped == int(clamped) and isinstance(p.get("default"), int) else clamped
            continue
        if isinstance(value, str):
            if WEB_VALUE.search(value):
                raise ValueError(
                    f"{key} has a web link. Pictures and fonts must be files in assets/: save them with "
                    "asset_fetch and pass the path it gives (assets/name.png). Write a link the video shows "
                    "as plain text without http(s):// (example.com/page).")
            limit = p.get("maxLength")
            if isinstance(limit, int) and len(value) > limit:
                raise ValueError(f"{key} is {len(value)} characters; this block takes at most {limit}. "
                                 "Shorten it (or split it over two scenes).")
        values[key] = value
    unknown = sorted(set(params or {}) - set(spec))
    return values, unknown, notes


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
    replaced = target.exists()
    if replaced and _mounted(project, scene):
        raise ValueError(f"Scene {scene!r} is already in the video. Pick a new scene id, edit "
                         f"compositions/{scene}.html, or scene_remove it first.")
    if not isinstance(start, (int, float)) or start < 0:
        raise ValueError("start must be seconds from 0")
    length = float(length or data.get("duration") or 4)
    if not 0.5 <= length <= 600:
        raise ValueError("duration must be 0.5 to 600 seconds")
    values, unknown, notes = check_params(data, params or {})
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
    out = {"scene": scene, "file": f"compositions/{scene}.html", "start": start, "duration": length,
           "params": values, "ignoredParams": unknown, "totalDuration": projects.duration(project)}
    if replaced:
        out["replaced"] = f"compositions/{scene}.html (it was not mounted)"
    if notes:
        out["notes"] = notes
    return out


def _mounted(project: Path, scene: str) -> bool:
    try:
        html = (project / "index.html").read_text(encoding="utf-8")
    except OSError:
        return False
    return any(h.get("id") == scene or h.get("src") == f"compositions/{scene}.html" for h in projects.hosts(html))
