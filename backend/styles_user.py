"""Style drafts and saved user styles (spec 06). Pure: no gateway imports, so the
tool server and the routes share it, each passing the app data folder.

A draft is a project (``<data>/projects/<id>/``) whose ``project.json`` has
``styleDraft``; Home hides it. Its draft style lives in ``<project>/style/``
(``tokens.json``, ``style.md``). A dropped video lives in ``<data>/references/<id>/``
next to its ``analysis.json`` and stills. Saving writes ``<data>/styles/<new id>/`` in
the spec 05 format plus ``source.json``; it copies no footage or audio, except that
"Keep my video" moves the original into ``<style>/reference/``, deleted with the style.
"""

from __future__ import annotations

import json
import os
import re
import shutil
import time
import uuid
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterator

from . import job_files, projects, safe_path, styles

APP_ROOT = Path(__file__).resolve().parent.parent
VIDEO_EXTS = (".mp4", ".mov", ".m4v", ".webm", ".mkv")
MAX_VIDEO = 2 * 1024**3
MAX_STILLS = 6
MONO_FALLBACK = 'ui-monospace, "Courier New", monospace'
_VARS = re.compile(r"(data-composition-variables=')(\[.*?\])(')", re.S)
_FONT_BLOCK = re.compile(r'\n?<style id="mc-draft-fonts">.*?</style>', re.S)
_URL = re.compile(r"^[a-z][a-z0-9+.-]*://", re.I)
_FONT_FILE = re.compile(r"^[A-Za-z0-9]+/[A-Za-z0-9-]+\.(woff2|ttf)$")
ROLES = ("display", "body", "mono", "hand")
#: A save holds ``<draft>/.saving`` this long at most; an older one is left over from a crash.
SAVE_LOCK_SECONDS = 600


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


#: Weight ranges of shipped fonts no built-in style lists yet (read from each file's fvar table).
FONT_WEIGHTS = {"Sora": "100 800", "Urbanist": "100 900"}


def _family(folder: str) -> str:
    """``BricolageGrotesque`` -> ``Bricolage Grotesque``."""
    return re.sub(r"(?<=[a-z])(?=[A-Z])", " ", folder)


def bundled_fonts() -> list[dict[str, str]]:
    """Every font the app ships in ``fonts/``: the font picker and the only fonts a style may use.

    Family and weights come from the built-in styles that use a file, else from the folder name.
    """
    found: dict[str, dict[str, str]] = {}
    for path in sorted((APP_ROOT / "styles").glob("*/tokens.json")):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except ValueError:
            continue
        for f in data.get("fonts") or []:
            if isinstance(f, dict) and (APP_ROOT / "fonts" / str(f.get("file", ""))).is_file():
                found.setdefault(str(f["file"]), {k: str(f[k]) for k in ("family", "file", "weights")})
    for path in sorted((APP_ROOT / "fonts").glob("*/*")):
        rel = f"{path.parent.name}/{path.name}"
        if path.suffix in (".woff2", ".ttf") and _FONT_FILE.match(rel) and rel not in found:
            family = _family(path.parent.name)
            found[rel] = {"family": family, "file": rel, "weights": FONT_WEIGHTS.get(family, "400")}
    return sorted(found.values(), key=lambda f: f["family"])


def font_choices() -> str:
    return ", ".join(f"{f['family']} ({f['file']})" for f in bundled_fonts())


def check_tokens(tokens: dict[str, Any]) -> list[str]:
    """Schema problems plus the bundled-fonts-only rule."""
    errs = validate(tokens)
    if errs:
        return errs
    files = {f["file"]: f["family"] for f in bundled_fonts()}
    for f in tokens["fonts"]:
        if files.get(f["file"]) != f["family"]:
            errs.append(f"$.fonts: {f['family']} ({f['file']}) is not a bundled font; use one of {font_choices()}")
    families = {f["family"] for f in tokens["fonts"]}
    for role in ROLES:
        if role in tokens["type"] and tokens["type"][role]["family"] not in families:
            errs.append(f"$.type.{role}.family: {tokens['type'][role]['family']!r} is not a bundled font; "
                        f"use one of {font_choices()}")
    return errs


