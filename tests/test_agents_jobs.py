"""Spec 02: path containment, the request-file job flow, project create, the tool server."""

from __future__ import annotations

import json
import os
import subprocess
import sys
import threading
import time
from pathlib import Path
from typing import Any

import pytest

from backend import job_files, procs, projects, runner, safe_path

# ── path containment ────────────────────────────────────────────────────────


@pytest.mark.parametrize(
    "rel",
    ["", "  ", "/etc/passwd", "../x", "a/../../x", "a/../..", "C:\\x", "c:x", "\\\\host\\share\\x",
     "//host/share", "a\\..\\..\\x", "x\x00y"],
)
def test_paths_that_leave_the_project_are_refused(tmp_path: Path, rel: str) -> None:
    with pytest.raises(safe_path.PathRefused):
        safe_path.inside(tmp_path, rel)


def test_paths_inside_pass(tmp_path: Path) -> None:
    assert safe_path.inside(tmp_path, "compositions/a.html") == tmp_path.resolve() / "compositions" / "a.html"
    assert safe_path.inside(tmp_path, "./a/./b.html") == tmp_path.resolve() / "a" / "b.html"


@pytest.mark.skipif(sys.platform.startswith("win"), reason="symlinks need admin on Windows")
def test_a_symlink_out_of_the_project_is_refused(tmp_path: Path) -> None:
    project, outside = tmp_path / "p", tmp_path / "outside"
    project.mkdir()
    outside.mkdir()
    (project / "link").symlink_to(outside, target_is_directory=True)
    with pytest.raises(safe_path.PathRefused):
        safe_path.inside(project, "link/x.html")


@pytest.mark.parametrize("rel", ["project.json", "jobs/x.request.json", "renders/001.mp4", ".changed"])
def test_app_owned_files_are_not_writable(tmp_path: Path, rel: str) -> None:
    with pytest.raises(safe_path.PathRefused):
        safe_path.writable(tmp_path, rel)


@pytest.mark.parametrize("pid", ["", "../x", "A", "a/b", "x" * 80, ".hidden"])
def test_bad_project_ids_are_refused(tmp_path: Path, pid: str) -> None:
    with pytest.raises(safe_path.PathRefused):
        safe_path.project_dir(tmp_path, pid)


# ── a tiny style so project_create runs without spec 05's presets ───────────


