"""Spec 03 backend: file routes, variables, scenes, text, timeline wrapper, undo, notes, render options, report."""

from __future__ import annotations

import asyncio
import base64
import json
from pathlib import Path
from typing import Any

import pytest
from aiohttp import web
from fakehost import FakeRequest, FakeScrub

from backend import _host, editor, editor_routes, job_files, project_jobs, report, routes, runner, safe_path, timeline

INDEX = """<html data-composition-variables='[
  {"id": "mc-bg", "type": "color", "label": "Colour: bg", "default": "#ffffff"},
  {"id": "mc-size-title", "type": "number", "label": "Title", "default": 64}
]'>
<div id="root" data-composition-id="main" data-start="0" data-duration="6" data-width="1920" data-height="1080">
  <h1 id="title">Hello</h1>
  <div id="a" data-composition-id="a" data-composition-src="compositions/a.html" data-start="0" data-duration="2" data-track-index="1" data-width="1920" data-height="1080"></div>
  <div id="b" data-composition-id="b" data-composition-src="compositions/b.html" data-start="2" data-duration="4" data-track-index="1" data-width="1920" data-height="1080"></div>
</div></html>
"""


@pytest.fixture
def project(ctx: Any) -> Path:
    ctx.scrub = FakeScrub()
    _host.bind(ctx)
    p = Path(ctx.data_dir) / "projects" / "demo-1234"
    (p / "compositions").mkdir(parents=True)
    (p / "assets").mkdir()
    (p / "jobs").mkdir()
    (p / "index.html").write_text(INDEX, encoding="utf-8")
    (p / "compositions" / "a.html").write_text("<template><p id=\"cap\">Hi SECRET</p></template>", encoding="utf-8")
    (p / "compositions" / "b.html").write_text("<template>b</template>", encoding="utf-8")
    (p / "assets" / "x.png").write_bytes(b"\x89PNG\r\n")
    job_files.write_json(p / "project.json", {"id": "demo-1234", "ratio": "16:9"})
    job_files.write_json(p / "notes.json", {"notes": []})
    return p


def call(handler: Any, ctx: Any, body: Any = None, **match: str) -> Any:
    return asyncio.run(handler(FakeRequest({"project_id": "demo-1234", **match}, body), ctx))


def answer(resp: Any) -> Any:
    return json.loads(resp.text)


# ── routes table ────────────────────────────────────────────────────────────


def test_editor_routes_are_registered_and_unique() -> None:
    paths = [(m, p) for m, p, _ in routes.ROUTES]
    assert len(paths) == len(set(paths))
    assert ("GET", "/projects/{project_id}/files/{p1}/{p2}/{p3}/{p4}/{p5}/{p6}") in paths
    assert all(p.startswith(("/player", "/projects/{project_id}/")) for _, p, _ in editor_routes.ROUTES)


# ── file serving ────────────────────────────────────────────────────────────


def test_files_serve_scrubbed_html_with_csp(ctx: Any, project: Path) -> None:
    resp = call(editor_routes.serve_file, ctx, p1="compositions", p2="a.html")
    assert resp.status == 200
    assert "[REDACTED]" in resp.text and "SECRET" not in resp.text
    assert "script-src 'self'" in resp.headers["Content-Security-Policy"]
    binary = call(editor_routes.serve_file, ctx, p1="assets", p2="x.png")
    assert isinstance(binary, web.FileResponse)
    root = call(editor_routes.serve_file, ctx, p1="index.html").text
    assert root.startswith(editor_routes.TIMELINES_SHIM) and "<html" in root
    assert editor_routes.TIMELINES_SHIM not in resp.text


@pytest.mark.parametrize("parts", [["..", "x"], ["jobs", "a.json"], [".undo", "index.html"], ["nope.html"]])
def test_files_outside_or_hidden_are_refused(ctx: Any, project: Path, parts: list[str]) -> None:
    resp = call(editor_routes.serve_file, ctx, **{f"p{i + 1}": s for i, s in enumerate(parts)})
    assert resp.status == 404
    with pytest.raises(safe_path.PathRefused):
        editor.file_for(project, list("abcdefg"))