def _fit_fonts(tokens: dict[str, Any], patch: dict[str, Any]) -> None:
    """Keep ``fonts`` in step with the type roles: add the bundled entry for any role family
    missing from it, and, when a patch changed ``type`` without naming ``fonts``, drop
    entries no role uses any more (so a font swap never strands mono or hand)."""
    raw = tokens.get("type")
    t: dict[str, Any] = raw if isinstance(raw, dict) else {}
    used = [t[r]["family"] for r in ROLES if isinstance(t.get(r), dict) and isinstance(t[r].get("family"), str)]
    fonts = [f for f in tokens.get("fonts") or [] if isinstance(f, dict)]
    if "type" in patch and "fonts" not in patch:
        fonts = [f for f in fonts if f.get("family") in used]
    have = {f.get("family") for f in fonts}
    bundled = {f["family"]: f for f in bundled_fonts()}
    for family in used:
        if family not in have and family in bundled:
            fonts.append(dict(bundled[family]))
            have.add(family)
    tokens["fonts"] = fonts


def _fit_sound(tokens: dict[str, Any]) -> None:
    """Measured numbers in the shape the schema wants: whole wpm, tempo as a [low, high] range."""
    sound = tokens.get("sound")
    if not isinstance(sound, dict):
        return
    num = (int, float)
    wpm = sound.get("wpm")
    if isinstance(wpm, num) and not isinstance(wpm, bool):
        sound["wpm"] = max(60, min(260, round(wpm)))
    bpm = sound.pop("bpm", None)
    tempo = sound.get("tempo")
    if isinstance(tempo, num) and not isinstance(tempo, bool):
        bpm, tempo = tempo, None
    if isinstance(bpm, num) and not isinstance(bpm, bool):
        tempo = [round(bpm) - 4, round(bpm) + 4]
    if isinstance(tempo, list) and len(tempo) == 2 and all(isinstance(x, num) for x in tempo):
        lo, hi = sorted(max(40, min(220, round(x))) for x in tempo)
        sound["tempo"] = [lo, hi]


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
    before = draft_tokens(project)
    tokens = _merge(before, patch)
    tokens["source"] = before.get("source", "custom")
    _fit_fonts(tokens, patch)
    _fit_sound(tokens)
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


# ── measured values into the draft ──────────────────────────────────────────

_HEX = re.compile(r"^#[0-9a-fA-F]{6}$")
_EASE = re.compile(_SCHEMA["$defs"]["ease"]["pattern"])


def _rgb(hex_: str) -> tuple[float, float, float]:
    return tuple(int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5))  # type: ignore[return-value]


def _hex(rgb: tuple[float, float, float]) -> str:
    return "#" + "".join(f"{max(0, min(255, round(c * 255))):02x}" for c in rgb)


def _mix(a: str, b: str, t: float) -> str:
    """*t* of the way from *a* to *b*."""
    ra, rb = _rgb(a), _rgb(b)
    return _hex(tuple(x + (y - x) * t for x, y in zip(ra, rb)))  # type: ignore[arg-type]


