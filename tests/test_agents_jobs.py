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


# ── asset_fetch and the project folder ──────────────────────────────────────

def _server(app_root: Path) -> Any:
    import importlib.util

    spec = importlib.util.spec_from_file_location("mc_server", app_root / "mcp" / "server.py")
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


@pytest.fixture
def site() -> Any:
    """A local web server: path -> (content type, body)."""
    from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

    files: dict[str, tuple[str, bytes]] = {}

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self) -> None:
            if self.path not in files:
                self.send_error(404)
                return
            kind, body = files[self.path]
            self.send_response(200)
            self.send_header("Content-Type", kind)
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, *args: Any) -> None:
            pass

    httpd = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    yield files, f"http://127.0.0.1:{httpd.server_address[1]}"
    httpd.shutdown()
    httpd.server_close()


def _tool(server: Any, ctx: Any, name: str, args: dict[str, Any]) -> Any:
    content = server.TOOLS[name][2](ctx, args)
    body = content[0]["text"]
    try:
        return json.loads(body)
    except json.JSONDecodeError:
        return body


def test_project_answers_carry_the_real_folder(app: Path, app_root: Path, tmp_path: Path) -> None:
    server = _server(app_root)
    ctx = server.Context(tmp_path / "data")
    made = _tool(server, ctx, "project_create", {"title": "Logo test", "style": "tiny"})
    folder = Path(made["folder"])
    assert folder == (tmp_path / "data" / "projects" / made["project"]) and (folder / "storyboard.md").is_file()
    assert _tool(server, ctx, "project_read", {"project": made["project"]})["folder"] == made["folder"]


def test_asset_fetch_saves_images_into_assets(app: Path, app_root: Path, tmp_path: Path, site: Any) -> None:
    files, base = site
    png = b"\x89PNG\r\n\x1a\n" + b"0" * 64
    files["/brand/Logo%20Mark.png"] = ("image/png", png)
    files["/raw/mark.svg"] = ("text/plain", b'<svg xmlns="http://www.w3.org/2000/svg"></svg>')
    server = _server(app_root)
    ctx = server.Context(tmp_path / "data")
    pid = _tool(server, ctx, "project_create", {"title": "Logo test", "style": "tiny"})["project"]
    project = tmp_path / "data" / "projects" / pid

    got = _tool(server, ctx, "asset_fetch", {"project": pid, "url": base + "/brand/Logo%20Mark.png"})
    assert got["saved"] == "assets/logo-mark.png" and (project / got["saved"]).read_bytes() == png
    named = _tool(server, ctx, "asset_fetch", {"project": pid, "url": base + "/raw/mark.svg", "name": "kiro-crew-logo"})
    assert named["saved"] == "assets/kiro-crew-logo.svg"


@pytest.mark.parametrize(("url", "kind", "body", "says"), [
    ("file:///etc/passwd", "", b"", "http(s)"),
    ("/page", "text/html", b"<html><body>a page</body></html>", "not an image"),
    ("/gone", "", b"", "404"),
])
def test_asset_fetch_refuses_what_a_video_cannot_use(
    app: Path, app_root: Path, tmp_path: Path, site: Any, url: str, kind: str, body: bytes, says: str,
) -> None:
    files, base = site
    if kind:
        files[url] = (kind, body)
    server = _server(app_root)
    ctx = server.Context(tmp_path / "data")
    pid = _tool(server, ctx, "project_create", {"title": "Logo test", "style": "tiny"})["project"]
    with pytest.raises(server.ToolError, match=says.replace("(", r"\(").replace(")", r"\)")):
        _tool(server, ctx, "asset_fetch", {"project": pid, "url": url if url.startswith("file") else base + url})


# ── deleting a project ──────────────────────────────────────────────────────

def test_remove_moves_the_project_to_the_bin(app: Path, tmp_path: Path) -> None:
    from datetime import datetime, timezone

    root = tmp_path / "data" / "projects"
    pid = projects.create(root, "Old teaser", "16:9", "tiny")["id"]
    when = datetime(2026, 11, 23, 16, 40, tzinfo=timezone.utc)
    out = projects.remove(root, pid, now=when)
    assert out == {"deleted": pid, "bin": f"{pid}-20261123T164000Z", "days": projects.BIN_DAYS}
    assert not (root / pid).exists() and projects.list_all(root) == []
    assert (tmp_path / "data" / "deleted-projects" / out["bin"] / "project.json").is_file()
    with pytest.raises(safe_path.PathRefused):
        projects.remove(root, pid)


