"""Where Motioncut keeps its engine, tools and runs inside the app data folder.

All ``pathlib``; nothing here guesses a location when no app context is bound
(:func:`_host.data_dir` raises instead).
"""

from __future__ import annotations

from pathlib import Path

from . import _host

APP_ROOT = Path(__file__).resolve().parent.parent


def data() -> Path:
    return _host.data_dir()


def engine_dir() -> Path:
    """``npm ci`` target: ``<app data>/engine`` with its own ``node_modules``."""
    return data() / "engine"


def bin_dir() -> Path:
    """FFmpeg and ffprobe the app downloaded."""
    return data() / "bin"


def runs_dir() -> Path:
    """One folder per HyperFrames run: private HOME, XDG and TMPDIR."""
    return data() / "runs"


def setup_file() -> Path:
    """Choices the setup card made: a system FFmpeg, the browser found."""
    return data() / "setup.json"


def lock_source() -> Path:
    """The committed lockfile the engine is installed from."""
    return APP_ROOT / "engine"


def sample_dir() -> Path:
    return APP_ROOT / "samples" / "hello"


def hyperframes_entry() -> Path:
    """The JS entry every run starts with ``node``; never ``npx`` or a shim."""
    return engine_dir() / "node_modules" / "hyperframes" / "bin" / "hyperframes.mjs"


# ── 02-agents-mcp-jobs ──────────────────────────────────────────────────────


def projects_dir() -> Path:
    """Project folders. shortcut: fixed in v1; Settings may move it once the spike shows
    the sandboxed tool server can write elsewhere (spec 02 req 4.2)."""
    return data() / "projects"