def luminance(hex_: str) -> float:
    def lin(c: float) -> float:
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (lin(c) for c in _rgb(hex_))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a: str, b: str) -> float:
    la, lb = sorted((luminance(a), luminance(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def _chroma(hex_: str) -> float:
    rgb = _rgb(hex_)
    return max(rgb) - min(rgb)


def _ink(bg: str) -> str:
    """Near-black or near-white, whichever reads better on *bg*."""
    return "#111111" if contrast("#111111", bg) >= contrast("#f7f7f2", bg) else "#f7f7f2"


def measured_patch(derived: dict[str, Any]) -> tuple[dict[str, Any], list[str]]:
    """A token patch from ``analysis.json``'s ``derived`` numbers, and the dotted paths it measured.

    Palette: the largest area is the background; text is the measured colour that reads
    best on it (4.5:1 or better, else black or white, which then counts as chosen); the
    accent is the most colourful measured colour that still shows on the background
    (3:1). Cards, muted text, lines and on-accent are worked out from those three.
    Pace: the median shot length and the shortest-to-longest range. Ease: the most
    common measured ease, when it is one GSAP knows.
    """
    patch: dict[str, Any] = {}
    paths: list[str] = []
    colours = [str(c.get("hex") if isinstance(c, dict) else c) for c in derived.get("palette") or []]
    colours = [c.lower() for c in colours if _HEX.match(c)]
    if colours:
        bg = colours[0]
        rest = colours[1:]
        readable = [c for c in rest if contrast(c, bg) >= 4.5]
        text = max(readable, key=lambda c: contrast(c, bg)) if readable else _ink(bg)
        pal: dict[str, Any] = {"bg": bg, "text": text}
        paths += ["palette.bg"] + (["palette.text"] if readable else [])
        showing = [c for c in rest if c != text and contrast(c, bg) >= 3 and _chroma(c) >= 0.2]
        if showing:
            accent = max(showing, key=_chroma)
            pal.update({"accent": accent, "on_accent": _ink(accent)})
            paths.append("palette.accent")
        pal.update({"surface": _mix(bg, text, 0.06), "muted": _mix(text, bg, 0.4), "line": _mix(text, bg, 0.75)})
        patch["palette"] = pal
    shots = derived.get("shotSeconds")
    if isinstance(shots, dict) and isinstance(shots.get("median"), (int, float)) and shots["median"] > 0:
        lo = max(0.2, min(60.0, round(float(shots.get("min") or shots["median"]), 1)))
        hi = max(lo, min(60.0, round(float(shots.get("max") or shots["median"]), 1)))
        patch["motion"] = {"shot_len": max(0.3, min(30.0, round(float(shots["median"]), 1))), "shot_range": [lo, hi]}
        paths += ["motion.shot_len", "motion.shot_range"]
    eases = [e for e in derived.get("eases") or [] if isinstance(e, str) and e != "none" and _EASE.match(e)]
    if eases:
        patch.setdefault("motion", {})["ease_out"] = eases[0]
        paths.append("motion.ease_out")
    if paths:
        patch["measured"] = paths
    return patch, paths


def apply_measured(data: Path, draft_id: str, derived: dict[str, Any]) -> list[str]:
    """Write what was measured into the draft's tokens (the sample updates); the paths set."""
    patch, paths = measured_patch(derived)
    if patch:
        write_tokens(data, draft_id, patch)
    return paths


# ── jobs, the drafts list, discard ──────────────────────────────────────────

STYLE_JOBS = ("style_analyze", "style_compare")


def active_job(project: Path, kind: str) -> str | None:
    """The id of a queued or running job of *kind*, so callers wait on it instead of adding one."""
    for state in job_files.list_jobs(project):
        if state.get("kind") == kind and state.get("state") in ("queued", "running"):
            return str(state["id"])
    return None


def busy(project: Path) -> str:
    """Why a draft cannot be saved or discarded right now, or ``""``."""
    if active_job(project, "style_analyze"):
        return "Measuring is still running. Wait for it or cancel it first."
    if active_job(project, "style_compare"):
        return "Compare is still running. Wait for it to finish first."
    return ""


def list_drafts(data: Path) -> list[dict[str, Any]]:
    """Unsaved style drafts, newest first: what Home's Style drafts row shows."""
    root = projects_dir(data)
    out = []
    for path in root.glob("*/project.json") if root.is_dir() else []:
        project = path.parent
        if not safe_path.PROJECT_ID.match(project.name):
            continue
        meta = projects.meta(project)
        info = meta.get("styleDraft")
        if not isinstance(info, dict) or info.get("saved"):
            continue
        tokens = job_files.read_json(project / "style" / "tokens.json")
        pal = tokens.get("palette") if isinstance(tokens, dict) else None
        out.append({
            "id": project.name, "title": str(meta.get("title") or "Style draft"), "from": info.get("from"),
            "hasVideo": reference_video(data, project.name) is not None,
            "measuring": active_job(project, "style_analyze") is not None,
            "palette": {k: pal[k] for k in ("bg", "surface", "text", "accent") if isinstance(pal, dict) and k in pal},
            "updatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(max(
                f.stat().st_mtime for f in (path, project / "style" / "tokens.json") if f.is_file()))),
        })
    return sorted(out, key=lambda d: str(d["updatedAt"]), reverse=True)


def discard_draft(data: Path, draft_id: str, force: bool = False) -> None:
    """Delete an unsaved draft and its copied video (``references/<id>/``). Not undoable.

    *force* skips the busy check (an upload that failed before any job started)."""
    project = draft(data, draft_id)
    if not force and (why := busy(project)):
        raise RuntimeError(why)
    shutil.rmtree(refs_dir(data, draft_id), ignore_errors=True)
    shutil.rmtree(project)


# ── save, delete ────────────────────────────────────────────────────────────


def deny_names() -> list[str]:
    path = APP_ROOT / "tests" / "data" / "deny_names.txt"  # shortcut: lives with the tests; move if tests stop shipping
    if not path.is_file():
        return []
    return [ln.strip().lower() for ln in path.read_text(encoding="utf-8").splitlines()
            if ln.strip() and not ln.startswith("#")]