def test_remove_refuses_while_a_job_runs(app: Path, tmp_path: Path) -> None:
    root = tmp_path / "data" / "projects"
    pid = projects.create(root, "Busy", "16:9", "tiny")["id"]
    job_id = job_files.submit(root / pid, "render", {})
    with pytest.raises(RuntimeError, match="render is still running"):
        projects.remove(root, pid)
    assert (root / pid / "project.json").is_file()
    job_files.write_json(job_files.jobs_dir(root / pid) / f"{job_id}.json", {"id": job_id, "state": "done"})
    (job_files.jobs_dir(root / pid) / f"{job_id}.request.json").unlink(missing_ok=True)
    projects.remove(root, pid)


def test_remove_clears_bin_entries_past_their_days(app: Path, tmp_path: Path) -> None:
    from datetime import datetime, timezone

    root = tmp_path / "data" / "projects"
    old = projects.remove(root, projects.create(root, "Old", "16:9", "tiny")["id"],
                          now=datetime(2026, 9, 1, tzinfo=timezone.utc))["bin"]
    keep = projects.bin_dir(root) / "notes-i-made"
    keep.mkdir()
    new = projects.remove(root, projects.create(root, "New", "16:9", "tiny")["id"],
                          now=datetime(2026, 11, 23, tzinfo=timezone.utc))["bin"]
    left = sorted(p.name for p in projects.bin_dir(root).iterdir())
    assert old not in left and new in left and "notes-i-made" in left


def test_delete_route_needs_the_owner_and_answers_404_and_409(app: Path, ctx: Any) -> None:
    import asyncio

    from fakehost import FakeRequest

    from backend import _host, paths, project_routes

    _host.bind(ctx)
    root = paths.projects_dir()
    pid = projects.create(root, "Route test", "16:9", "tiny")["id"]

    def delete(project_id: str) -> Any:
        return asyncio.run(project_routes.delete_project(FakeRequest({"project_id": project_id}, None), ctx))

    ctx.owner = False
    assert delete(pid).status == 403 and (root / pid).is_dir()
    ctx.owner = True
    assert delete("no-such-project").status == 404
    job_files.submit(root / pid, "check", {})
    busy = delete(pid)
    assert busy.status == 409 and json.loads(busy.text)["code"] == "busy"
    for req in job_files.jobs_dir(root / pid).glob("*.request.json"):
        req.unlink()
    done = delete(pid)
    assert done.status == 200 and json.loads(done.text)["deleted"] == pid and not (root / pid).exists()
    assert ("DELETE", "/projects/{project_id}") in {(m, p) for m, p, _ in project_routes.ROUTES}


# ── review fixes: markup, paths, locks, jobs, tools ─────────────────────────


def test_a_param_with_angle_brackets_keeps_its_scene(app: Path, tmp_path: Path) -> None:
    from backend import blocks

    project = tmp_path / "projects" / projects.create(tmp_path / "projects", "Gt", "16:9", "tiny")["id"]
    blocks.add(app, project, "card", "rev", 4, 3, {"headline": "Revenue > $1M <b>"})
    blocks.add(app, project, "card", "next", 7, 2, {"headline": "after"})
    html = (project / "index.html").read_text(encoding="utf-8")
    assert "Revenue &gt; $1M &lt;b&gt;" in html and "Revenue >" not in html
    assert [h["id"] for h in projects.hosts(html)] == ["a", "rev", "next"]
    assert projects.duration(project) == 9 and "const DUR = 9;" in html


def test_tags_with_a_quoted_angle_bracket_are_read_whole() -> None:
    html = ('<div id="root" data-note="a > b" data-duration="6">\n'
            '<div id="x" data-composition-src="compositions/x.html" data-variable-values=\'{"t": "1 > 0"}\' '
            'data-start="0" data-duration="6"></div></div>')
    assert projects.hosts(html) == [{"id": "x", "src": "compositions/x.html", "start": 0.0, "duration": 6.0}]
    assert projects.set_duration(html, 8).count('data-duration="8"') == 1


