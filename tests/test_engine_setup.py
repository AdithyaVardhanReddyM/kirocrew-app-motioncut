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