def test_owner_gate_on_mutations(ctx: Any, project: Path) -> None:
    ctx.owner = False
    resp = call(editor_routes.put_variables, ctx, {"values": {"mc-bg": "#000000"}})
    assert resp.status == 403
    assert "#ffffff" in (project / "index.html").read_text(encoding="utf-8")


# ── variables, scenes, text, undo ───────────────────────────────────────────


def test_variable_edit_changes_one_place_and_undoes(ctx: Any, project: Path) -> None:
    resp = call(editor_routes.put_variables, ctx, {"values": {"mc-bg": "#112233", "mc-size-title": 80}})
    assert resp.status == 200
    got = {v["id"]: v["default"] for v in editor.variables(project)}
    assert got == {"mc-bg": "#112233", "mc-size-title": 80}
    assert (project / ".changed").read_text() == "1"
    assert call(editor_routes.put_variables, ctx, {"values": {"mc-bg": "red"}}).status == 400
    assert call(editor_routes.put_variables, ctx, {"values": {"nope": 1}}).status == 400
    assert answer(call(editor_routes.post_undo, ctx))["undone"] == "variables"
    assert project.joinpath("index.html").read_text(encoding="utf-8") == INDEX


def test_undo_refuses_after_an_agent_edit(ctx: Any, project: Path) -> None:
    editor.set_variables(project, {"mc-bg": "#000000"})
    (project / "compositions" / "b.html").write_text("<template>agent</template>", encoding="utf-8")
    assert call(editor_routes.post_undo, ctx).status == 409
    assert "agent" in (project / "compositions" / "b.html").read_text(encoding="utf-8")


def test_undo_info_goes_away_once_the_files_change(project: Path) -> None:
    editor.set_variables(project, {"mc-bg": "#000000"})
    assert editor.undo_info(project)["what"] == "variables"
    (project / "compositions" / "b.html").write_text("<template>agent</template>", encoding="utf-8")
    assert editor.undo_info(project) is None


def test_a_failed_edit_only_puts_back_its_own_files(project: Path) -> None:
    with pytest.raises(ValueError):
        with editor.edit(project, "text of #cap", files=["compositions/a.html"]):
            (project / "compositions" / "a.html").write_text("half written", encoding="utf-8")
            (project / "compositions" / "b.html").write_text("<template>agent</template>", encoding="utf-8")
            raise ValueError("node failed")
    assert "SECRET" in (project / "compositions" / "a.html").read_text(encoding="utf-8")
    assert "agent" in (project / "compositions" / "b.html").read_text(encoding="utf-8")
    assert not list(project.glob(".undo*"))


def test_undo_restores_only_the_files_the_edit_wrote(ctx: Any, project: Path) -> None:
    with editor.edit(project, "text of #cap", files=["compositions/a.html"]):
        (project / "compositions" / "a.html").write_text("edited", encoding="utf-8")
        (project / "compositions" / "b.html").write_text("<template>agent</template>", encoding="utf-8")
    assert answer(call(editor_routes.post_undo, ctx))["undone"] == "text of #cap"
    assert "SECRET" in (project / "compositions" / "a.html").read_text(encoding="utf-8")
    assert "agent" in (project / "compositions" / "b.html").read_text(encoding="utf-8")


