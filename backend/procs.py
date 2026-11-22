"""Child processes, per OS: sandboxed start in its own group, cancel, safe file ops.

Every child goes through the gateway sandbox in strict mode (``_host``). When the
seam is missing nothing is spawned. Cancel stops the whole group (TERM, then
KILL), then any Chrome whose ``--user-data-dir`` is under the run's private
TMPDIR, because Puppeteer starts Chrome outside the group (spike row 4).
"""

from __future__ import annotations

import os
import re
import shutil
import signal
import subprocess
import sys
import threading
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable

from . import _host

WINDOWS = sys.platform.startswith("win")


class Cancelled(Exception):
    """The run was cancelled; its processes are gone."""


@dataclass
class Run:
    """One live child and what cancel needs to clean up after it."""

    proc: subprocess.Popen[str]
    tmpdir: Path | None
    cancelled: threading.Event = field(default_factory=threading.Event)


_live: dict[str, Run] = {}
_live_lock = threading.Lock()


def run(
    key: str,
    argv: list[str],
    *,
    cwd: Path,
    env: dict[str, str],
    writable: tuple[Path, ...] = (),
    tmpdir: Path | None = None,
    timeout: float = 1800,
    on_line: Callable[[str], None] | None = None,
) -> tuple[int, str]:
    """Run *argv* to the end; ``(exit code, output)``. BLOCKING.

    Raises :class:`_host.SandboxUnavailableError` (nothing started) or
    :class:`Cancelled` (``cancel(key)`` was called).
    """
    wrapped, child_env, cleanup = _host.sandboxed_spawn_argv(
        argv,
        "strict",
        env=env,
        extra_writable_dirs=tuple(str(p) for p in writable),
    )
    group: dict[str, object] = (
        {"creationflags": subprocess.CREATE_NEW_PROCESS_GROUP}  # type: ignore[attr-defined]
        if WINDOWS
        else {"start_new_session": True}
    )
    try:
        proc = _host.popen_limited(
            wrapped,
            cwd=str(cwd),
            env=child_env,
            stdin=subprocess.DEVNULL,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            encoding="utf-8",
            errors="replace",
            **group,
        )
    except BaseException:
        _unlink(cleanup)
        raise
    live = Run(proc, tmpdir)
    with _live_lock:
        _live[key] = live
    timer = threading.Timer(timeout, lambda: _stop(live))
    timer.daemon = True
    timer.start()
    lines: list[str] = []
    try:
        assert proc.stdout is not None
        for line in proc.stdout:
            lines.append(line)
            if on_line:
                on_line(line.rstrip("\n"))
        code = proc.wait()
    finally:
        timer.cancel()
        with _live_lock:
            if _live.get(key) is live:
                del _live[key]
        _unlink(cleanup)
    if live.cancelled.is_set():
        raise Cancelled(key)
    # shortcut: output is kept whole in memory; fine for setup and one render.
    return code, "".join(lines[-400:])


def cancel(key: str) -> bool:
    """Stop the run under *key* and everything it started. ``False`` if none."""
    with _live_lock:
        live = _live.get(key)
    if live is None:
        return False
    live.cancelled.set()
    _stop(live)
    return True


def _stop(live: Run) -> None:
    proc = live.proc
    if WINDOWS:
        # shortcut: taskkill /T /F, not a Job Object; verify on Windows (spec task 1).
        subprocess.run(  # noqa: S603 - fixed argv, our own child's pid
            ["taskkill", "/T", "/F", "/PID", str(proc.pid)],
            capture_output=True,
            check=False,
        )
    else:
        _killpg(proc.pid, signal.SIGTERM)
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            _killpg(proc.pid, signal.SIGKILL)
        if live.tmpdir is not None:
            kill_by_profile(live.tmpdir)


def _killpg(pgid: int, sig: int) -> None:
    try:
        os.killpg(pgid, sig)
    except (ProcessLookupError, PermissionError):
        pass


def kill_by_profile(tmpdir: Path) -> None:
    """Kill any process whose command line names a profile under *tmpdir*.

    ``ps`` is refused in the sandbox; ``pgrep -f`` works (spike row 4).
    """
    pgrep = shutil.which("pgrep")
    if not pgrep:
        return
    pattern = "--user-data-dir=" + re.escape(str(tmpdir))
    out = subprocess.run(  # noqa: S603 - fixed argv, a pattern we built
        [pgrep, "-f", "--", pattern], capture_output=True, text=True, check=False
    ).stdout
    for pid in (int(p) for p in out.split() if p.isdigit()):
        try:
            os.kill(pid, signal.SIGKILL)
        except (ProcessLookupError, PermissionError):
            pass


def _unlink(path: str | None) -> None:
    if path:
        try:
            os.unlink(path)
        except OSError:
            pass


# ── safe replace and delete (Windows holds files open) ──────────────────────


class BusyFile(OSError):
    """A file stayed locked after retries; the message names it."""


def _retry(op: Callable[[], None], path: Path, *, missing_ok: bool, tries: int = 10) -> None:
    for attempt in range(tries):
        try:
            op()
            return
        except FileNotFoundError:
            if missing_ok:
                return
            raise
        except PermissionError:
            if attempt == tries - 1:
                raise BusyFile(f"{path.name} is in use by another program; close it and retry")
            time.sleep(0.2)


def replace(tmp: Path, final: Path) -> None:
    """Move *tmp* onto *final* (both in one folder), retrying a locked target."""
    _retry(lambda: os.replace(tmp, final), final, missing_ok=False)


def delete(path: Path) -> None:
    """Delete a file or folder, retrying briefly, then name what is busy."""
    if path.is_dir() and not path.is_symlink():
        _retry(lambda: shutil.rmtree(path), path, missing_ok=True)
    else:
        _retry(lambda: path.unlink(), path, missing_ok=True)