def test_duration_falls_back_to_the_scenes_and_mount_adds_it(app: Path, tmp_path: Path) -> None:
    project = tmp_path / "projects" / projects.create(tmp_path / "projects", "Dur", "16:9", "tiny")["id"]
    index = project / "index.html"
    index.write_text(index.read_text(encoding="utf-8").replace(' data-duration="4" data-width="1920"',
                                                                ' data-width="1920"', 1), encoding="utf-8")
    assert 'data-composition-id="main" data-start="0" data-width' in index.read_text(encoding="utf-8")
    assert projects.duration(project) == 4
    projects.mount(project, "more", 4, 2.5, {})
    root = projects.root_match(index.read_text(encoding="utf-8"))
    assert root is not None and projects.attrs(root.group(1))["data-duration"] == "6.5"
    assert projects.duration(project) == 6.5


def test_scene_remove_and_project_create_without_examples(app: Path, app_root: Path, tmp_path: Path) -> None:
    server = _server(app_root)
    ctx = server.Context(tmp_path / "data")
    made = _tool(server, ctx, "project_create", {"title": "Bare", "style": "tiny", "examples": False})
    bare = tmp_path / "data" / "projects" / made["project"]
    assert made["scenes"] == [] and not (bare / "compositions" / "a.html").exists()
    assert projects.duration(bare) == 0 and "const DUR = 0;" in (bare / "index.html").read_text(encoding="utf-8")

    pid = _tool(server, ctx, "project_create", {"title": "Full", "style": "tiny"})["project"]
    project = tmp_path / "data" / "projects" / pid
    projects.mount(project, "b", 4, 3, {})
    (project / "compositions" / "b.html").write_text("<template>b</template>", encoding="utf-8")
    out = _tool(server, ctx, "scene_remove", {"project": pid, "scenes": ["a", "zz"]})
    assert out["removed"] == ["a"] and out["notMounted"] == ["zz"] and out["deletedFiles"] == ["compositions/a.html"]
    assert out["totalDuration"] == 7 and [s["id"] for s in out["scenes"]] == ["b"]
    assert not (project / "compositions" / "a.html").exists() and (project / "compositions" / "b.html").exists()
    assert projects.duration(project) == 7
    with pytest.raises(server.ToolError, match="is mounted"):
        _tool(server, ctx, "scene_remove", {"project": pid, "scenes": ["a"]})


@pytest.mark.parametrize("rel", ["Project.json", "JOBS/x.request.json", "Renders/001.mp4", "SNAPSHOTS/a.png",
                                 "notes.json", "Notes.JSON", ".undo/index.html", ".lock", "assets/.hidden.png",
                                 "jobs./x.json"])
def test_app_owned_files_are_refused_in_any_case(tmp_path: Path, rel: str) -> None:
    with pytest.raises(safe_path.PathRefused):
        safe_path.writable(tmp_path, rel)


def test_ordinary_files_stay_writable(tmp_path: Path) -> None:
    for rel in ("index.html", "compositions/intro.html", "assets/logo.svg", "brief.md", "notes.md"):
        assert safe_path.writable(tmp_path, rel).name == Path(rel).name


def test_the_project_lock_is_exclusive_reentrant_and_breaks_when_stale(tmp_path: Path) -> None:
    project = _project(tmp_path)
    order: list[str] = []
    with projects.lock(project):
        with projects.lock(project):  # same thread: re-entrant
            assert (project / ".lock").is_file()

        def other() -> None:
            with projects.lock(project):
                order.append("other")

        t = threading.Thread(target=other)
        t.start()
        time.sleep(0.2)
        order.append("first")
    t.join(5)
    assert order == ["first", "other"] and not (project / ".lock").exists()
    (project / ".lock").write_text("999999999 old\n", encoding="utf-8")
    old = time.time() - 120
    os.utime(project / ".lock", (old, old))
    with projects.lock(project):
        pass
    (project / ".lock").write_text(f"{os.getppid()}\n", encoding="utf-8")  # a live process
    with pytest.raises(projects.Busy):
        with job_files.file_lock(project.resolve() / ".lock", wait=0.2):
            pass


def test_update_meta_from_threads_keeps_every_change(tmp_path: Path) -> None:
    project = _project(tmp_path)

    def bump(key: str) -> None:
        for i in range(20):
            projects.update_meta(project, **{f"{key}{i}": i})

    threads = [threading.Thread(target=bump, args=(k,)) for k in "abc"]
    for t in threads:
        t.start()
    for t in threads:
        t.join(10)
    assert len([k for k in projects.meta(project) if k != "updatedAt"]) == 60


