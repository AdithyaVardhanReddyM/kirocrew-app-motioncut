"""Spec 05 part A: style tokens schema, starters, blocks and the deny-name scan."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

import pytest

ROOT = Path(__file__).resolve().parent.parent
STYLES = ROOT / "styles"
BLOCKS = ROOT / "blocks"
SCHEMA = json.loads((STYLES / "schema.json").read_text(encoding="utf-8"))
STYLE_IDS = sorted(p.parent.name for p in STYLES.glob("*/tokens.json"))
BLOCK_NAMES = sorted(p.parent.name for p in BLOCKS.glob("*/block.json"))
VARS_RE = re.compile(r"data-composition-variables='(\[.*?\])'", re.S)

_TYPES: dict[str, Any] = {
    "object": dict, "array": list, "string": str, "boolean": bool, "integer": int, "number": (int, float),
}


def validate(value: Any, schema: dict, path: str = "$") -> list[str]:
    """Check *value* against the JSON Schema subset styles/schema.json uses.

    shortcut: hand-rolled subset (no jsonschema dependency in CI); switch to
    jsonschema if the schema starts using oneOf/if/then or remote refs.
    """
    if "$ref" in schema:
        schema = SCHEMA["$defs"][schema["$ref"].rsplit("/", 1)[-1]]
    errs: list[str] = []
    t = schema.get("type")
    if t:
        ok = isinstance(value, _TYPES[t]) and not (t in ("integer", "number") and isinstance(value, bool))
        if not ok:
            return [f"{path}: expected {t}"]
    if "enum" in schema and value not in schema["enum"]:
        errs.append(f"{path}: {value!r} not in {schema['enum']}")
    if isinstance(value, str):
        if "pattern" in schema and not re.search(schema["pattern"], value):
            errs.append(f"{path}: {value!r} does not match {schema['pattern']}")
        if len(value) < schema.get("minLength", 0) or len(value) > schema.get("maxLength", 10**9):
            errs.append(f"{path}: bad length")
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        if value < schema.get("minimum", -(10**12)) or value > schema.get("maximum", 10**12):
            errs.append(f"{path}: {value} out of range")
    if isinstance(value, list):
        if len(value) < schema.get("minItems", 0) or len(value) > schema.get("maxItems", 10**9):
            errs.append(f"{path}: bad item count")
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


def _tokens(sid: str) -> dict:
    return json.loads((STYLES / sid / "tokens.json").read_text(encoding="utf-8"))


def _declared(html: str) -> list[dict]:
    m = VARS_RE.search(html)
    assert m, "no data-composition-variables"
    return json.loads(m.group(1))


def test_there_are_built_in_styles_and_blocks() -> None:
    assert STYLE_IDS, "no styles"
    assert len(BLOCK_NAMES) == 43


def test_validator_catches_a_bad_token() -> None:
    bad = _tokens(STYLE_IDS[0])
    bad["palette"]["bg"] = "red"
    bad["extra"] = 1
    errs = validate(bad, SCHEMA)
    assert any("palette.bg" in e for e in errs) and any("unknown extra" in e for e in errs)


@pytest.mark.parametrize("sid", STYLE_IDS)
def test_tokens_validate(sid: str) -> None:
    tokens = _tokens(sid)
    assert validate(tokens, SCHEMA) == []
    assert tokens["id"] == sid
    for section in ("Palette roles", "Type", "Layout", "Motion", "Graphics kit", "Captions", "Sound", "Never"):
        assert f"\n## {section}\n" in (STYLES / sid / "style.md").read_text(encoding="utf-8"), section


@pytest.mark.parametrize("sid", STYLE_IDS)
def test_fonts_are_bundled_ofl_and_credited(sid: str) -> None:
    notice = (ROOT / "NOTICE").read_text(encoding="utf-8")
    for font in _tokens(sid)["fonts"]:
        path = ROOT / "fonts" / font["file"]
        assert path.is_file(), path
        assert "SIL Open Font License" in (path.parent / "OFL.txt").read_text(encoding="utf-8")
        assert font["family"] in notice, font["family"]


@pytest.mark.parametrize("sid", STYLE_IDS)
def test_starter_carries_the_tokens_every_block_reads(sid: str) -> None:
    starter = STYLES / sid / "starter"
    declared = {v["id"]: v["default"] for v in _declared((starter / "index.html").read_text(encoding="utf-8"))}
    used: set[str] = set()
    for f in [*BLOCKS.glob("*/block.html"), *(starter / "compositions").glob("*.html")]:
        used |= set(re.findall(r"--(mc-[a-z0-9-]*[a-z0-9])\b(?![-\"])", f.read_text(encoding="utf-8")))
    assert used <= set(declared), used - set(declared)
    tokens = _tokens(sid)
    for role, hexv in tokens["palette"].items():
        if role != "series":
            assert declared["mc-" + role.replace("_", "-")] == hexv, role
    assert [declared[f"mc-series-{i}"] for i in range(1, 7)] == tokens["palette"]["series"]
    assert declared["mc-size-display"] == tokens["type"]["sizes"]["16:9"]["display"]
    for f in (starter / "compositions").glob("*.html"):
        assert f'data-composition-src="compositions/{f.name}"' in (starter / "index.html").read_text(encoding="utf-8")


@pytest.mark.parametrize("name", BLOCK_NAMES)
def test_block_reads_style_only_from_tokens(name: str) -> None:
    meta = json.loads((BLOCKS / name / "block.json").read_text(encoding="utf-8"))
    html = (BLOCKS / name / "block.html").read_text(encoding="utf-8")
    assert meta["name"] == name and meta["prefix"] == f"mcb-{name}" and meta["use"]
    assert _declared(html) == meta["params"]
    assert f'data-composition-id="{meta["prefix"]}"' in html
    style = html.split("<style>", 1)[1].split("</style>", 1)[0]
    assert not re.search(r"#[0-9a-fA-F]{3,6}\b(?![-\w])", re.sub(r"#mcb-[\w-]+", "", style)), "hard-coded colour"
    assert "font-family:" not in style.replace("font-family: var(--mc-", "")


def test_no_real_creator_channel_or_brand_names() -> None:
    names = [n.strip().lower() for n in (ROOT / "tests/data/deny_names.txt").read_text(encoding="utf-8").splitlines()
             if n.strip() and not n.startswith("#")]
    pattern = re.compile(r"\b(" + "|".join(re.escape(n) for n in names) + r")\b", re.I)
    for base in (STYLES, BLOCKS):
        for f in base.rglob("*"):
            if f.is_file() and f.suffix in {".json", ".md", ".html"}:
                hit = pattern.search(f.read_text(encoding="utf-8"))
                assert not hit, f"{f.relative_to(ROOT)} names {hit.group(0)!r}"


def test_style_gallery_routes(ctx) -> None:
    import asyncio

    from backend import routes, style_routes
    from tests.fakehost import FakeRequest

    paths = {(r.method, r.path) for r in routes.register_routes(ctx)}
    assert ("GET", "/styles") in paths and ("GET", "/styles/{style_id}/sample.mp4") in paths
    listed = json.loads(asyncio.run(style_routes.list_all(FakeRequest(), ctx)).text)
    by_id = {s["id"]: s for s in listed}
    for sid in STYLE_IDS:
        assert by_id[sid]["builtIn"] is True
        assert by_id[sid]["sample"] == f"/api/apps/motioncut/styles/{sid}/sample.mp4"
        assert by_id[sid]["poster"].endswith(f"/styles/{sid}/thumb.png")
    ok = asyncio.run(style_routes.sample(FakeRequest({"style_id": STYLE_IDS[0]}), ctx))
    assert ok.status == 200 and str(ok._path).endswith("sample.mp4")  # noqa: SLF001
    for bad in ("../styles", "nope"):
        assert asyncio.run(style_routes.thumb(FakeRequest({"style_id": bad}), ctx)).status == 404


# ── blocks as the agents see them ───────────────────────────────────────────


def _scratch_project(tmp_path: Path) -> Path:
    from backend import projects

    data = projects.create(tmp_path / "projects", "Block test", "16:9", STYLE_IDS[0])
    return tmp_path / "projects" / data["id"]


def test_block_list_tells_what_each_param_means() -> None:
    from backend import blocks

    listed = {b["name"]: b for b in blocks.list_blocks(ROOT)}
    assert set(listed) == set(BLOCK_NAMES)
    title = {p["id"]: p for p in listed["title-card"]["params"]}
    assert title["headline"]["label"] and title["headline"]["maxLength"] > 0
    drift = {p["id"]: p for p in listed["callout"]["params"]}["drift"]
    assert drift["min"] == 0 and drift["max"] == 0.2
    delta = {p["id"]: p for p in listed["delta-tile"]["params"]}
    assert delta["dir"]["choices"] == ["up", "down", "none"]
    assert delta["field"]["choices"] == ["bg", "surface", "accent", "highlight", "text"]
    image = {p["id"]: p for p in listed["callout"]["params"]}["image"]
    assert image["asset"] is True and "asset_fetch" in image["label"]
    assert "choices" not in {p["id"]: p for p in listed["line-chart"]["params"]}["data"]


def test_image_params_ask_for_asset_paths_not_web_links() -> None:
    for name in BLOCK_NAMES:
        meta = json.loads((BLOCKS / name / "block.json").read_text(encoding="utf-8"))
        html = (BLOCKS / name / "block.html").read_text(encoding="utf-8")
        for p in meta["params"]:
            assert "URL" not in p.get("label", ""), (name, p["id"])
            if f'data-var-src="{p["id"]}"' in html:
                assert "assets/" in p["label"], (name, p["id"])


def test_logo_blocks_show_a_fetched_logo_and_captions_take_word_timings() -> None:
    for name in ("logo-outro", "logo-spark"):
        meta = json.loads((BLOCKS / name / "block.json").read_text(encoding="utf-8"))
        logo = {p["id"]: p for p in meta["params"]}["logo"]
        assert logo["default"] == "" and "assets/" in logo["label"]
        assert 'data-var-src="logo"' in (BLOCKS / name / "block.html").read_text(encoding="utf-8")
    meta = json.loads((BLOCKS / "caption-track" / "block.json").read_text(encoding="utf-8"))
    assert "words.json" in {p["id"]: p for p in meta["params"]}["words"]["label"]


def test_block_defaults_respect_the_pacing_floor() -> None:
    for name in BLOCK_NAMES:
        meta = json.loads((BLOCKS / name / "block.json").read_text(encoding="utf-8"))
        assert meta["duration"] >= 2.5, name
        html = (BLOCKS / name / "block.html").read_text(encoding="utf-8")
        stage = re.search(rf'id="{meta["prefix"]}-stage"[^>]*data-duration="([0-9.]+)"', html)
        assert stage and float(stage.group(1)) == meta["duration"], name


def test_block_add_refuses_web_links_and_long_values(tmp_path: Path) -> None:
    from backend import blocks

    project = _scratch_project(tmp_path)
    for bad in ("https://example.com/logo.png", "assets/a.png|//cdn.example.com/b.png", "HTTP://x.org/y.svg"):
        with pytest.raises(ValueError, match="asset_fetch"):
            blocks.add(ROOT, project, "callout", "shot", 0, None, {"image": bad})
    with pytest.raises(ValueError, match="link"):
        blocks.add(ROOT, project, "logo-outro", "end", 0, None, {"link": "https://example.com"})
    with pytest.raises(ValueError, match="at most 30"):
        blocks.add(ROOT, project, "logo-outro", "end", 0, None, {"brand": "x" * 31})
    assert not (project / "compositions" / "shot.html").exists()
    out = blocks.add(ROOT, project, "callout", "shot", 0, None,
                     {"image": "assets/photo.png", "drift": 5, "link": "nope"})
    assert out["params"] == {"image": "assets/photo.png", "drift": 0.2} and out["ignoredParams"] == ["link"]
    assert out["notes"] and "drift" in out["notes"][0]


def test_block_add_replaces_a_leftover_file_but_not_a_mounted_scene(tmp_path: Path) -> None:
    from backend import blocks, projects

    project = _scratch_project(tmp_path)
    index = project / "index.html"
    leftover = project / "compositions" / "intro.html"
    leftover.write_text("<template>old</template>", encoding="utf-8")
    assert "intro" not in [h["id"] for h in projects.hosts(index.read_text(encoding="utf-8"))]
    out = blocks.add(ROOT, project, "title-card", "intro", 0)
    assert out["replaced"] and "old" not in leftover.read_text(encoding="utf-8")
    with pytest.raises(ValueError, match="scene_remove"):
        blocks.add(ROOT, project, "title-card", "intro", 0)


def test_lint_refuses_web_links_in_params_and_starters_are_clean() -> None:
    from backend import lint

    host = ('<div id="root" data-composition-id="main"><div id="a" data-composition-id="a" '
            "data-variable-values='{0}'></div></div>")
    for bad in ('{"image": "https://example.com/a.png"}', '{"images": "assets/a.png|//cdn.example.com/b.png"}'):
        found = lint.lint("index.html", host.format(bad))
        assert any(f.startswith("error:") and "web link" in f for f in found), bad
    assert lint.lint("index.html", host.format('{"link": "example.com/page", "image": "assets/a.png"}')) == []
    for sid in STYLE_IDS:
        for f in (STYLES / sid / "starter").rglob("*.html"):
            rel = f.relative_to(STYLES / sid / "starter").as_posix()
            assert not [x for x in lint.lint(rel, f.read_text(encoding="utf-8")) if "web link" in x], rel
    for name in BLOCK_NAMES:
        html = (BLOCKS / name / "block.html").read_text(encoding="utf-8")
        assert not [x for x in lint.lint(f"compositions/{name}.html", html) if "web link" in x], name