def test_a_busy_file_is_a_clean_refusal(ctx: Any, project: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    def busy(*a: Any, **k: Any) -> None:
        raise OSError("locked")

    monkeypatch.setattr(editor, "set_variables", busy)
    resp = call(editor_routes.put_variables, ctx, {"values": {"mc-bg": "#112233"}})
    assert resp.status == 409 and answer(resp)["code"] == "busy"


def test_scene_reorder_rewrites_starts(ctx: Any, project: Path) -> None:
    scenes = answer(call(editor_routes.put_scene_order, ctx, {"order": ["b", "a"]}))["scenes"]
    assert [(s["id"], s["start"], s["duration"]) for s in scenes] == [("b", 0, 4), ("a", 4, 2)]
    assert call(editor_routes.put_scene_order, ctx, {"order": ["a"]}).status == 400


def test_scene_reorder_keeps_overlay_tracks(ctx: Any, project: Path) -> None:
    caps = ('<div id="caps" data-composition-src="compositions/b.html" data-track-kind="captions" '
            'data-start="0" data-duration="6"></div>\n</div></html>')
    index = project / "index.html"
    index.write_text(index.read_text(encoding="utf-8").replace("</div></html>", caps), encoding="utf-8")
    scenes = answer(call(editor_routes.put_scene_order, ctx, {"order": ["b", "a"]}))["scenes"]
    assert [(s["id"], s["start"]) for s in scenes] == [("b", 0), ("a", 4), ("caps", 0)]


def test_text_edit_escapes(ctx: Any, project: Path) -> None:
    ok = call(editor_routes.put_text, ctx, {"file": "compositions/a.html", "id": "cap", "text": "a <b> & c"})
    assert ok.status == 200
    assert "a &lt;b&gt; &amp; c" in (project / "compositions" / "a.html").read_text(encoding="utf-8")
    assert call(editor_routes.put_text, ctx, {"file": "../x.html", "id": "cap", "text": "x"}).status == 400


# ── timeline wrapper (HyperFrames faked) ────────────────────────────────────

TIMELINE_JSON = {"timeline": {"duration": 6, "tracks": [{"kind": "graphics", "rows": [
    {"id": "title", "ref": "#title", "kind": "h1", "start": 0, "duration": 6, "end": 6, "file": "index.html",
     "trackIndex": 0, "lanes": []}]}]}}


def test_timeline_read_and_edit(ctx: Any, project: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    calls: list[list[str]] = []

    def fake_run(tools: Any, args: list[str], **kw: Any) -> str:
        calls.append(args)
        if args[1] == "trim":
            index = project / "index.html"
            index.write_text(index.read_text(encoding="utf-8").replace("Hello", "Trimmed"), encoding="utf-8")
            return "note\n" + json.dumps({"ok": True, "receipt": {}})
        if args[1] == "move":
            return json.dumps({"ok": False, "error": {"message": "move would end at 9", "hint": "earlier"}})
        return json.dumps(TIMELINE_JSON)

    monkeypatch.setattr(timeline, "_tools", lambda: None)
    monkeypatch.setattr(timeline.hf_runner, "run", fake_run)
    got = answer(call(editor_routes.get_timeline, ctx))
    assert got["tracks"][0]["rows"][0]["ref"] == "#title"
    assert got["cuts"] == [2]
    resp = call(editor_routes.post_timeline, ctx, {"op": "trim", "ref": "#title", "duration": 2})
    assert resp.status == 200
    assert calls[-2][:5] == ["timeline", "trim", "#title", "--duration", "2"]
    refused = call(editor_routes.post_timeline, ctx, {"op": "move", "ref": "#title", "time": 9})
    assert refused.status == 400 and "earlier" in answer(refused)["error"]
    assert call(editor_routes.post_timeline, ctx, {"op": "trim", "ref": "--evil"}).status == 400
    call(editor_routes.post_undo, ctx)
    assert "Hello" in (project / "index.html").read_text(encoding="utf-8")


# ── notes ───────────────────────────────────────────────────────────────────


def test_notes_add_send_remove(ctx: Any, project: Path) -> None:
    png = "data:image/png;base64," + base64.b64encode(b"\x89PNG\r\n\x1a\nxx").decode()
    a = answer(call(editor_routes.post_note, ctx, {"time": 65.3, "spot": {"x": 10, "y": 20}, "text": "Bigger",
                                                   "still": png}))["note"]
    b = answer(call(editor_routes.post_note, ctx, {"time": 1, "spot": {"x": 50, "y": 50},
                                                   "circle": {"x": 50, "y": 50, "r": 8}, "text": "Odd"}))["note"]
    assert (project / a["still"]).is_file() and b["stillJob"]
    assert call(editor_routes.post_note, ctx, {"time": 1, "spot": {"x": 500, "y": 1}, "text": "x"}).status == 400
    sent = answer(call(editor_routes.send_notes, ctx))
    assert "01:05.3" in sent["message"] and f"[{a['id']}]" in sent["message"]
    assert sent["message"].index(b["id"]) < sent["message"].index(a["id"])
    assert sent["stills"] == [a["still"]]
    call(editor_routes.remove_note, ctx, note_id=b["id"])
    assert [n["id"] for n in answer(call(editor_routes.get_notes, ctx))["notes"]] == [a["id"]]


def test_notes_read_fills_stills_from_the_snapshot_result(ctx: Any, project: Path) -> None:
    a = answer(call(editor_routes.post_note, ctx, {"time": 1, "spot": {"x": 5, "y": 5}, "text": "One"}))["note"]
    b = answer(call(editor_routes.post_note, ctx, {"time": 2, "spot": {"x": 5, "y": 5}, "text": "Two"}))["note"]
    got = {n["id"]: n for n in answer(call(editor_routes.get_notes, ctx))["notes"]}
    assert got[a["id"]]["still"] is None and got[a["id"]]["stillJob"] == a["stillJob"]  # still queued
    still = project / "snapshots" / a["stillJob"] / "frame-0001.png"
    still.parent.mkdir(parents=True)
    still.write_bytes(b"\x89PNG\r\n")
    rel = still.relative_to(project).as_posix()
    job_files.write_json(job_files.state_path(project, a["stillJob"]),
                         {"id": a["stillJob"], "state": "done", "result": {"frames": [{"file": rel, "time": 1}]}})
    job_files.write_json(job_files.state_path(project, b["stillJob"]),
                         {"id": b["stillJob"], "state": "failed", "message": "no browser"})
    got = {n["id"]: n for n in answer(call(editor_routes.get_notes, ctx))["notes"]}
    assert got[a["id"]]["still"] == rel
    assert got[b["id"]]["still"] is None and got[b["id"]]["stillJob"] is None  # stops waiting


def test_send_names_the_project_and_skips_odd_notes(ctx: Any, project: Path) -> None:
    job_files.write_json(project / "project.json", {"id": "demo-1234", "title": "Launch", "ratio": "16:9"})
    job_files.write_json(project / "notes.json", {"notes": [
        {"text": "no id", "status": "open"},
        {"id": "n-1", "time": "x", "spot": "odd", "text": "Odd", "status": "open"},
    ]})
    sent = answer(call(editor_routes.send_notes, ctx))
    assert 'Project "Launch" (id demo-1234)' in sent["message"] and "[n-1]" in sent["message"]


def test_the_runner_keeps_a_request_args_in_the_job_state(project: Path) -> None:
    r = runner.Runner(lambda: project.parent, {"render": (lambda job: {}, "render")})
    job_id = job_files.submit(project, "render", {"format": "webm", "quality": "high", "fps": 60})
    r.scan()
    assert job_files.read(project, job_id)["args"] == {"format": "webm", "quality": "high", "fps": 60}


# ── render options and report ───────────────────────────────────────────────


def test_render_route_queues_a_job_and_checks_options(ctx: Any, project: Path) -> None:
    job = answer(call(editor_routes.post_render, ctx, {"format": "webm", "quality": "high", "fps": 60}))["job"]
    req = job_files.read_json(job_files.request_path(project, job))
    assert req["kind"] == "render" and req["args"] == {"format": "webm", "quality": "high", "fps": 60}
    for bad in ({"format": "avi"}, {"quality": "best"}, {"fps": 24}):
        assert call(editor_routes.post_render, ctx, bad).status == 400
    assert project_jobs.render_options({}) == ("mp4", "draft", None)


def test_render_numbers_count_every_format(tmp_path: Path) -> None:
    (tmp_path / "001.mp4").touch()
    (tmp_path / "002-frames").mkdir()
    (tmp_path / ".003.part.gif").touch()
    assert project_jobs._next_number(tmp_path) == 3


def _a_render(project: Path, n: int, file: str, fmt: str = "mp4") -> None:
    (project / "renders").mkdir(exist_ok=True)
    job_files.write_json(project / "renders" / f"{n:03d}.report.json", {"n": n, "file": file, "format": fmt})


def test_download_serves_the_render_as_an_attachment(ctx: Any, project: Path) -> None:
    _a_render(project, 3, "renders/003.webm", "webm")
    (project / "renders" / "003.webm").write_bytes(b"webm")
    resp = call(editor_routes.download_render, ctx, n="3")
    assert isinstance(resp, web.FileResponse) and resp._path == (project / "renders" / "003.webm").resolve()
    assert resp.headers["Content-Disposition"] == 'attachment; filename="demo-1234-render-003.webm"'
    assert resp.headers["Content-Type"] == "video/webm" and resp.headers["Cache-Control"] == "no-store"


def test_download_zips_png_frames_and_deletes_the_zip(ctx: Any, project: Path) -> None:
    from aiohttp.test_utils import TestClient, TestServer

    _a_render(project, 2, "renders/002-frames", "png")
    frames = project / "renders" / "002-frames"
    frames.mkdir()
    (frames / "frame-0001.png").write_bytes(b"one")
    (frames / "frame-0002.png").write_bytes(b"two")

    async def go() -> tuple[int, dict[str, str], bytes, Path]:
        sent: list[Path] = []

        async def handler(request: web.Request) -> web.StreamResponse:
            resp = await editor_routes.download_render(request, ctx)
            sent.append(resp.temp_path)
            return resp

        app = web.Application()
        app.router.add_get("/projects/{project_id}/renders/{n}/download", handler)
        async with TestClient(TestServer(app)) as client:
            r = await client.get("/projects/demo-1234/renders/2/download")
            return r.status, dict(r.headers), await r.read(), sent[0]

    status, headers, body, temp = asyncio.run(go())
    assert status == 200 and headers["Content-Type"] == "application/zip"
    assert headers["Content-Disposition"] == 'attachment; filename="demo-1234-render-002-frames.zip"'
    import io
    import zipfile

    with zipfile.ZipFile(io.BytesIO(body)) as zf:
        assert zf.namelist() == ["002-frames/frame-0001.png", "002-frames/frame-0002.png"]
        assert zf.read("002-frames/frame-0002.png") == b"two"
    assert not temp.exists()


def test_download_is_owner_only(ctx: Any, project: Path) -> None:
    _a_render(project, 1, "renders/001.mp4")
    (project / "renders" / "001.mp4").write_bytes(b"x")
    ctx.owner = False
    assert call(editor_routes.download_render, ctx, n="1").status == 403


@pytest.mark.parametrize("file", ["renders/../index.html", "index.html", "../demo-1234/index.html", "/etc/passwd",
                                  "renders/../../demo-1234/project.json", "renders/"])
def test_download_only_serves_files_inside_renders(ctx: Any, project: Path, file: str) -> None:
    _a_render(project, 1, file)
    resp = call(editor_routes.download_render, ctx, n="1")
    assert resp.status in (400, 404) and not isinstance(resp, web.FileResponse)


@pytest.mark.parametrize("n", ["x", "-1", "1234567", "9"])
def test_download_refuses_unknown_renders(ctx: Any, project: Path, n: str) -> None:
    resp = call(editor_routes.download_render, ctx, n=n)
    assert resp.status == 404 and answer(resp)["code"] == "missing"


def test_download_refuses_unknown_projects(ctx: Any, project: Path) -> None:
    resp = asyncio.run(editor_routes.download_render(FakeRequest({"project_id": "../x", "n": "1"}), ctx))
    assert resp.status == 404


FFMPEG_LOG = """\
[freezedetect @ 0x1] lavfi.freezedetect.freeze_start: 2.5
[freezedetect @ 0x1] lavfi.freezedetect.freeze_duration: 1.5
[freezedetect @ 0x1] lavfi.freezedetect.freeze_end: 4
[freezedetect @ 0x1] lavfi.freezedetect.freeze_start: 9
[silencedetect @ 0x2] silence_start: 0
[silencedetect @ 0x2] silence_end: 1.2 | silence_duration: 1.2
[Parsed_volumedetect_1 @ 0x3] mean_volume: -20.1 dB
[Parsed_volumedetect_1 @ 0x3] max_volume: 0.0 dB
"""


def test_report_parses_freezes_silence_and_clipping() -> None:
    got = report.parse_detect(FFMPEG_LOG)
    assert got["frozen"] == [{"start": 2.5, "end": 4.0, "duration": 1.5}, {"start": 9.0, "end": None,
                                                                          "duration": None}]
    assert got["silent"] == [{"start": 0.0, "end": 1.2, "duration": 1.2}]
    assert got["clipped"] is True and got["maxVolumeDb"] == 0.0
    probe = report.probe_summary({"format": {"duration": "3.000000", "size": "48000"},
                                  "streams": [{"codec_type": "video", "width": 1280, "height": 720,
                                               "r_frame_rate": "30/1"}]})
    assert probe == {"duration": 3.0, "sizeBytes": 48000, "width": 1280, "height": 720, "fps": "30/1",
                     "hasAudio": False}


# ── files panel ─────────────────────────────────────────────────────────────


class _FilePart:
    def __init__(self, name: str, filename: str = "", chunks: list[bytes] | None = None, text: str = "") -> None:
        self.name, self.filename, self.chunks, self._text = name, filename, list(chunks or []), text

    async def read_chunk(self, size: int) -> bytes:  # noqa: ARG002
        return self.chunks.pop(0) if self.chunks else b""

    async def text(self) -> str:
        return self._text


class _Form:
    content_type = "multipart/form-data"

    def __init__(self, parts: list[_FilePart]) -> None:
        self.parts = parts
        self.match_info = {"project_id": "demo-1234"}

    async def multipart(self) -> "_Form":
        return self

    async def next(self) -> _FilePart | None:
        return self.parts.pop(0) if self.parts else None


def test_files_list_add_and_remove(ctx: Any, project: Path) -> None:
    (project / "renders").mkdir()
    (project / "renders" / "001.mp4").write_bytes(b"x")
    (project / "renders" / "001.report.json").write_text("{}", encoding="utf-8")
    listed = answer(call(editor_routes.get_files, ctx))
    paths = [f["path"] for f in listed["files"]]
    assert "assets/x.png" in paths and "renders/001.mp4" in paths and "compositions/a.html" in paths
    assert "renders/001.report.json" not in paths and not any(p.startswith("jobs/") for p in paths)

    form = _Form([_FilePart("folder", text="assets/brand"),
                  _FilePart("file", "Team Photo.JPG", [b"\xff\xd8", b"\xff"]),
                  _FilePart("file", "Team Photo.JPG", [b"\xff"])])
    resp = asyncio.run(editor_routes.post_files(form, ctx))
    assert resp.status == 201
    added = [f["path"] for f in answer(resp)["added"]]
    assert added == ["assets/brand/Team-Photo.jpg", "assets/brand/Team-Photo-2.jpg"]
    assert (project / "assets" / "brand" / "Team-Photo.jpg").read_bytes() == b"\xff\xd8\xff"
    assert not list((project / "assets" / "brand").glob(".*.part"))

    # The agent sees what the user added; the stock script and fonts are not offered.
    (project / "assets" / "gsap.min.js").write_text("x", encoding="utf-8")
    from backend import projects
    mine = [a["path"] for a in projects.read(project.parent, project.name)["assets"]]
    assert "assets/brand/Team-Photo.jpg" in mine and "assets/gsap.min.js" not in mine

    bad = asyncio.run(editor_routes.post_files(_Form([_FilePart("file", "run.sh", [b"x"])]), ctx))
    assert bad.status == 400
    out = asyncio.run(editor_routes.post_files(_Form([_FilePart("folder", text="compositions"),
                                                      _FilePart("file", "a.png", [b"x"])]), ctx))
    assert out.status == 400 and not (project / "compositions" / "a.png").exists()

    assert answer(call(editor_routes.remove_file, ctx, {"path": "assets/brand/Team-Photo-2.jpg"}))["removed"]
    assert call(editor_routes.remove_file, ctx, {"path": "compositions/a.html"}).status == 400
    assert call(editor_routes.remove_file, ctx, {"path": "assets/../index.html"}).status == 400
    (project / "compositions" / "b.html").write_text('<template><img src="assets/x.png"></template>', encoding="utf-8")
    used = call(editor_routes.remove_file, ctx, {"path": "assets/x.png"})
    assert used.status == 400 and "compositions/b.html" in answer(used)["error"]


def test_too_big_uploads_leave_nothing(ctx: Any, project: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    from backend import project_files
    monkeypatch.setattr(project_files, "MAX_UPLOAD", 3)
    resp = asyncio.run(editor_routes.post_files(_Form([_FilePart("file", "big.png", [b"12", b"34"])]), ctx))
    assert resp.status == 413
    assert sorted(p.name for p in (project / "assets").iterdir()) == ["x.png"]


def test_drawn_notes_say_where_and_on_what(ctx: Any, project: Path) -> None:
    n = answer(call(editor_routes.post_note, ctx, {"time": 2, "spot": {"x": 10, "y": 20}, "text": "Shorter",
                                                   "stroke": [[10, 20], [30, 25], [40, 35]], "target": "#title"}))["note"]
    assert n["stroke"] == [[10, 20], [30, 25], [40, 35]] and n["target"] == "#title"
    msg = answer(call(editor_routes.send_notes, ctx))["message"]
    assert "marked by hand from 10% to 40% across, 20% to 35% down, on element #title" in msg
    for bad in ({"stroke": [[10, 20]]}, {"stroke": [[10, 200], [1, 1]]}, {"target": "title\"><script>"}):
        assert call(editor_routes.post_note, ctx, {"time": 1, "spot": {"x": 1, "y": 1}, "text": "x", **bad}).status == 400


def test_scene_fields_read_write_and_refuse(ctx: Any, project: Path) -> None:
    (project / "compositions" / "a.html").write_text(
        """<div data-composition-variables='[{"id": "title", "type": "string", "label": "Title", "default": "Hi", "maxLength": 20},"""
        """ {"id": "logo", "type": "string", "label": "Logo", "default": ""}, {"id": "n", "type": "number", "label": "N", "default": 1, "min": 0, "max": 5}]'>"""
        """<h1 data-var-text="title"></h1><img data-var-src="logo"></div>""", encoding="utf-8")
    got = answer(call(editor_routes.get_scene_fields, ctx, scene_id="a"))
    assert [(f["id"], f["value"], f["picture"]) for f in got["fields"]] == [("title", "Hi", False), ("logo", "", True), ("n", 1, False)]
    put = answer(call(editor_routes.put_scene_fields, ctx, {"values": {"title": "Hello", "logo": "assets/x.png", "n": 3}}, scene_id="a"))
    assert [f["value"] for f in put["fields"]] == ["Hello", "assets/x.png", 3]
    index = (project / "index.html").read_text(encoding="utf-8")
    assert """data-variable-values='{"title": "Hello", "logo": "assets/x.png", "n": 3}'""" in index
    assert editor.undo_info(project)["what"] == "a content"
    for bad in ({"title": "x" * 21}, {"logo": "//evil.com/a.png"}, {"logo": "assets/gone.png"}, {"n": 9}, {"zzz": 1}):
        assert call(editor_routes.put_scene_fields, ctx, {"values": bad}, scene_id="a").status == 400
    assert call(editor_routes.get_scene_fields, ctx, scene_id="nope").status == 400