def test_cancel_says_what_it_did(tmp_path: Path) -> None:
    project = _project(tmp_path)
    live = job_files.submit(project, "render")
    assert job_files.cancel(project, live) == job_files.CANCEL_REQUESTED
    assert job_files.cancel_path(project, live).exists()
    done = job_files.submit(project, "render")
    job_files.write_json(job_files.state_path(project, done), {"id": done, "state": "done"})
    assert job_files.cancel(project, done) == job_files.CANCEL_FINISHED
    assert not job_files.cancel_path(project, done).exists()
    assert job_files.cancel(project, "nope-1234") == job_files.CANCEL_UNKNOWN
    with pytest.raises(ValueError):
        job_files.cancel(project, "../x")


def test_old_finished_jobs_are_pruned(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    project = _project(tmp_path)
    monkeypatch.setattr(job_files, "KEEP", 3)
    ids = []
    for i in range(6):
        job_id = f"render-{i:04d}"
        job_files.write_json(job_files.state_path(project, job_id),
                             {"id": job_id, "state": "done", "endedAt": f"2026-01-01T00:00:0{i}Z"})
        ids.append(job_id)
    running = job_files.submit(project, "render")
    left = {j["id"] for j in job_files.list_jobs(project)}
    assert left == {running, *ids[3:]}
    assert not job_files.state_path(project, ids[0]).exists()


# ── project jobs: check errors, per-job snapshots, cancelled render checks ──


class _FakeJob:
    def __init__(self, project: Path, job_id: str, args: dict[str, Any] | None = None) -> None:
        self.id, self.project, self.args = job_id, project, args or {}
        self.key = f"job:{job_id}"

    def progress(self, pct: float, message: str = "") -> None:
        pass


@pytest.fixture
def pj(monkeypatch: pytest.MonkeyPatch) -> Any:
    from backend import hf_runner, project_jobs

    monkeypatch.setattr(project_jobs, "_tools", lambda: hf_runner.Tools(node=Path("node")))
    return project_jobs


def test_a_check_that_crashes_says_why(tmp_path: Path, pj: Any, monkeypatch: pytest.MonkeyPatch) -> None:
    from backend import hf_runner

    project = _project(tmp_path)
    crash = json.dumps({"ok": False, "error": {"code": "runtime_error", "message": "Chrome could not start"}},
                       indent=2)
    monkeypatch.setattr(hf_runner, "run", lambda *a, **k: crash)
    with pytest.raises(hf_runner.Refusal, match="Chrome could not start"):
        pj.check(_FakeJob(project, "check-0001"))
    assert hf_runner.reason("noise\n" + crash, "snapshot") == "snapshot failed: Chrome could not start"


def test_snapshots_go_to_a_folder_per_job(tmp_path: Path, pj: Any, monkeypatch: pytest.MonkeyPatch) -> None:
    from backend import hf_runner

    project = _project(tmp_path)

    def fake_run(tools: Any, args: list[str], **kw: Any) -> str:
        out = Path(args[args.index("-o") + 1])
        for old in out.glob("*.png"):  # HyperFrames clears its -o folder without --keep
            old.unlink()
        frames = []
        for t in (0.5, 1):
            path = out / f"frame-00-at-{t:g}s.png"
            path.write_bytes(b"png")
            frames.append({"path": str(path), "time": t})
        (out / "contact-sheet.jpg").write_bytes(b"jpg")
        return json.dumps({"ok": True, "frames": frames, "contactSheets": [str(out / "contact-sheet.jpg")]}, indent=2)

    monkeypatch.setattr(hf_runner, "run", fake_run)
    first = pj.snapshot(_FakeJob(project, "snapshot-0001"))
    second = pj.snapshot(_FakeJob(project, "snapshot-0002"))
    assert first["frames"][0]["file"] == "snapshots/snapshot-0001/frame-00-at-0.5s.png"
    assert first["sheets"] == ["snapshots/snapshot-0001/contact-sheet.jpg"]
    assert second["folder"] == "snapshots/snapshot-0002"
    assert (project / first["frames"][0]["file"]).is_file()  # the later snapshot left it alone
    assert (project / "poster.png").is_file()


def test_cancel_during_render_checks_keeps_the_video(tmp_path: Path, pj: Any,
                                                     monkeypatch: pytest.MonkeyPatch) -> None:
    from backend import hf_runner, report

    project = _project(tmp_path)

    def fake_run(tools: Any, args: list[str], **kw: Any) -> str:
        Path(args[args.index("-o") + 1]).write_bytes(b"mp4")
        return ""

    def cancelled(*a: Any, **k: Any) -> Any:
        raise procs.Cancelled("job:render-0001")

    monkeypatch.setattr(hf_runner, "run", fake_run)
    monkeypatch.setattr(report, "build", cancelled)
    out = pj.render(_FakeJob(project, "render-0001", {"format": "webm", "fps": 60}))
    assert out["checks"] == {"error": "cancelled"} and (project / "renders" / "001.webm").is_file()
    assert (project / "renders" / "001.report.json").is_file()
    last = projects.meta(project)["lastRender"]
    assert last["format"] == "webm" and last["fps"] == 60 and last["quality"] == "draft"


# ── the tool server: waiting on jobs, reads, downloads ──────────────────────


def _done(project: Path, job_id: str, kind: str, result: dict[str, Any]) -> None:
    job_files.write_json(job_files.state_path(project, job_id),
                         {"id": job_id, "kind": kind, "state": "done", "result": result})
    job_files.request_path(project, job_id).unlink(missing_ok=True)


def test_job_wait_answers_like_the_tool_that_started_it(app: Path, app_root: Path, tmp_path: Path) -> None:
    server = _server(app_root)
    ctx = server.Context(tmp_path / "data")
    pid = _tool(server, ctx, "project_create", {"title": "Wait", "style": "tiny"})["project"]
    project = tmp_path / "data" / "projects" / pid
    check = job_files.submit(project, "check")
    _done(project, check, "check", {"ok": False, "errors": 1, "warnings": 0, "findings": ["error: [x] bad"]})
    assert _tool(server, ctx, "job_wait", {"project": pid, "job": check, "wait": 0}) == \
        "check: 1 error(s), 0 warning(s)\nerror: [x] bad"
    voice = job_files.submit(project, "narrate")
    _done(project, voice, "narrate", {"file": "audio/narration/a.mp3", "seconds": 3})
    assert _tool(server, ctx, "job_wait", {"project": pid, "job": voice, "wait": 0}) == {"file": "audio/narration/a.mp3"}
    (project / "snapshots" / "s").mkdir(parents=True)
    (project / "snapshots" / "s" / "f.png").write_bytes(b"full")
    (project / "snapshots" / "s" / "f.jpg").write_bytes(b"small")
    snap = job_files.submit(project, "snapshot")
    _done(project, snap, "snapshot", {"frames": [{"file": "snapshots/s/f.png", "time": 1,
                                                  "preview": "snapshots/s/f.jpg"}]})
    content = server.TOOLS["job_wait"][2](ctx, {"project": pid, "job": snap, "wait": 0})
    assert content[1]["mimeType"] == "image/jpeg" and content[1]["data"] == "c21hbGw="
    with pytest.raises(server.ToolError, match="No such job"):
        _tool(server, ctx, "job_wait", {"project": pid, "job": "check-ffffffffff", "wait": 0})


def test_a_running_check_is_joined_not_started_again(app: Path, app_root: Path, tmp_path: Path,
                                                     monkeypatch: pytest.MonkeyPatch) -> None:
    server = _server(app_root)
    monkeypatch.setattr(server, "WAIT", 0.3)
    ctx = server.Context(tmp_path / "data")
    pid = _tool(server, ctx, "project_create", {"title": "Join", "style": "tiny"})["project"]
    project = tmp_path / "data" / "projects" / pid
    running = job_files.submit(project, "check")
    job_files.write_json(job_files.state_path(project, running), {"id": running, "kind": "check", "state": "running"})
    out = _tool(server, ctx, "check", {"project": pid})
    assert out["job"] == running and "job_wait" in out["next"]
    assert len(list(job_files.jobs_dir(project).glob("*.request.json"))) == 1
    snap = _tool(server, ctx, "snapshot", {"project": pid, "at": [1]})
    assert snap["job"] != running and "job_wait" in snap["next"]


def test_a_request_nobody_picks_up_is_withdrawn(app: Path, app_root: Path, tmp_path: Path,
                                                monkeypatch: pytest.MonkeyPatch) -> None:
    server = _server(app_root)
    monkeypatch.setattr(server, "PICKUP", 0.2)
    monkeypatch.setattr(server, "WAIT", 5)
    ctx = server.Context(tmp_path / "data")
    pid = _tool(server, ctx, "project_create", {"title": "Off", "style": "tiny"})["project"]
    project = tmp_path / "data" / "projects" / pid
    with pytest.raises(server.ToolError, match="withdrawn"):
        _tool(server, ctx, "check", {"project": pid})
    assert list(job_files.jobs_dir(project).glob("*.request.json")) == []
    assert len(list(job_files.jobs_dir(project).glob("*.cancel"))) == 1
    assert job_files.active(project, "check") is None


def test_file_read_cuts_at_a_whole_character(app: Path, app_root: Path, tmp_path: Path,
                                             monkeypatch: pytest.MonkeyPatch) -> None:
    server = _server(app_root)
    monkeypatch.setattr(server, "MAX_READ", 5)
    ctx = server.Context(tmp_path / "data")
    pid = _tool(server, ctx, "project_create", {"title": "Read", "style": "tiny"})["project"]
    (tmp_path / "data" / "projects" / pid / "brief.md").write_text("abcdéfg", encoding="utf-8")
    assert _tool(server, ctx, "file_read", {"project": pid, "path": "brief.md"}) == "abcd\n[... 4 more bytes]"
    (tmp_path / "data" / "projects" / pid / "assets" / "x.bin").write_bytes(b"\xff\xfe\x00\x81\x82\x83\x84")
    with pytest.raises(server.ToolError, match="not a text file"):
        _tool(server, ctx, "file_read", {"project": pid, "path": "assets/x.bin"})


def test_asset_fetch_never_overwrites_and_never_saves_a_page_as_svg(
    app: Path, app_root: Path, tmp_path: Path, site: Any,
) -> None:
    files, base = site
    files["/a/logo.png"] = ("image/png", b"\x89PNG one")
    files["/b/logo.png"] = ("image/png", b"\x89PNG two")
    files["/page.svg"] = ("text/html", b"<html><body><svg></svg></body></html>")
    server = _server(app_root)
    ctx = server.Context(tmp_path / "data")
    pid = _tool(server, ctx, "project_create", {"title": "Assets", "style": "tiny"})["project"]
    project = tmp_path / "data" / "projects" / pid
    assert _tool(server, ctx, "asset_fetch", {"project": pid, "url": base + "/a/logo.png"})["saved"] == "assets/logo.png"
    again = _tool(server, ctx, "asset_fetch", {"project": pid, "url": base + "/a/logo.png"})
    assert again["saved"] == "assets/logo.png" and "nothing was written" in again["note"]
    other = _tool(server, ctx, "asset_fetch", {"project": pid, "url": base + "/b/logo.png"})
    assert other["saved"] == "assets/logo-2.png" and "already exists" in other["note"]
    assert (project / "assets" / "logo.png").read_bytes() == b"\x89PNG one"
    with pytest.raises(server.ToolError, match="not an image"):
        _tool(server, ctx, "asset_fetch", {"project": pid, "url": base + "/page.svg"})


def test_cancel_route_says_what_happened(app: Path, ctx: Any) -> None:
    import asyncio

    from fakehost import FakeRequest

    from backend import _host, paths, project_routes

    _host.bind(ctx)
    root = paths.projects_dir()
    pid = projects.create(root, "Cancel test", "16:9", "tiny")["id"]

    def cancel(job_id: str) -> Any:
        return asyncio.run(project_routes.cancel_job(FakeRequest({"project_id": pid, "job_id": job_id}, None), ctx))

    assert cancel("j-nosuchjob").status in (400, 404)
    live = job_files.submit(root / pid, "check", {})
    ok = cancel(live)
    assert ok.status == 200 and json.loads(ok.text) == {"cancelled": True}
    job_files.write_json(job_files.jobs_dir(root / pid) / f"{live}.json", {"id": live, "state": "done"})
    (job_files.jobs_dir(root / pid) / f"{live}.request.json").unlink(missing_ok=True)
    over = cancel(live)
    assert over.status == 200 and json.loads(over.text) == {"cancelled": False, "finished": True}