@pytest.fixture
def app(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    root = tmp_path / "app"
    starter = root / "styles" / "tiny" / "starter"
    (starter / "compositions").mkdir(parents=True)
    (root / "styles" / "tiny" / "tokens.json").write_text(json.dumps({
        "id": "tiny", "name": "Tiny", "summary": "A test style",
        "type": {"sizes": {"9:16": {"display": 90, "margin": 80}}},
        "fonts": [{"family": "T", "file": "T/T.woff2"}],
    }), encoding="utf-8")
    (starter / "index.html").write_text(
        "<html data-composition-variables='[{\"id\": \"mc-size-display\", \"type\": \"number\", \"default\": 108},"
        " {\"id\": \"mc-margin\", \"type\": \"number\", \"default\": 132}]'>\n"
        '<meta name="viewport" content="width=1920, height=1080" />\n'
        '<div id="root" data-composition-id="main" data-start="0" data-duration="4" data-width="1920" '
        'data-height="1080">\n'
        '  <div id="a" data-composition-id="a" data-composition-src="compositions/a.html" data-start="0" '
        'data-duration="4" data-track-index="1" data-width="1920" data-height="1080"></div>\n'
        "</div><script>const DUR = 4;</script></html>\n", encoding="utf-8")
    (starter / "compositions" / "a.html").write_text("<template>a</template>", encoding="utf-8")
    (root / "samples" / "hello" / "assets").mkdir(parents=True)
    (root / "samples" / "hello" / "assets" / "gsap.min.js").write_text("//gsap", encoding="utf-8")
    (root / "fonts" / "T").mkdir(parents=True)
    (root / "fonts" / "T" / "T.woff2").write_bytes(b"font")
    block = root / "blocks" / "card"
    block.mkdir(parents=True)
    (block / "block.json").write_text(json.dumps({
        "name": "card", "use": "A card", "prefix": "mcb-card", "duration": 3,
        "params": [{"id": "headline", "type": "string", "default": "Hi"}],
    }), encoding="utf-8")
    (block / "block.html").write_text(
        '<template><div id="root" data-composition-id="mcb-card" data-width="1920" data-height="1080">'
        '<div id="mcb-card-stage" class="clip" data-start="0" data-duration="3"></div></div>'
        '<script>window.__timelines["mcb-card"] = 1;</script></template>', encoding="utf-8")
    monkeypatch.setattr(projects, "app_root", lambda: root)
    return root


def test_project_create_makes_the_folder(app: Path, tmp_path: Path) -> None:
    data = projects.create(tmp_path / "projects", "My first video!", "9:16", "tiny")
    project = tmp_path / "projects" / data["id"]
    for name in ("project.json", "brief.md", "storyboard.md", "index.html", "notes.json",
                 "assets/gsap.min.js", "assets/fonts/T.woff2", "compositions/a.html"):
        assert (project / name).is_file(), name
    for name in ("audio", "jobs", "renders"):
        assert (project / name).is_dir(), name
    assert data["id"].startswith("my-first-video-") and data["ratio"] == "9:16"
    html = (project / "index.html").read_text(encoding="utf-8")
    assert 'data-width="1080" data-height="1920"' in html and "width=1080, height=1920" in html
    assert '"default": 90' in html and '"default": 80' in html
    assert projects.list_all(tmp_path / "projects")[0]["id"] == data["id"]


def test_project_by_chat_finds_the_linked_project(app: Path, tmp_path: Path) -> None:
    root = tmp_path / "projects"
    data = projects.create(root, "Chat video", "16:9", "tiny")
    assert projects.by_chat(root, "chat:1") is None
    projects.set_chat(root, data["id"], "chat:1")
    assert projects.by_chat(root, "chat:1")["project"]["id"] == data["id"]
    with pytest.raises(ValueError):
        projects.by_chat(root, "../x")


def test_project_create_refuses_bad_input(app: Path, tmp_path: Path) -> None:
    with pytest.raises(ValueError):
        projects.create(tmp_path, "", "16:9", "tiny")
    with pytest.raises(ValueError):
        projects.create(tmp_path, "x", "3:2", "tiny")
    with pytest.raises(ValueError):
        projects.create(tmp_path, "x", "16:9", "../tiny")


def test_block_add_mounts_a_scene(app: Path, tmp_path: Path) -> None:
    from backend import blocks

    data = projects.create(tmp_path / "projects", "Blocks", "16:9", "tiny")
    project = tmp_path / "projects" / data["id"]
    out = blocks.add(app, project, "card", "intro", 4, 5, {"headline": "It's here", "nope": 1})
    assert out["ignoredParams"] == ["nope"] and out["totalDuration"] == 9
    scene = (project / "compositions" / "intro.html").read_text(encoding="utf-8")
    assert "mcb-card" not in scene and 'id="intro-stage" class="clip" data-start="0" data-duration="5"' in scene
    html = (project / "index.html").read_text(encoding="utf-8")
    assert [h["id"] for h in projects.hosts(html)] == ["a", "intro"]
    assert "It&#39;s here" in html and "const DUR = 9;" in html
    with pytest.raises(ValueError):
        blocks.add(app, project, "card", "intro", 9)


# ── job flow ────────────────────────────────────────────────────────────────


def _project(tmp_path: Path, name: str = "p-1") -> Path:
    project = tmp_path / "projects" / name
    (project / "jobs").mkdir(parents=True)
    (project / "project.json").write_text("{}", encoding="utf-8")
    return project


def test_a_request_runs_to_done(tmp_path: Path) -> None:
    project = _project(tmp_path)

    def work(job: runner.Job) -> dict[str, Any]:
        job.progress(0.5, "half")
        return {"value": job.args["x"] * 2, "message": "ok"}

    r = runner.Runner(lambda: tmp_path / "projects", {"double": (work, "quick")})
    job_id = job_files.submit(project, "double", {"x": 21})
    assert job_files.read(project, job_id)["state"] == "queued"
    r.scan()
    job = r._lanes["quick"].get_nowait()
    assert job is not None
    r.run(job)
    state = job_files.read(project, job_id)
    assert state["state"] == "done" and state["result"]["value"] == 42 and state["message"] == "ok"
    assert not job_files.request_path(project, job_id).exists()
    r.scan()
    assert r._lanes["quick"].empty()  # not picked up twice


def test_failures_and_unknown_kinds_end_failed(tmp_path: Path) -> None:
    project = _project(tmp_path)

    def boom(job: runner.Job) -> dict[str, Any]:
        raise ValueError("bad input")

    r = runner.Runner(lambda: tmp_path / "projects", {"boom": (boom, "quick")})
    unknown = job_files.submit(project, "nope")
    failing = job_files.submit(project, "boom")
    r.scan()
    assert job_files.read(project, unknown)["state"] == "failed"
    job = r._lanes["quick"].get_nowait()
    assert job is not None
    r.run(job)
    assert job_files.read(project, failing)["message"] == "bad input"


def test_cancel_before_start_and_while_running(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    project = _project(tmp_path)
    started = threading.Event()
    stop = threading.Event()

    def slow(job: runner.Job) -> dict[str, Any]:
        started.set()
        if not stop.wait(5):
            raise AssertionError("never cancelled")
        raise procs.Cancelled(job.key)

    monkeypatch.setattr(procs, "cancel", lambda key: stop.set() or True)
    r = runner.Runner(lambda: tmp_path / "projects", {"slow": (slow, "render")}, poll=0.05)
    early = job_files.submit(project, "slow")
    job_files.cancel(project, early)
    r.start()
    try:
        deadline = time.monotonic() + 5
        while job_files.read(project, early)["state"] != "cancelled" and time.monotonic() < deadline:
            time.sleep(0.05)
        assert job_files.read(project, early)["message"] == "Cancelled before it started"
        late = job_files.submit(project, "slow")
        assert started.wait(5)
        job_files.cancel(project, late)
        while job_files.read(project, late)["state"] != "cancelled" and time.monotonic() < deadline:
            time.sleep(0.05)
        assert job_files.read(project, late)["state"] == "cancelled"
    finally:
        r.stop()


def test_one_render_at_a_time(tmp_path: Path) -> None:
    project = _project(tmp_path)
    live, peak, lock = [0], [0], threading.Lock()

    def render(job: runner.Job) -> dict[str, Any]:
        with lock:
            live[0] += 1
            peak[0] = max(peak[0], live[0])
        time.sleep(0.15)
        with lock:
            live[0] -= 1
        return {}

    r = runner.Runner(lambda: tmp_path / "projects", {"render": (render, "render")}, poll=0.02)
    ids = [job_files.submit(project, "render") for _ in range(3)]
    r.start()
    try:
        for job_id in ids:
            assert job_files.wait(project, job_id, 5)["state"] == "done"
    finally:
        r.stop()
    assert peak[0] == 1


def test_restart_marks_running_jobs_failed(tmp_path: Path) -> None:
    project = _project(tmp_path)
    job_id = job_files.submit(project, "render")
    job_files.write_json(job_files.state_path(project, job_id), {"id": job_id, "kind": "render", "state": "running"})
    fresh = job_files.submit(project, "render")
    assert runner.sweep(tmp_path / "projects") == 1
    state = job_files.read(project, job_id)
    assert state["state"] == "failed" and state["message"] == runner.RESTART_MESSAGE
    assert not job_files.request_path(project, job_id).exists()
    assert job_files.read(project, fresh)["state"] == "queued"  # never picked up: left alone


# ── the tool server ─────────────────────────────────────────────────────────


def test_tool_server_lists_every_declared_tool_over_stdio(app_root: Path, tmp_path: Path) -> None:
    msgs = [
        {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2025-06-18"}},
        {"jsonrpc": "2.0", "method": "notifications/initialized"},
        {"jsonrpc": "2.0", "id": 2, "method": "tools/list"},
        {"jsonrpc": "2.0", "id": 3, "method": "tools/call",
         "params": {"name": "file_write", "arguments": {"project": "../x", "path": "a", "text": ""}}},
    ]
    out = subprocess.run(
        [sys.executable, "-I", str(app_root / "mcp" / "server.py"), "--data", str(tmp_path)],
        input="".join(json.dumps(m) + "\n" for m in msgs), capture_output=True, text=True, timeout=30,
        env={**os.environ, "PYTHONPATH": ""}, check=True,
    ).stdout
    replies = [json.loads(line) for line in out.splitlines()]
    assert [r["id"] for r in replies] == [1, 2, 3]
    assert replies[0]["result"]["serverInfo"]["name"] == "motioncut"
    names = {f"@motioncut/{t['name']}" for t in replies[1]["result"]["tools"]}
    manifest = json.loads((app_root / "app.json").read_text(encoding="utf-8"))
    assert names == set(manifest["permissions"]["mcpTools"])
    assert replies[2]["result"]["isError"] is True
