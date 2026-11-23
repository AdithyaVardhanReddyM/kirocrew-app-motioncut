"""Style drafts and saved user styles (spec 06). Pure: no gateway imports, so the
tool server and the routes share it, each passing the app data folder.

A draft is a project (``<data>/projects/<id>/``) whose ``project.json`` has
``styleDraft``; Home hides it. Its draft style lives in ``<project>/style/``
(``tokens.json``, ``style.md``). A dropped video lives in ``<data>/references/<id>/``
next to its ``analysis.json`` and stills. Saving writes ``<data>/styles/<new id>/`` in
the spec 05 format plus ``source.json``; it never copies footage or audio.
"""

from __future__ import annotations

import json
import re
import shutil
import uuid
from pathlib import Path
from typing import Any

from . import job_files, projects, safe_path, styles

APP_ROOT = Path(__file__).resolve().parent.parent
VIDEO_EXTS = (".mp4", ".mov", ".m4v", ".webm", ".mkv")
MAX_VIDEO = 2 * 1024**3
MAX_STILLS = 6
MONO_FALLBACK = 'ui-monospace, "Courier New", monospace'
_VARS = re.compile(r"(data-composition-variables=')(\[.*?\])(')", re.S)
_FONT_BLOCK = re.compile(r'\n?<style id="mc-draft-fonts">.*?</style>', re.S)
_URL = re.compile(r"^[a-z][a-z0-9+.-]*://", re.I)


def projects_dir(data: Path) -> Path:
    return data / "projects"


def refs_dir(data: Path, draft_id: str) -> Path:
    return safe_path.inside(data / "references", draft_id)


def user_dir(data: Path) -> Path:
    return data / "styles"


def use_data(data: Path) -> None:
    """Let :mod:`styles` find saved styles too (style_list, project_create)."""
    styles.USER_DIR[:] = [user_dir(data)]


# ── tokens: schema check and the variable map (styles/README.md) ────────────

_SCHEMA: dict[str, Any] = json.loads((APP_ROOT / "styles" / "schema.json").read_text(encoding="utf-8"))
_TYPES: dict[str, Any] = {
    "object": dict, "array": list, "string": str, "boolean": bool, "integer": int, "number": (int, float),
}


def validate(value: Any, schema: dict[str, Any] | None = None, path: str = "$") -> list[str]:
    """Problems with *value* against ``styles/schema.json`` (the subset it uses).

    shortcut: same hand-rolled subset as tests/test_styles.py; use jsonschema if the
    schema grows oneOf/if/then.
    """
    schema = _SCHEMA if schema is None else schema
    if "$ref" in schema:
        schema = _SCHEMA["$defs"][schema["$ref"].rsplit("/", 1)[-1]]
    t = schema.get("type")
    if t and (not isinstance(value, _TYPES[t]) or (t in ("integer", "number") and isinstance(value, bool))):
        return [f"{path}: expected {t}"]
    errs: list[str] = []
    if "enum" in schema and value not in schema["enum"]:
        errs.append(f"{path}: {value!r} is not one of {schema['enum']}")
    if isinstance(value, str):
        if "pattern" in schema and not re.search(schema["pattern"], value):
            errs.append(f"{path}: {value!r} has the wrong shape")
        if not schema.get("minLength", 0) <= len(value) <= schema.get("maxLength", 10**9):
            errs.append(f"{path}: wrong length")
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        if not schema.get("minimum", -(10**12)) <= value <= schema.get("maximum", 10**12):
            errs.append(f"{path}: {value} is out of range")
    if isinstance(value, list):
        if not schema.get("minItems", 0) <= len(value) <= schema.get("maxItems", 10**9):
            errs.append(f"{path}: wrong number of items")
        for i, item in enumerate(value):
            errs += validate(item, schema.get("items", {}), f"{path}[{i}]")
    if isinstance(value, dict):
        props = schema.get("properties", {})
        errs += [f"{path}: missing {k}" for k in schema.get("required", []) if k not in value]
        if schema.get("additionalProperties") is False:
            errs += [f"{path}: unknown {k}" for k in value if k not in props]
        for k, v in value.items():
            if k in props:
                errs += validate(v, props[k], f"{path}.{k}")
    return errs


def bundled_fonts() -> list[dict[str, str]]:
    """Fonts the app ships (every ``fonts`` entry of the built-in styles): the font picker."""
    found: dict[str, dict[str, str]] = {}
    for path in sorted((APP_ROOT / "styles").glob("*/tokens.json")):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except ValueError:
            continue
        for f in data.get("fonts") or []:
            if isinstance(f, dict) and (APP_ROOT / "fonts" / str(f.get("file", ""))).is_file():
                found.setdefault(str(f["file"]), {k: str(f[k]) for k in ("family", "file", "weights")})
    return sorted(found.values(), key=lambda f: f["family"])