def denied_name(name: str) -> str | None:
    """The creator, channel or brand name *name* contains as whole words, if any."""
    low = (name or "").lower()
    for bad in deny_names():
        if re.search(rf"(?<![a-z0-9]){re.escape(bad)}(?![a-z0-9])", low):
            return bad
    return None


def _new_id(data: Path, name: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:34].strip("-") or "my-style"
    taken = {s["id"] for s in styles.list_styles(APP_ROOT)} | {p.name for p in user_dir(data).glob("*")}
    sid, n = slug, 2
    while sid in taken:
        sid, n = f"{slug}-{n}", n + 1
    return sid


def name_taken(name: str, except_id: str | None = None) -> bool:
    """Another style already has this name (case and spacing ignored)."""
    key = " ".join(name.lower().split())
    return any(" ".join(str(s["name"]).lower().split()) == key and s["id"] != except_id
               for s in styles.list_styles(APP_ROOT))


def _source(analysis: dict[str, Any] | None, stills: list[str], base: str) -> dict[str, Any]:
    """Numbers only: no file name, path, words, or audio of the original."""
    out: dict[str, Any] = {"schema_version": 1, "from": base, "savedAt": job_files.now(), "stills": stills}
    if analysis:
        out["measured"] = analysis.get("derived", {})
        out["measuredWith"] = analysis.get("engine", "")
    return out


_HUES = ((15, "red"), (40, "orange"), (65, "yellow"), (160, "green"), (195, "teal"), (255, "blue"),
         (290, "violet"), (335, "pink"), (360, "red"))


def colour_word(hex_: str) -> str:
    r, g, b = _rgb(hex_)
    hi, lo = max(r, g, b), min(r, g, b)
    if hi - lo < 0.12:
        return "black" if hi < 0.2 else "white" if lo > 0.85 else "grey"
    if hi == r:
        h = (60 * ((g - b) / (hi - lo))) % 360
    elif hi == g:
        h = 60 * ((b - r) / (hi - lo)) + 120
    else:
        h = 60 * ((r - g) / (hi - lo)) + 240
    return next(word for top, word in _HUES if h < top)


def summary_for(tokens: dict[str, Any], learned: bool) -> str:
    """One plain line for the style list, from what the saved style is (not its base)."""
    p, m = tokens["palette"], tokens["motion"]
    tone = "Dark" if luminance(p["bg"]) < 0.18 else "Light"
    pace = "fast" if m["shot_len"] < 2 else "steady" if m["shot_len"] <= 4.5 else "slow"
    line = (f"{tone} {colour_word(p['bg'])} background, {colour_word(p['accent'])} accent, "
            f"{tokens['type']['display']['family']} titles; {pace} pace, about {m['shot_len']:g} s a shot.")
    return (("Learned from a video. " if learned else "") + line)[:300]


def _thumb_png(tokens: dict[str, Any], w: int = 320, h: int = 180) -> bytes:
    """A still of the style's colours: background, a card with a title bar and lines, an accent bar."""
    import struct
    import zlib

    p = tokens["palette"]
    bg, card, text, accent = (bytes(round(c * 255) for c in _rgb(p[k])) for k in ("bg", "surface", "text", "accent"))
    rows = []
    for y in range(h):
        row = bytearray()
        for x in range(w):
            px = bg
            if 40 <= x < 280 and 34 <= y < 146:
                px = card
                if 60 <= x < 200 and 56 <= y < 72:
                    px = text
                elif (60 <= x < 240 and 86 <= y < 92) or (60 <= x < 200 and 100 <= y < 106):
                    px = text
                elif 60 <= x < 120 and 122 <= y < 132:
                    px = accent
            row += px
        rows.append(b"\x00" + bytes(row))

    def chunk(kind: bytes, body: bytes) -> bytes:
        return struct.pack(">I", len(body)) + kind + body + struct.pack(">I", zlib.crc32(kind + body) & 0xFFFFFFFF)

    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(b"".join(rows), 9)) + chunk(b"IEND", b""))


def _short_render(project: Path) -> Path | None:
    """The draft's last render, when it is short enough to loop as a gallery sample (12 s)."""
    last = (projects.meta(project).get("lastRender") or {}).get("file")
    if not last or not (project / last).is_file():
        return None
    report = job_files.read_json((project / last).with_suffix(".report.json"))
    seconds = report.get("duration") if isinstance(report, dict) else None
    if not isinstance(seconds, (int, float)):
        seconds = projects.duration(project)
    return project / last if 0 < seconds <= 12 else None


