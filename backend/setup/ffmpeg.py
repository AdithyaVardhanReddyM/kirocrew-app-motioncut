"""FFmpeg row: download the pinned static build, check it, unpack into ``<app data>/bin``.

Every byte comes through the gateway's verified downloader (sha256, https only).
Archive members are checked before anything is written: no absolute paths, no
``..``, no links, nothing outside the staging folder.
"""

from __future__ import annotations

import os
import shutil
import stat
import sys
import tarfile
import zipfile
from pathlib import Path, PurePosixPath, PureWindowsPath
from typing import Callable

from .. import _host, engine_pins, paths, procs
from ..hf_runner import Refusal

EXE = ".exe" if sys.platform.startswith("win") else ""
TOOLS = ("ffmpeg", "ffprobe")


def tool_paths(folder: Path | None = None) -> dict[str, Path]:
    folder = folder or paths.bin_dir()
    return {name: folder / f"{name}{EXE}" for name in TOOLS}


def installed() -> bool:
    return all(p.is_file() for p in tool_paths().values())


def bad_member(name: str) -> str | None:
    """Why archive member *name* is unsafe, else ``None``."""
    if not name or "\x00" in name:
        return "an empty or NUL name"
    for pure in (PurePosixPath(name), PureWindowsPath(name)):
        if pure.is_absolute() or pure.anchor or pure.drive:
            return f"an absolute path ({name})"
        if ".." in pure.parts:
            return f"a path that climbs out ({name})"
    return None


def _check_tar(tf: tarfile.TarFile) -> None:
    for m in tf.getmembers():
        why = bad_member(m.name)
        if why is None and not (m.isfile() or m.isdir()):
            why = f"a link or device ({m.name})"
        if why:
            raise Refusal(f"The FFmpeg download holds {why}; nothing was unpacked")


def _check_zip(zf: zipfile.ZipFile) -> None:
    for info in zf.infolist():
        why = bad_member(info.filename)
        mode = info.external_attr >> 16
        if why is None and stat.S_ISLNK(mode):
            why = f"a link ({info.filename})"
        if why:
            raise Refusal(f"The FFmpeg download holds {why}; nothing was unpacked")


def unpack(archive: Path, dest: Path) -> None:
    """Unpack *archive* into *dest* after checking every member."""
    dest.mkdir(parents=True, exist_ok=True)
    if archive.name.endswith(".zip"):
        with zipfile.ZipFile(archive) as zf:
            _check_zip(zf)
            zf.extractall(dest)
    else:
        with tarfile.open(archive, "r:*") as tf:
            _check_tar(tf)
            tf.extractall(dest, filter="data")


def _collect(stage: Path, out: Path) -> None:
    """Move ``ffmpeg``/``ffprobe`` found anywhere in *stage* into *out*."""
    out.mkdir(parents=True, exist_ok=True)
    for name, final in tool_paths(out).items():
        hits = [p for p in stage.rglob(final.name) if p.is_file()]
        if not hits:
            continue
        tmp = final.with_name(final.name + ".tmp")
        shutil.move(str(hits[0]), tmp)
        tmp.chmod(tmp.stat().st_mode | stat.S_IXUSR | stat.S_IXGRP | stat.S_IXOTH)
        procs.replace(tmp, final)


def install(on_progress: Callable[[float], None], cancelled: Callable[[], bool]) -> str:
    """Download and unpack this target's pin; returns the FFmpeg version. BLOCKING."""
    pin = engine_pins.FFMPEG[engine_pins.target()]
    out = paths.bin_dir()
    stage = out / ".stage"
    procs.delete(stage)
    stage.mkdir(parents=True)
    try:
        for i, asset in enumerate(pin.assets):
            if cancelled():
                raise procs.Cancelled("ffmpeg")
            archive = stage / asset.url.rsplit("/", 1)[-1]
            n = len(pin.assets)

            def progress(done: int, total: int, i: int = i, n: int = n) -> None:
                if total:
                    on_progress((i + done / total) / n * 0.9)

            ok, error = _host.download_to(
                archive,
                asset.url,
                sha256=asset.sha256,
                min_bytes=1_000_000,
                timeout_secs=600,
                on_progress=progress,
                allow_cross_host_redirects=True,
                label=f"motioncut ffmpeg {pin.version}",
            )
            if not ok:
                raise Refusal(f"The FFmpeg download was refused: {error}")
            unpack(archive, stage / f"x{i}")
            archive.unlink()
        _collect(stage, out)
    finally:
        procs.delete(stage)
    if not installed():
        raise Refusal("The FFmpeg download did not hold ffmpeg and ffprobe")
    on_progress(1.0)
    return pin.version


def system_ffmpeg() -> dict[str, Path] | None:
    """A system ffmpeg + ffprobe on ``PATH`` whose build has libx264, else ``None``."""
    found = {name: shutil.which(name) for name in TOOLS}
    if not all(found.values()):
        return None
    tools = {name: Path(str(p)).resolve() for name, p in found.items()}
    env = {k: os.environ[k] for k in ("SystemRoot", "LANG") if k in os.environ}
    try:
        code, text = procs.run(
            "ffmpeg-probe",
            [str(tools["ffmpeg"]), "-hide_banner", "-buildconf"],
            cwd=tools["ffmpeg"].parent,
            env=env,
            timeout=20,
        )
    except (OSError, procs.Cancelled, _host.SandboxUnavailableError):
        return None
    return tools if code == 0 and "--enable-libx264" in text else None
