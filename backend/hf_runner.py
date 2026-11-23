"""Run HyperFrames: ``node <entry> <args>`` with a minimal environment.

The environment is built from scratch, never copied from the gateway's, so no
key reaches the engine. ``PATH`` holds the Node folder only, so a system FFmpeg
cannot be picked up by accident. Chrome cannot start its own sandbox inside
Kiro Crew's Seatbelt sandbox (spike row 3): a run that fails that way is retried
once with ``HYPERFRAMES_CHROME_SANDBOX=0``, and compositions then stay local
(``--refuse-outside-files``, no web URLs).
"""

from __future__ import annotations

import json
import os
import re
import sys
import threading
import uuid
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

from . import paths, procs

_PROGRESS = re.compile(r"^@hf-progress\s+(\{.*\})\s*$")

#: Output that means Chrome's own sandbox could not start under the host sandbox.
_CHROME_SANDBOX_FAILED = (
    "Failed to initialize sandbox",
    "Chrome exited while opening a render page",
    "No usable sandbox",
)

_WEB_URL = re.compile(r"""(?:src|href|url)\s*[=(]\s*["']?\s*(?:https?:)?//""", re.IGNORECASE)

#: Once one run needed the fallback, later runs start with it (same host sandbox).
_sandbox_off = threading.Event()


@dataclass(frozen=True)
class Tools:
    node: Path
    ffmpeg: Path | None = None
    ffprobe: Path | None = None
    browser: Path | None = None
    python: Path | None = None


class Refusal(Exception):
    """A run failed; ``str()`` is one plain sentence for the card."""


def home_dir() -> Path:
    """HyperFrames' private HOME and XDG folders, shared by runs so caches persist.

    shortcut: one HOME for all runs (the browser download and voice models live
    in its cache); TMPDIR is per run. Split HOME per run if a cache ever leaks.
    """
    return paths.data() / "hf"


def build_env(tools: Tools, tmpdir: Path, *, chrome_sandbox_off: bool = False) -> dict[str, str]:
    home = home_dir()
    env = {
        "PATH": str(tools.node.parent),
        "HOME": str(home / "home"),
        "USERPROFILE": str(home / "home"),
        "XDG_CONFIG_HOME": str(home / "config"),
        "XDG_CACHE_HOME": str(home / "cache"),
        "TMPDIR": str(tmpdir),
        "TEMP": str(tmpdir),
        "TMP": str(tmpdir),
        "HYPERFRAMES_NO_TELEMETRY": "1",
        "DO_NOT_TRACK": "1",
        "HYPERFRAMES_NO_UPDATE_CHECK": "1",
        "HYPERFRAMES_SKIP_SKILLS": "1",
        "PUPPETEER_SKIP_DOWNLOAD": "1",
        "npm_config_cache": str(home / "npm-cache"),
        "npm_config_update_notifier": "false",
        "npm_config_fund": "false",
        "npm_config_audit": "false",
    }
    for key, value in (
        ("HYPERFRAMES_FFMPEG_PATH", tools.ffmpeg),
        ("HYPERFRAMES_FFPROBE_PATH", tools.ffprobe),
        ("HYPERFRAMES_BROWSER_PATH", tools.browser),
        ("HYPERFRAMES_PYTHON", tools.python),
    ):
        if value is not None:
            env[key] = str(value)
    if chrome_sandbox_off:
        env["HYPERFRAMES_CHROME_SANDBOX"] = "0"
    for key in ("SystemRoot", "LANG", "LC_ALL"):
        if key in os.environ:
            env[key] = os.environ[key]
    if sys.platform.startswith("win") and "SystemRoot" in env:
        env["PATH"] += os.pathsep + str(Path(env["SystemRoot"]) / "System32")
    return env


def parse_progress(line: str) -> float | None:
    """``0.0``-``1.0`` from an ``@hf-progress {...}`` line, else ``None``."""
    m = _PROGRESS.match(line.strip())
    if not m:
        return None
    try:
        pct = float(json.loads(m.group(1))["pct"])
    except (ValueError, KeyError, TypeError):
        return None
    return max(0.0, min(1.0, pct / 100))


def json_error(text: str) -> str | None:
    """The message of a ``--json`` failure envelope (``{"ok": false, "error": {code, message}}``) in *text*."""
    lines = text.splitlines()
    for i, line in enumerate(lines):
        if line.strip() != "{":
            continue
        for j in range(len(lines), i, -1):
            try:
                data = json.loads("\n".join(lines[i:j]))
            except ValueError:
                continue
            if isinstance(data, dict) and data.get("ok") is False:
                err = data.get("error")
                if isinstance(err, dict) and str(err.get("message") or "").strip():
                    return str(err["message"]).strip()
                if isinstance(err, str) and err.strip():
                    return err.strip()
            break
    return None


