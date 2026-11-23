"""Spec 01: pins, archive checks, the minimal env, progress parsing, spawn refusal."""

from __future__ import annotations

import asyncio
import io
import re
import tarfile
import zipfile
from pathlib import Path

import pytest

from backend import _host, engine_pins, hf_runner, procs
from backend.setup import ffmpeg, node, rows
from fakehost import FakeScrub


def test_every_pin_has_an_https_url_and_a_sha256() -> None:
    assert set(engine_pins.FFMPEG) == {
        f"{os}-{chip}" for os in ("macos", "linux", "windows") for chip in ("arm64", "x64")
    }
    for key, pin in engine_pins.FFMPEG.items():
        # macOS ships one zip per tool; Linux and Windows one archive with both.
        assert len(pin.assets) == (2 if key.startswith("macos") else 1), key
        for asset in pin.assets:
            assert asset.url.startswith("https://"), key
            assert re.fullmatch(r"[0-9a-f]{64}", asset.sha256), key
        if not key.startswith("macos"):
            assert "autobuild-2026-10-31" in pin.assets[0].url  # month-end tag only


def test_target_names_each_os_and_chip() -> None:
    assert engine_pins.target("darwin", "arm64") == "macos-arm64"
    assert engine_pins.target("linux", "aarch64") == "linux-arm64"
    assert engine_pins.target("win32", "AMD64") == "windows-x64"
    with pytest.raises(ValueError):
        engine_pins.target("sunos5", "sparc")


def test_lockfile_matches_its_pin(app_root: Path) -> None:
    import hashlib

    lock = (app_root / "engine" / "package-lock.json").read_bytes()
    assert hashlib.sha256(lock).hexdigest() == engine_pins.LOCKFILE_SHA256


@pytest.mark.parametrize("name", ["/etc/x", "../x", "a/../../x", "C:\\x", "\\\\host\\share\\x", ""])
def test_bad_member_names_are_refused(name: str) -> None:
    assert ffmpeg.bad_member(name)


def test_good_member_names_pass() -> None:
    assert ffmpeg.bad_member("ffmpeg-n8.1/bin/ffmpeg") is None


def test_unpack_refuses_a_climbing_zip(tmp_path: Path) -> None:
    archive = tmp_path / "x.zip"
    with zipfile.ZipFile(archive, "w") as zf:
        zf.writestr("../evil", b"x")
    with pytest.raises(hf_runner.Refusal):
        ffmpeg.unpack(archive, tmp_path / "out")
    assert not (tmp_path / "evil").exists()


def test_unpack_refuses_a_tar_link(tmp_path: Path) -> None:
    archive = tmp_path / "x.tar.xz"
    with tarfile.open(archive, "w:xz") as tf:
        info = tarfile.TarInfo("bin/ffmpeg")
        info.type = tarfile.SYMTYPE
        info.linkname = "/bin/sh"
        tf.addfile(info)
    with pytest.raises(hf_runner.Refusal):
        ffmpeg.unpack(archive, tmp_path / "out")


def test_unpack_and_collect_a_good_tar(tmp_path: Path) -> None:
    archive = tmp_path / "x.tar.xz"
    with tarfile.open(archive, "w:xz") as tf:
        for name in ("ffmpeg", "ffprobe"):
            info = tarfile.TarInfo(f"ffmpeg-n8.1/bin/{name}{ffmpeg.EXE}")
            info.size = 2
            tf.addfile(info, io.BytesIO(b"ok"))
    ffmpeg.unpack(archive, tmp_path / "stage")
    ffmpeg._collect(tmp_path / "stage", tmp_path / "bin")
    assert all(p.is_file() for p in ffmpeg.tool_paths(tmp_path / "bin").values())