def check_tokens(tokens: dict[str, Any]) -> list[str]:
    """Schema problems plus the bundled-fonts-only rule."""
    errs = validate(tokens)
    if errs:
        return errs
    files = {f["file"]: f["family"] for f in bundled_fonts()}
    for f in tokens["fonts"]:
        if files.get(f["file"]) != f["family"]:
            errs.append(f"$.fonts: {f['family']} ({f['file']}) is not a bundled font")
    families = {f["family"] for f in tokens["fonts"]}
    for role in ("display", "body", "mono", "hand"):
        if role in tokens["type"] and tokens["type"][role]["family"] not in families:
            errs.append(f"$.type.{role}.family: add {tokens['type'][role]['family']!r} to fonts")
    return errs


def flatten(tokens: dict[str, Any], ratio: str = "16:9") -> dict[str, Any]:
    """``tokens.json`` as ``{mc-* id: value}`` (the map in styles/README.md)."""
    p, t, m, sh = tokens["palette"], tokens["type"], tokens["motion"], tokens["shape"]
    out: dict[str, Any] = {f"mc-{k.replace('_', '-')}": v for k, v in p.items() if k != "series"}
    out.update({f"mc-series-{i + 1}": c for i, c in enumerate(p["series"][:6])})
    for role in ("display", "body"):
        out[f"mc-font-{role}"] = f'"{t[role]["family"]}", {t[role]["fallback"]}'
        out[f"mc-weight-{role}"] = t[role]["weight"]
    # Optional faces: a typewriter and a hand. Without them, a system monospace and the display face.
    mono, hand = t.get("mono"), t.get("hand")
    out["mc-font-mono"] = f'"{mono["family"]}", {mono["fallback"]}' if mono else MONO_FALLBACK
    out["mc-weight-mono"] = mono["weight"] if mono else 700
    out["mc-font-hand"] = f'"{hand["family"]}", {hand["fallback"]}' if hand else out["mc-font-display"]
    out["mc-weight-hand"] = hand["weight"] if hand else t["display"]["weight"]
    out["mc-case"], out["mc-tracking"] = t["display"]["case"], t["display"]["tracking"]
    sizes = t["sizes"].get(ratio) or t["sizes"]["16:9"]
    out.update({f"mc-size-{k}": v for k, v in sizes.items() if k != "margin"})
    out["mc-margin"] = sizes["margin"]
    out["mc-text-max"] = tokens["layout"]["text_max"]
    out.update({"mc-radius": sh["radius"], "mc-stroke": sh["stroke"], "mc-shadow": sh["shadow"]})
    for k in ("enter", "exit", "ease_in", "ease_out", "energy", "stagger", "shot_len", "hold"):
        out[f"mc-{k.replace('_', '-')}"] = m[k]
    c = tokens["captions"]
    out.update({"mc-captions": c["on"], "mc-caption-position": c["position"], "mc-caption-style": c["style"]})
    out["mc-wpm"] = tokens["sound"]["wpm"]
    return out


def apply_tokens(html: str, tokens: dict[str, Any], ratio: str = "16:9") -> str:
    """Set every declared ``mc-*`` default in an ``index.html`` and its draft font faces."""
    values = flatten(tokens, ratio)

    def fix(match: re.Match[str]) -> str:
        variables = json.loads(match.group(2))
        for var in variables:
            if var.get("id") in values:
                var["default"] = values[var["id"]]
        body = ",\n  ".join(json.dumps(v, ensure_ascii=False) for v in variables)
        return f"{match.group(1)}[\n  {body}\n]{match.group(3)}"

    html = _VARS.sub(fix, html, count=1)
    faces = "".join(
        f'@font-face {{ font-family: "{f["family"]}"; src: url("assets/fonts/{Path(f["file"]).name}"); '
        f'font-weight: {f["weights"]}; }}\n'
        for f in tokens["fonts"]
    )
    html = _FONT_BLOCK.sub("", html)
    return html.replace("</head>", f'<style id="mc-draft-fonts">\n{faces}</style>\n</head>', 1)


def _merge(base: Any, patch: Any) -> Any:
    if isinstance(base, dict) and isinstance(patch, dict):
        return {**base, **{k: _merge(base.get(k), v) for k, v in patch.items()}}
    return patch


# ── drafts ──────────────────────────────────────────────────────────────────