def reason(text: str, what: str = "HyperFrames") -> str:
    """One plain sentence from a failed run's output (the ``--json`` error first)."""
    found = json_error(text)
    if found:
        return f"{what} failed: {found[:240]}"
    lines = [
        ln.strip()
        for ln in text.splitlines()
        if ln.strip() and not ln.lstrip().startswith("@hf-") and not ln.lstrip().startswith("at ")
    ]
    for ln in reversed(lines):
        if re.search(r"error|fail|cannot|could not|not found|refus", ln, re.IGNORECASE):
            return f"{what} failed: {ln[:240]}"
    return f"{what} failed: {lines[-1][:240]}" if lines else f"{what} failed with no message"


def needs_chrome_sandbox_off(text: str) -> bool:
    return any(marker in text for marker in _CHROME_SANDBOX_FAILED)


#: Top-level project folders that are not part of the video (outputs and job state).
_NOT_VIDEO = frozenset({"renders", "snapshots", "jobs", "node_modules"})


def web_urls(project: Path) -> list[str]:
    """Files of the video in *project* that load something from the web (refused when Chrome is unsandboxed).

    Skips hidden folders (``.undo/``, ``.hyperframes/``) and the app's outputs
    (``renders/``, ``snapshots/``, ``jobs/``): an old copy there is never rendered.
    """
    found = []
    for folder, dirs, files in os.walk(project):
        here = Path(folder)
        top = here == project
        dirs[:] = sorted(d for d in dirs if not d.startswith(".") and not (top and d.casefold() in _NOT_VIDEO))
        for name in sorted(files):
            path = here / name
            if name.startswith(".") or path.suffix.lower() not in {".html", ".htm", ".css"} or not path.is_file():
                continue
            if _WEB_URL.search(path.read_text(encoding="utf-8", errors="replace")):
                found.append(path.relative_to(project).as_posix())
    return sorted(found)


def _limit(seconds: float) -> str:
    return f"{seconds / 60:g} min" if seconds >= 60 else f"{seconds:g} s"


def run(
    tools: Tools,
    args: list[str],
    *,
    key: str,
    cwd: Path,
    writable: tuple[Path, ...] = (),
    on_progress: Callable[[float], None] | None = None,
    timeout: float = 1800,
    chrome: bool = False,
    ok_codes: tuple[int, ...] = (0,),
) -> str:
    """Run ``hyperframes <args>``; its output on success, :class:`Refusal` otherwise.

    *chrome* marks a run that opens Chrome (render, snapshot, check): it gets the
    sandbox fallback and the web-URL refusal. *ok_codes* are exit codes that still
    count as a finished run (``check`` exits 1 when it has findings). BLOCKING.
    """
    entry = paths.hyperframes_entry()
    if not entry.is_file():
        raise Refusal("The video engine is not installed yet")
    tmpdir = paths.runs_dir() / uuid.uuid4().hex[:12]
    for folder in (tmpdir, home_dir() / "home", home_dir() / "config", home_dir() / "cache"):
        folder.mkdir(parents=True, exist_ok=True)

    def line(text: str) -> None:
        pct = parse_progress(text)
        if pct is not None and on_progress:
            on_progress(pct)

    writable = (paths.data(), *writable)
    try:
        attempts = [True] if _sandbox_off.is_set() else [False, True]
        if not chrome:
            attempts = [False]
        text = ""
        for off in attempts:
            if off and web_urls(cwd):
                raise Refusal("This video loads files from the web; Motioncut renders local files only")
            env = build_env(tools, tmpdir, chrome_sandbox_off=off)
            try:
                code, text = procs.run(
                    key,
                    [str(tools.node), str(entry), *args],
                    cwd=cwd,
                    env=env,
                    writable=writable,
                    tmpdir=tmpdir,
                    timeout=timeout,
                    on_line=line,
                )
            except procs.TimedOut as exc:
                raise Refusal(f"HyperFrames {args[0] if args else ''} took longer than its "
                              f"{_limit(exc.seconds)} limit and was stopped".replace("  ", " ")) from None
            sandbox_failed = chrome and not off and needs_chrome_sandbox_off(text)
            if code == 0 or (code in ok_codes and not sandbox_failed):
                if off:
                    _sandbox_off.set()
                return text
            if not sandbox_failed:
                break
        raise Refusal(reason(text))
    finally:
        procs.kill_by_profile(tmpdir)
        try:
            procs.delete(tmpdir)
        except OSError:
            pass