def test_env_is_minimal_and_holds_no_gateway_keys(ctx, monkeypatch) -> None:
    _host.bind(ctx)
    monkeypatch.setenv("AWS_SECRET_ACCESS_KEY", "nope")
    monkeypatch.setenv("ELEVENLABS_API_KEY", "nope")
    tools = hf_runner.Tools(node=Path("/n/bin/node"), ffmpeg=Path("/b/ffmpeg"), ffprobe=Path("/b/ffprobe"))
    env = hf_runner.build_env(tools, ctx.data_dir / "runs" / "r1")
    assert "nope" not in env.values()
    assert not any("KEY" in k or "TOKEN" in k or "SECRET" in k for k in env)
    assert env["PATH"].split(":")[0] == str(Path("/n/bin"))
    assert env["HYPERFRAMES_NO_TELEMETRY"] == env["DO_NOT_TRACK"] == "1"
    assert env["HYPERFRAMES_FFMPEG_PATH"] == str(Path("/b/ffmpeg"))
    assert "HYPERFRAMES_BROWSER_PATH" not in env
    assert "HYPERFRAMES_CHROME_SANDBOX" not in env
    for key in ("HOME", "XDG_CONFIG_HOME", "XDG_CACHE_HOME", "TMPDIR"):
        assert Path(env[key]).is_relative_to(ctx.data_dir), key
    off = hf_runner.build_env(tools, ctx.data_dir / "runs" / "r1", chrome_sandbox_off=True)
    assert off["HYPERFRAMES_CHROME_SANDBOX"] == "0"


def test_progress_and_reasons() -> None:
    assert hf_runner.parse_progress('@hf-progress {"code":"frames","pct":42}') == 0.42
    assert hf_runner.parse_progress('@hf-progress {"pct":150}') == 1.0
    assert hf_runner.parse_progress("@hf-progress nope") is None
    assert hf_runner.parse_progress("Rendering 42%") is None
    out = "Rendering\n@hf-progress {\"pct\":3}\nError: Chrome exited while opening a render page\n    at foo (x.js:1)\n"
    assert hf_runner.reason(out) == "HyperFrames failed: Error: Chrome exited while opening a render page"
    assert hf_runner.needs_chrome_sandbox_off(out)
    assert hf_runner.reason("") == "HyperFrames failed with no message"


def test_web_urls_are_found(tmp_path: Path) -> None:
    (tmp_path / "index.html").write_text('<script src="assets/gsap.min.js"></script>', encoding="utf-8")
    assert hf_runner.web_urls(tmp_path) == []
    (tmp_path / "b.css").write_text("x { background: url('https://e.com/a.png') }", encoding="utf-8")
    assert hf_runner.web_urls(tmp_path) == ["b.css"]


def test_sample_is_local_only(app_root: Path) -> None:
    assert hf_runner.web_urls(app_root / "samples" / "hello") == []


def test_spawn_is_refused_without_the_sandbox_seam(monkeypatch, tmp_path: Path) -> None:
    monkeypatch.setattr(_host, "_host_attr", lambda module, name: None)
    with pytest.raises(_host.SandboxUnavailableError):
        procs.run("k", ["node", "-v"], cwd=tmp_path, env={})


def test_node_versions_come_from_folders(tmp_path: Path) -> None:
    for v in ("v20.1.0", "v22.3.0", "v22.10.1"):
        (tmp_path / ".nvm" / "versions" / "node" / v / "bin").mkdir(parents=True)
    found = node.candidates(env={"PATH": ""}, home=tmp_path)
    assert [p.parts[-3] for p in found[:3]] == ["v22.10.1", "v22.3.0", "v20.1.0"]
    assert node.parse_version("v25.2.0\n") == (25, 2, 0)


def test_status_lists_every_row(ctx, monkeypatch) -> None:
    from backend.setup import routes as setup_routes

    ctx.scrub = FakeScrub()
    monkeypatch.setattr(_host, "_host_attr", lambda module, name: None)
    monkeypatch.setattr(rows.node, "find", lambda: (None, "Install Node 22 or newer from nodejs.org"))
    monkeypatch.setattr(rows.browser, "find_system", lambda: None)

    class Req:
        match_info: dict[str, str] = {}

    resp = asyncio.run(setup_routes.status(Req(), ctx))
    import json

    body = json.loads(resp.text)
    assert [r["id"] for r in body["rows"]] == [
        "engine", "ffmpeg", "browser", "node", "voice", "local-voices", "captions",
    ]
    assert body["ready"] is False
    assert body["rows"][0]["actions"] == ["install"]


def test_web_urls_skip_hidden_folders_and_outputs(tmp_path: Path) -> None:
    web = '<img src="https://e.com/a.png">'
    for rel in (".undo/index.html", "renders/001-frames/x.html", "snapshots/s/x.html", "jobs/x.html",
                "compositions/.old.html", "assets/.cache/y.css"):
        (tmp_path / rel).parent.mkdir(parents=True, exist_ok=True)
        (tmp_path / rel).write_text(web, encoding="utf-8")
    (tmp_path / "index.html").write_text("<div></div>", encoding="utf-8")
    assert hf_runner.web_urls(tmp_path) == []
    (tmp_path / "compositions" / "intro.html").write_text(web, encoding="utf-8")
    assert hf_runner.web_urls(tmp_path) == ["compositions/intro.html"]