def draft(data: Path, draft_id: str) -> Path:
    """The folder of an existing draft, or :class:`safe_path.PathRefused`."""
    project = safe_path.project_dir(projects_dir(data), draft_id)
    if "styleDraft" not in projects.meta(project):
        raise safe_path.PathRefused(f"{draft_id!r} is a video, not a style draft")
    return project


def draft_tokens(project: Path) -> dict[str, Any]:
    data = job_files.read_json(project / "style" / "tokens.json")
    if not isinstance(data, dict):
        raise ValueError("This draft has no style/tokens.json")
    return data


def create_draft(data: Path, base: str = "", title: str = "New style") -> dict[str, Any]:
    """New style / Duplicate: a draft project from *base* (default: the first built-in)."""
    use_data(data)
    if not base:
        built = [s for s in styles.list_styles(APP_ROOT) if s["source"] == "built-in"]
        if not built:
            raise ValueError("No styles are installed")
        base = built[0]["id"]
    meta = projects.create(projects_dir(data), title or "New style", "16:9", base)
    project = projects_dir(data) / meta["id"]
    src = styles.folder(APP_ROOT, base)
    tokens = styles.tokens(APP_ROOT, base)
    tokens = {**tokens, "source": "custom"}
    (project / "style").mkdir(exist_ok=True)
    job_files.write_json(project / "style" / "tokens.json", tokens)
    md = src / "style.md"
    (project / "style" / "style.md").write_text(md.read_text(encoding="utf-8") if md.is_file() else "",
                                                encoding="utf-8")
    return projects.update_meta(project, styleDraft={"from": base, "reference": False, "saved": None})


def refuse_url(text: str) -> None:
    if _URL.match(text.strip()) or text.strip().startswith("//"):
        raise ValueError("Learn a style takes a video file on this computer, not a link")


def video_name(filename: str) -> str:
    ext = Path(filename or "").suffix.lower()
    if ext not in VIDEO_EXTS:
        raise ValueError(f"Use a video file ({', '.join(VIDEO_EXTS)})")
    return f"source{ext}"


def reference_video(data: Path, draft_id: str) -> Path | None:
    folder = refs_dir(data, draft_id)
    found = sorted(p for p in folder.glob("source.*") if p.suffix.lower() in VIDEO_EXTS) if folder.is_dir() else []
    return found[0] if found else None


def attach_video(data: Path, draft_id: str, src: Path) -> Path:
    """Copy a local video file into the draft's reference folder."""
    refuse_url(str(src))
    name = video_name(src.name)
    if not src.is_file():
        raise ValueError("That video file was not found")
    if src.stat().st_size > MAX_VIDEO:
        raise ValueError("That video is over 2 GB")
    folder = refs_dir(data, draft_id)
    folder.mkdir(parents=True, exist_ok=True)
    tmp = folder / f".{uuid.uuid4().hex[:8]}.part"
    shutil.copyfile(src, tmp)
    return finish_video(data, draft_id, tmp, name)


def finish_video(data: Path, draft_id: str, tmp: Path, name: str) -> Path:
    """Move an uploaded or copied file into place as the draft's only reference video."""
    folder = refs_dir(data, draft_id)
    for old in folder.glob("source.*"):
        old.unlink(missing_ok=True)
    final = folder / name
    tmp.replace(final)
    project = draft(data, draft_id)
    info = projects.meta(project)["styleDraft"]
    projects.update_meta(project, styleDraft={**info, "reference": True})
    return final


def write_tokens(data: Path, draft_id: str, patch: dict[str, Any]) -> dict[str, Any]:
    """Merge *patch* into the draft's tokens, check it, write it and update the live sample."""
    if not isinstance(patch, dict) or not patch:
        raise ValueError("tokens must be an object of the values to change")
    project = draft(data, draft_id)
    tokens = _merge(draft_tokens(project), patch)
    tokens["source"] = draft_tokens(project).get("source", "custom")
    errs = check_tokens(tokens)
    if errs:
        raise ValueError("Those tokens do not fit the style format: " + "; ".join(errs[:6]))
    job_files.write_json(project / "style" / "tokens.json", tokens)
    for f in tokens["fonts"]:
        font = APP_ROOT / "fonts" / f["file"]
        dest = project / "assets" / "fonts" / font.name
        if not dest.exists():
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(font, dest)
    index = project / "index.html"
    ratio = str(projects.meta(project).get("ratio") or "16:9")
    index.write_text(apply_tokens(index.read_text(encoding="utf-8"), tokens, ratio), encoding="utf-8")
    projects.touch_changed(project)
    return tokens


# ── save, delete ────────────────────────────────────────────────────────────


