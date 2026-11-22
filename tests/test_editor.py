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

from backend import _host, editor, editor_routes, job_files, project_jobs, report, routes, safe_path, timeline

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