@pytest.fixture
def plain_spawn(monkeypatch: pytest.MonkeyPatch) -> None:
    import subprocess

    monkeypatch.setattr(_host, "sandboxed_spawn_argv", lambda argv, mode, **kw: (argv, kw.get("env") or {}, None))
    monkeypatch.setattr(_host, "popen_limited", lambda argv, **kw: subprocess.Popen(argv, **kw))


@pytest.mark.skipif(not Path("/bin/sleep").exists(), reason="needs /bin/sleep")
def test_a_run_past_its_time_limit_says_so(plain_spawn: None, tmp_path: Path) -> None:
    with pytest.raises(procs.TimedOut) as info:
        procs.run("t", ["/bin/sleep", "5"], cwd=tmp_path, env={}, timeout=0.3)
    assert info.value.seconds == 0.3 and "0.3 s limit" in str(info.value)
    assert isinstance(info.value, OSError)  # callers that treat a failed spawn as "missing" still do


def test_engine_timeouts_become_a_plain_refusal(ctx, monkeypatch: pytest.MonkeyPatch) -> None:
    _host.bind(ctx)
    entry = hf_runner.paths.hyperframes_entry()
    entry.parent.mkdir(parents=True)
    entry.write_text("", encoding="utf-8")

    def slow(*a, **k):
        raise procs.TimedOut(300)

    monkeypatch.setattr(procs, "run", slow)
    with pytest.raises(hf_runner.Refusal, match="HyperFrames check took longer than its 5 min limit"):
        hf_runner.run(hf_runner.Tools(node=Path("node")), ["check", "x"], key="k", cwd=ctx.data_dir)


def test_startup_clears_old_runs_but_not_live_ones(tmp_path: Path) -> None:
    runs = tmp_path / "runs"
    for name in ("abc123", "npm", "voice-1"):
        (runs / name / "deep").mkdir(parents=True)
    live = procs.Run(proc=None, tmpdir=runs / "abc123")  # type: ignore[arg-type]
    procs._live["test-live"] = live
    try:
        assert procs.sweep_runs(runs, tmp_path / "engine" / "hyperframes.mjs") == 2
    finally:
        procs._live.pop("test-live", None)
    assert sorted(p.name for p in runs.iterdir()) == ["abc123"]
    assert procs.sweep_runs(runs) == 1 and list(runs.iterdir()) == []


@pytest.mark.skipif(not __import__("shutil").which("ffmpeg"), reason="needs ffmpeg")
def test_snapshot_previews_are_small_jpegs(ctx, plain_spawn: None, tmp_path: Path) -> None:
    import shutil
    import subprocess

    from backend import project_jobs

    _host.bind(ctx)
    ff = Path(shutil.which("ffmpeg") or "")
    project = tmp_path / "p"
    out = project / "snapshots" / "snapshot-0001"
    out.mkdir(parents=True)
    subprocess.run([str(ff), "-v", "error", "-f", "lavfi", "-i", "color=red:s=1920x1080", "-frames:v", "1",
                    str(out / "frame-00-at-1s.png")], check=True)
    frames = [{"file": "snapshots/snapshot-0001/frame-00-at-1s.png", "time": 1}]
    project_jobs._previews(hf_runner.Tools(node=Path("node"), ffmpeg=ff), project, frames, out, "k")
    assert frames[0]["preview"] == "snapshots/snapshot-0001/preview/frame-00-at-1s.jpg"
    assert (project / frames[0]["preview"]).read_bytes()[:3] == b"\xff\xd8\xff"


def test_a_long_json_answer_comes_back_whole(plain_spawn: None, tmp_path: Path) -> None:
    """A ``--json`` answer of many lines (a long timeline) must not lose its start."""
    import json
    import sys

    from backend import timeline

    doc = {"timeline": {"tracks": [{"rows": [{"id": f"r{i}", "laneError": None} for i in range(300)]}]}}
    script = tmp_path / "say.py"
    script.write_text(f"import json; print(json.dumps({doc!r}, indent=2))", encoding="utf-8")
    code, text = procs.run("j", [sys.executable, str(script)], cwd=tmp_path, env={})
    assert code == 0 and text.count("\n") > 400
    assert len(timeline._json(text)["timeline"]["tracks"][0]["rows"]) == 300
    assert json.loads(text) == json.loads(json.dumps(doc))
