"""Video engine row: ``npm ci`` the committed lockfile into ``<app data>/engine``."""

from __future__ import annotations

import hashlib
import json
import shutil
from pathlib import Path

from .. import engine_pins, hf_runner, paths, procs
from . import node as node_mod


def installed_version() -> str | None:
    pkg = paths.engine_dir() / "node_modules" / "hyperframes" / "package.json"
    try:
        version = json.loads(pkg.read_text(encoding="utf-8")).get("version")
    except (OSError, ValueError):
        return None
    return version if isinstance(version, str) and paths.hyperframes_entry().is_file() else None


def install(key: str, node: Path) -> str:
    """Install the pinned engine; returns the version read back. BLOCKING."""
    src = paths.lock_source()
    lock = (src / "package-lock.json").read_bytes()
    if hashlib.sha256(lock).hexdigest() != engine_pins.LOCKFILE_SHA256:
        raise hf_runner.Refusal("The engine lockfile does not match its pin; reinstall Motioncut")
    npm = node_mod.npm_cli(node)
    if npm is None:
        raise hf_runner.Refusal(f"npm was not found next to {node}; reinstall Node from nodejs.org")
    dest = paths.engine_dir()
    dest.mkdir(parents=True, exist_ok=True)
    for name in ("package.json", "package-lock.json"):
        shutil.copyfile(src / name, dest / name)
    tmpdir = paths.runs_dir() / "npm"
    tmpdir.mkdir(parents=True, exist_ok=True)
    for sub in ("home", "config", "cache"):
        (hf_runner.home_dir() / sub).mkdir(parents=True, exist_ok=True)
    env = hf_runner.build_env(hf_runner.Tools(node=node), tmpdir)
    try:
        code, text = procs.run(
            key,
            [str(node), str(npm), "ci", "--ignore-scripts", "--no-audit", "--no-fund"],
            cwd=dest,
            env=env,
            writable=(paths.data(),),
            timeout=900,
        )
    except procs.TimedOut as exc:
        raise hf_runner.Refusal(f"npm ci failed: {exc}. Check the network and try again") from None
    finally:
        try:
            procs.delete(tmpdir)  # npm's scratch files; the cache lives under hf/
        except OSError:
            pass
    if code != 0:
        raise hf_runner.Refusal(hf_runner.reason(text, "npm ci"))
    version = installed_version()
    if version != engine_pins.HYPERFRAMES_VERSION:
        raise hf_runner.Refusal(f"HyperFrames {version or 'nothing'} was installed, not {engine_pins.HYPERFRAMES_VERSION}")
    return engine_pins.HYPERFRAMES_VERSION