def deny_names() -> list[str]:
    path = APP_ROOT / "tests" / "data" / "deny_names.txt"  # shortcut: lives with the tests; move if tests stop shipping
    if not path.is_file():
        return []
    return [ln.strip().lower() for ln in path.read_text(encoding="utf-8").splitlines()
            if ln.strip() and not ln.startswith("#")]


def _new_id(data: Path, name: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:34].strip("-") or "my-style"
    taken = {s["id"] for s in styles.list_styles(APP_ROOT)} | {p.name for p in user_dir(data).glob("*")}
    sid, n = slug, 2
    while sid in taken:
        sid, n = f"{slug}-{n}", n + 1
    return sid


def _source(analysis: dict[str, Any] | None, stills: list[str], base: str) -> dict[str, Any]:
    """Numbers only: no file name, path, words, or audio of the original."""
    out: dict[str, Any] = {"schema_version": 1, "from": base, "savedAt": job_files.now(), "stills": stills}
    if analysis:
        out["measured"] = analysis.get("derived", {})
        out["measuredWith"] = analysis.get("engine", "")
    return out


def save(data: Path, draft_id: str, name: str, summary: str = "", keep_video: bool = False) -> dict[str, Any]:
    """Write the draft as ``<data>/styles/<id>/``; drop the video unless *keep_video*."""
    use_data(data)
    project = draft(data, draft_id)
    info = projects.meta(project)["styleDraft"]
    name = (name or "").strip()
    low = name.lower()
    if any(bad in low for bad in deny_names()):
        raise ValueError("Pick a name that describes the look; it may not name a creator, channel or brand")
    tokens = draft_tokens(project)
    sid = info.get("saved") or _new_id(data, name)
    tokens = {**tokens, "id": sid, "name": name, "source": "learned" if info.get("reference") else "custom"}
    if summary.strip():
        tokens["summary"] = summary.strip()
    errs = check_tokens(tokens)
    if errs:
        raise ValueError("The draft does not fit the style format yet: " + "; ".join(errs[:6]))
    base = styles.folder(APP_ROOT, str(info.get("from") or ""))
    refs = refs_dir(data, draft_id)
    analysis = job_files.read_json(refs / "analysis.json")
    root = user_dir(data)
    root.mkdir(parents=True, exist_ok=True)
    staging = root / f".{sid}.saving"
    shutil.rmtree(staging, ignore_errors=True)
    try:
        shutil.copytree(base / "starter", staging / "starter")
        index = staging / "starter" / "index.html"
        index.write_text(apply_tokens(index.read_text(encoding="utf-8"), tokens), encoding="utf-8")
        job_files.write_json(staging / "tokens.json", tokens)
        md = project / "style" / "style.md"
        (staging / "style.md").write_text(md.read_text(encoding="utf-8") if md.is_file() else "", encoding="utf-8")
        stills: list[str] = []
        for i, thumb in enumerate(sorted((refs / "frames").glob("thumb-*.png"))[:MAX_STILLS]):
            (staging / "stills").mkdir(exist_ok=True)
            stills.append(f"stills/{i + 1:02d}.png")
            shutil.copy2(thumb, staging / stills[-1])
        job_files.write_json(staging / "source.json", _source(analysis if isinstance(analysis, dict) else None,
                                                              stills, base.name))
        last = (projects.meta(project).get("lastRender") or {}).get("file")
        if last and (project / last).is_file():
            shutil.copy2(project / last, staging / "sample.mp4")
        if (project / "poster.png").is_file():
            shutil.copy2(project / "poster.png", staging / "thumb.png")
        final = root / sid
        if final.exists():
            shutil.rmtree(final)
        staging.rename(final)
    except BaseException:
        shutil.rmtree(staging, ignore_errors=True)
        raise
    if not keep_video:
        shutil.rmtree(refs, ignore_errors=True)
    projects.update_meta(project, styleDraft={**info, "saved": sid, "reference": bool(info.get("reference"))})
    return {"id": sid, "name": name, "source": tokens["source"], "stills": len(stills), "keptVideo": keep_video}


def delete_video(data: Path, draft_id: str) -> bool:
    draft(data, draft_id)
    folder = refs_dir(data, draft_id)
    existed = folder.exists()
    shutil.rmtree(folder, ignore_errors=True)
    return existed


def delete_style(data: Path, style_id: str) -> None:
    """Delete a saved user style. Built-ins live in the app folder and are never touched."""
    if not styles.STYLE_ID.match(style_id or ""):
        raise ValueError(f"{style_id!r} is not a style id")
    folder = user_dir(data) / style_id
    if not (folder / "tokens.json").is_file():
        raise ValueError(f"No saved style {style_id!r}")
    shutil.rmtree(folder)