@contextmanager
def _save_lock(project: Path) -> Iterator[None]:
    """One save of a draft at a time, across the gateway and the tool server."""
    lock = project / ".saving"
    for _ in range(2):
        try:
            os.close(os.open(lock, os.O_CREAT | os.O_EXCL | os.O_WRONLY))
            break
        except FileExistsError:
            try:
                fresh = time.time() - lock.stat().st_mtime < SAVE_LOCK_SECONDS
            except OSError:
                fresh = False
            if fresh:
                raise ValueError("This style is already being saved") from None
            lock.unlink(missing_ok=True)
    try:
        yield
    finally:
        lock.unlink(missing_ok=True)


def save(data: Path, draft_id: str, name: str, summary: str = "", keep_video: bool = False) -> dict[str, Any]:
    """Write the draft as ``<data>/styles/<id>/``. With *keep_video* the original moves into
    ``<style>/reference/`` (deleted with the style); otherwise it is deleted."""
    use_data(data)
    project = draft(data, draft_id)
    with _save_lock(project):
        return _save(data, project, draft_id, name, summary, keep_video)


def _save(data: Path, project: Path, draft_id: str, name: str, summary: str, keep_video: bool) -> dict[str, Any]:
    info = projects.meta(project)["styleDraft"]
    if why := busy(project):
        raise ValueError(why)
    name = " ".join((name or "").split())
    if denied_name(name):
        raise ValueError("Pick a name that describes the look; it may not name a creator, channel or brand")
    if name_taken(name, info.get("saved")):
        raise ValueError(f"There is already a style called “{name}”. Pick another name.")
    tokens = draft_tokens(project)
    sid = info.get("saved") or _new_id(data, name)
    learned = bool(info.get("reference"))
    tokens = {**tokens, "id": sid, "name": name, "source": "learned" if learned else "custom"}
    if not learned:
        tokens.pop("measured", None)
    errs = validate({**tokens, "summary": "placeholder summary"})
    if errs:
        raise ValueError("The draft does not fit the style format yet: " + "; ".join(errs[:6]))
    tokens["summary"] = summary.strip()[:300] if len(summary.strip()) >= 10 else summary_for(tokens, learned)
    errs = check_tokens(tokens)
    if errs:
        raise ValueError("The draft does not fit the style format yet: " + "; ".join(errs[:6]))
    base = styles.folder(APP_ROOT, str(info.get("from") or ""))
    refs = refs_dir(data, draft_id)
    analysis = job_files.read_json(refs / "analysis.json")
    video = reference_video(data, draft_id)
    root = user_dir(data)
    root.mkdir(parents=True, exist_ok=True)
    staging = root / f".{sid}.saving"
    shutil.rmtree(staging, ignore_errors=True)
    final = root / sid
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
        if (render := _short_render(project)) is not None:
            shutil.copy2(render, staging / "sample.mp4")
        if (project / "poster.png").is_file():
            shutil.copy2(project / "poster.png", staging / "thumb.png")
        else:
            (staging / "thumb.png").write_bytes(_thumb_png(tokens))
        if video is None and (final / "reference").is_dir():  # saved again: keep the video kept last time
            (final / "reference").replace(staging / "reference")
        if final.exists():
            shutil.rmtree(final)
        staging.rename(final)
    except BaseException:
        shutil.rmtree(staging, ignore_errors=True)
        raise
    kept = keep_video and video is not None
    if kept:
        (final / "reference").mkdir(exist_ok=True)
        for old in (final / "reference").glob("source.*"):
            old.unlink(missing_ok=True)
        video.replace(final / "reference" / video.name)  # type: ignore[union-attr]
    shutil.rmtree(refs, ignore_errors=True)
    projects.update_meta(project, styleDraft={**info, "saved": sid, "reference": learned})
    return {"id": sid, "name": name, "source": tokens["source"], "summary": tokens["summary"],
            "stills": len(stills), "keptVideo": kept or (final / "reference").is_dir()}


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
    shutil.rmtree(folder)  # its kept video (reference/) goes with it
    # Styles saved before the video moved into the style folder left it in references/<draft>/.
    root = projects_dir(data)
    for path in root.glob("*/project.json") if root.is_dir() else []:
        info = projects.meta(path.parent).get("styleDraft")
        if isinstance(info, dict) and info.get("saved") == style_id:
            shutil.rmtree(refs_dir(data, path.parent.name), ignore_errors=True)
