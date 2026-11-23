"""Spec 06: palette ranking, token edits, save keeps no footage, URL refusal. No engine needed."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import pytest

from backend import analysis, palette, projects, routes, styles, styles_user


def test_palette_ranks_by_area() -> None:
    raw = bytes.fromhex("ff0000") * 70 + bytes.fromhex("00ff00") * 29 + bytes.fromhex("0000ff") * 1
    ranked = palette.rank(raw)
    assert [c["hex"] for c in ranked] == ["#ff0000", "#00ff00", "#0000ff"]
    assert ranked[0]["share"] == 0.7


def test_frame_times_and_loudness() -> None:
    shots = [{"start": 0, "end": 2, "seconds": 2}, {"start": 2, "end": 2.2, "seconds": 0.2}]
    assert analysis.frame_times(shots, 2.2) == [0.3, 2.1]
    text = "Summary:\n  Integrated loudness:\n    I:         -16.2 LUFS\n  LRA:         4.1 LU\n    Peak:       -1.3 dBFS"
    assert analysis.loudness(text) == {"lufs": -16.2, "range": 4.1, "peak": -1.3}


@pytest.mark.parametrize("bad", ["https://youtu.be/x", "http://a/b.mp4", "//host/x.mp4", "file:///tmp/a.mp4"])
def test_links_are_refused(bad: str) -> None:
    with pytest.raises(ValueError, match="not a link"):
        styles_user.refuse_url(bad)


def test_draft_tokens_save_and_apply(tmp_path: Path) -> None:
    data = tmp_path / "data"
    draft = styles_user.create_draft(data, "moodboard", "Learned style")
    did = draft["id"]
    project = data / "projects" / did
    assert projects.list_all(data / "projects") == []  # Home hides drafts

    video = tmp_path / "clip.mp4"
    video.write_bytes(b"not really a video")
    styles_user.attach_video(data, did, video)
    refs = data / "references" / did
    (refs / "frames").mkdir()
    for i in range(8):
        (refs / "frames" / f"thumb-{i + 1:02d}.png").write_bytes(b"png")
    (refs / "analysis.json").write_text(json.dumps({"derived": {"shots": 3}, "engine": "x"}), encoding="utf-8")

    with pytest.raises(ValueError, match="style format"):
        styles_user.write_tokens(data, did, {"palette": {"accent": "blue"}})
    styles_user.write_tokens(data, did, {"palette": {"accent": "#225588"}, "shape": {"radius": 4}})
    assert '"default": "#225588"' in (project / "index.html").read_text(encoding="utf-8")

    with pytest.raises(ValueError, match="creator"):
        styles_user.save(data, did, styles_user.deny_names()[0].title())
    saved = styles_user.save(data, did, "Calm Blue Notes")
    folder = data / "styles" / saved["id"]
    files = {p.relative_to(folder).as_posix() for p in folder.rglob("*") if p.is_file()}
    assert not any(f.endswith((".mp4", ".mov", ".wav", ".m4a")) for f in files)  # no footage, no audio
    assert len([f for f in files if f.startswith("stills/")]) == styles_user.MAX_STILLS
    assert not refs.exists()  # the original is dropped
    source = json.loads((folder / "source.json").read_text(encoding="utf-8"))
    assert "clip" not in json.dumps(source)
    tokens = json.loads((folder / "tokens.json").read_text(encoding="utf-8"))
    assert tokens["source"] == "learned" and styles_user.check_tokens(tokens) == []

    styles_user.use_data(data)
    try:
        assert saved["id"] in {s["id"] for s in styles.list_styles(projects.app_root())}
        made = projects.create(data / "projects", "Uses it", "16:9", saved["id"])
        assert made["style"] == saved["id"]
    finally:
        styles.USER_DIR.clear()


def test_learn_routes_are_registered(ctx) -> None:
    paths = {(r.method, r.path) for r in routes.register_routes(ctx)}
    assert ("POST", "/styles/learn") in paths
    assert ("PUT", "/styles/learn/{draft_id}/tokens") in paths


# ── review fixes: names, fonts, measured tokens, drafts, jobs, uploads ──────


@pytest.mark.parametrize("ok", ["Canvas grid", "Striped paper", "Notional", "Voxel bright", "Ink and paper"])
def test_brand_check_matches_whole_words(ok: str) -> None:
    assert styles_user.denied_name(ok) is None


@pytest.mark.parametrize("bad", ["Canva look", "my Notion notes", "Stripe-ish"])
def test_brand_check_still_refuses_names(bad: str) -> None:
    assert styles_user.denied_name(bad)


def test_every_shipped_font_can_be_used() -> None:
    fonts = styles_user.bundled_fonts()
    families = {f["family"] for f in fonts}
    # One folder can hold several families (Playfair Display: upright and italic files).
    shipped = {f"{p.parent.name}/{p.name}" for p in (projects.app_root() / "fonts").glob("*/*") if p.suffix in (".woff2", ".ttf")}
    assert {f["file"] for f in fonts} == shipped
    assert {"Sora", "Urbanist", "Courier Prime", "Caveat Brush", "Playfair Display Italic"} <= families


def test_font_swap_keeps_the_other_roles_fonts(tmp_path: Path) -> None:
    data = tmp_path / "data"
    did = styles_user.create_draft(data, "paper-trail", "Paper copy")["id"]
    # What the font picker sends, batched with a colour and a slider in one PUT.
    tokens = styles_user.write_tokens(data, did, {
        "type": {"display": {"family": "Sora"}, "body": {"family": "Sora"}},
        "palette": {"accent": "#225588"}, "motion": {"energy": 0.4}})
    fams = [f["family"] for f in tokens["fonts"]]
    assert set(fams) == {"Sora", "Courier Prime", "Playfair Display Italic"}  # Playfair Display and Inter unused now
    assert tokens["palette"]["accent"] == "#225588" and tokens["motion"]["energy"] == 0.4
    assert (data / "projects" / did / "assets" / "fonts" / "Sora.woff2").is_file()
    # The old patch shape (fonts replaced by one entry) is mended rather than refused.
    tokens = styles_user.write_tokens(data, did, {
        "type": {"display": {"family": "Inter"}, "body": {"family": "Inter"}},
        "fonts": [{"family": "Inter", "file": "Inter/Inter.woff2", "weights": "100 900"}]})
    assert {f["family"] for f in tokens["fonts"]} == {"Inter", "Courier Prime", "Playfair Display Italic"}
    with pytest.raises(ValueError, match="use one of .*Urbanist"):
        styles_user.write_tokens(data, did, {"type": {"display": {"family": "Comic Sans"}}})


def test_measured_sound_numbers_are_fitted(tmp_path: Path) -> None:
    data = tmp_path / "data"
    did = styles_user.create_draft(data, "moodboard", "x")["id"]
    tokens = styles_user.write_tokens(data, did, {"sound": {"wpm": 152.3, "bpm": 120.4}})
    assert tokens["sound"]["wpm"] == 152 and tokens["sound"]["tempo"] == [116, 124] and "bpm" not in tokens["sound"]
    tokens = styles_user.write_tokens(data, did, {"sound": {"tempo": 98.6}})
    assert tokens["sound"]["tempo"] == [95, 103]


def test_measuring_sets_the_draft_tokens(tmp_path: Path) -> None:
    data = tmp_path / "data"
    did = styles_user.create_draft(data, "", "Learned style")["id"]
    derived = {"palette": [{"hex": "#111111", "share": 0.5}, {"hex": "#333333", "share": 0.2},
                           {"hex": "#f6f5ef", "share": 0.15}, {"hex": "#c8ff3e", "share": 0.1}],
               "shotSeconds": {"mean": 1.7, "median": 1.4, "min": 0.6, "max": 4.2},
               "eases": ["expo.out", "weird-ease"]}
    paths = styles_user.apply_measured(data, did, derived)
    tokens = styles_user.draft_tokens(data / "projects" / did)
    p = tokens["palette"]
    assert p["bg"] == "#111111" and p["text"] == "#f6f5ef" and p["accent"] == "#c8ff3e"
    assert styles_user.contrast(p["text"], p["bg"]) >= 4.5 and styles_user.contrast(p["on_accent"], p["accent"]) >= 4.5
    assert tokens["motion"]["shot_len"] == 1.4 and tokens["motion"]["shot_range"] == [0.6, 4.2]
    assert tokens["motion"]["ease_out"] == "expo.out"
    assert tokens["measured"] == paths and "palette.bg" in paths and "motion.shot_len" in paths
    index = (data / "projects" / did / "index.html").read_text(encoding="utf-8")
    assert '"default": "#111111"' in index
    # A washed-out reference: no readable measured text, so text is chosen (and not listed as measured).
    _, grey = styles_user.measured_patch({"palette": ["#808080", "#8a8a8a"]})
    assert "palette.text" not in grey and "palette.accent" not in grey


def test_compare_times_follow_the_starter_scenes(tmp_path: Path) -> None:
    data = tmp_path / "data"
    did = styles_user.create_draft(data, "paper-trail", "x")["id"]
    project = data / "projects" / did
    times = analysis.compare_times(project)
    scenes = projects.hosts((project / "index.html").read_text(encoding="utf-8"))
    assert len(times) == analysis.COMPARE_STILLS and times[-1] > 5.5 and times[-1] < scenes[-1]["start"] + scenes[-1]["duration"]
    assert all(t < 9.9 for t in analysis.compare_times(project, reference=10.0))


def _saved_setup(tmp_path: Path, base: str = "moodboard") -> tuple[Path, str]:
    data = tmp_path / "data"
    did = styles_user.create_draft(data, base, "Learned style")["id"]
    video = tmp_path / "clip.mp4"
    video.write_bytes(b"not really a video")
    styles_user.attach_video(data, did, video)
    return data, did


def test_save_names_summary_thumb_and_kept_video(tmp_path: Path) -> None:
    data, did = _saved_setup(tmp_path)
    with pytest.raises(ValueError, match="already a style called"):
        styles_user.save(data, did, "paper TRAIL")  # a built-in's name, any case
    saved = styles_user.save(data, did, "Night Ink", keep_video=True)
    folder = data / "styles" / saved["id"]
    tokens = json.loads((folder / "tokens.json").read_text(encoding="utf-8"))
    base = json.loads((projects.app_root() / "styles" / "moodboard" / "tokens.json").read_text(encoding="utf-8"))
    assert tokens["summary"] != base["summary"] and "Learned from a video" in tokens["summary"]
    assert (folder / "thumb.png").read_bytes().startswith(b"\x89PNG")
    assert saved["keptVideo"] and (folder / "reference" / "source.mp4").is_file()
    assert not (data / "references" / did).exists()  # nothing left hidden in references/
    other = styles_user.create_draft(data, "moodboard", "Second")["id"]
    with pytest.raises(ValueError, match="already a style called"):
        styles_user.save(data, other, "night ink")
    styles_user.delete_style(data, saved["id"])
    assert not folder.exists()
    styles.USER_DIR.clear()


def test_blank_style_saves_as_custom_and_saves_one_at_a_time(tmp_path: Path) -> None:
    data = tmp_path / "data"
    did = styles_user.create_draft(data, "", "New style")["id"]
    (data / "projects" / did / ".saving").touch()
    with pytest.raises(ValueError, match="already being saved"):
        styles_user.save(data, did, "Plain Slate")
    (data / "projects" / did / ".saving").unlink()
    saved = styles_user.save(data, did, "Plain Slate")
    assert saved["source"] == "custom" and not (data / "projects" / did / ".saving").exists()
    styles.USER_DIR.clear()


def test_save_waits_for_compare(tmp_path: Path) -> None:
    from backend import job_files

    data, did = _saved_setup(tmp_path)
    job_files.submit(data / "projects" / did, "style_compare", {})
    with pytest.raises(ValueError, match="Compare is still running"):
        styles_user.save(data, did, "Quiet Grid")
    styles.USER_DIR.clear()


def test_drafts_list_and_discard_route(ctx) -> None:
    import asyncio

    from fakehost import FakeRequest

    from backend import _host, job_files, learn_routes, paths

    _host.bind(ctx)
    data = paths.data()
    keep, gone = (styles_user.create_draft(data, "moodboard", t)["id"] for t in ("Keep me", "Throw me"))
    video = data.parent / "clip.mp4"
    video.write_bytes(b"x")
    styles_user.attach_video(data, gone, video)
    saved = styles_user.create_draft(data, "moodboard", "Saved one")["id"]
    styles_user.save(data, saved, "Saved Look")
    styles.USER_DIR.clear()

    listed = json.loads(asyncio.run(learn_routes.list_drafts(FakeRequest(), ctx)).text)["drafts"]
    assert {d["id"] for d in listed} == {keep, gone}
    assert next(d for d in listed if d["id"] == gone)["hasVideo"] is True

    def discard(did: str) -> Any:
        return asyncio.run(learn_routes.discard(FakeRequest({"draft_id": did}), ctx))

    ctx.owner = False
    assert discard(gone).status == 403
    ctx.owner = True
    job = job_files.submit(data / "projects" / gone, "style_analyze", {})
    assert discard(gone).status == 409
    job_files.request_path(data / "projects" / gone, job).unlink()
    assert discard(gone).status == 200
    assert not (data / "projects" / gone).exists() and not (data / "references" / gone).exists()
    assert discard(gone).status == 404
    project = projects.create(data / "projects", "A real video", "16:9", "moodboard")["id"]
    assert discard(project).status == 404 and (data / "projects" / project).is_dir()  # only drafts
    styles.USER_DIR.clear()


def test_a_running_job_is_reused(ctx, app_root: Path) -> None:
    import importlib.util

    from backend import _host, job_files, learn_routes, paths

    _host.bind(ctx)
    data = paths.data()
    did = styles_user.create_draft(data, "moodboard", "x")["id"]
    project = data / "projects" / did
    first = learn_routes._start(project, "style_analyze")  # noqa: SLF001
    assert learn_routes._start(project, "style_analyze") == first  # noqa: SLF001

    spec = importlib.util.spec_from_file_location("mc_server_learn", app_root / "mcp" / "server.py")
    assert spec and spec.loader
    server = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(server)
    server.WAIT = 0.3
    state = server._style_job(project, "style_analyze", {})  # noqa: SLF001
    assert state["id"] == first
    assert len([j for j in job_files.list_jobs(project) if j.get("kind") == "style_analyze"]) == 1
    with pytest.raises(server.ToolError, match="no reference video"):
        server.t_style_compare(server.Context(data), {"draft": did})
    styles.USER_DIR.clear()


class _Part:
    name = "video"
    filename = "clip.mp4"

    def __init__(self, chunks: list[bytes], fail: BaseException | None = None) -> None:
        self.chunks, self.fail = chunks, fail

    async def read_chunk(self, size: int) -> bytes:  # noqa: ARG002
        if self.chunks:
            return self.chunks.pop(0)
        if self.fail:
            raise self.fail
        return b""


class _Upload:
    content_type = "multipart/form-data"
    match_info: dict[str, str] = {}

    def __init__(self, part: _Part) -> None:
        self.part = part

    async def multipart(self) -> "_Upload":
        return self

    async def next(self) -> _Part:
        return self.part


def test_failed_uploads_leave_nothing_behind(ctx, monkeypatch) -> None:
    import asyncio

    from backend import _host, learn_routes, paths

    _host.bind(ctx)
    data = paths.data()
    monkeypatch.setattr(styles_user, "MAX_VIDEO", 10)
    too_big = asyncio.run(learn_routes.drop(_Upload(_Part([b"123456", b"7890123"])), ctx))
    assert too_big.status == 413
    reset = asyncio.run(learn_routes.drop(_Upload(_Part([b"123"], ConnectionResetError())), ctx))
    assert reset.status == 400
    with pytest.raises(asyncio.CancelledError):  # the page went away: aiohttp cancels the handler
        asyncio.run(learn_routes.drop(_Upload(_Part([b"123"], asyncio.CancelledError())), ctx))
    assert styles_user.list_drafts(data) == []
    assert not list((data / "projects").glob("*/project.json"))
    assert not list((data / "references").rglob("*"))
    styles.USER_DIR.clear()
