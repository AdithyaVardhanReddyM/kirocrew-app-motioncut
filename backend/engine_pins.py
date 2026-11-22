"""Pinned engine versions, FFmpeg download URLs and their SHA-256 hashes.

Source: ``docs/spike-findings.md`` ("FFmpeg pins"), 2026-11-23. An update is a
change to this file in a new app version, never a runtime upgrade.

* macOS: Martin Riedl's signed, notarized builds (FFmpeg 9.1), one zip per tool.
  Intel macOS release builds stop in January 2027.
* Linux and Windows: BtbN's month-end autobuild (FFmpeg 8.1), one archive with
  both tools under ``bin/``. Only month-end tags are pinned: daily tags are
  pruned. shortcut: BtbN hashes are GitHub asset digests, not a local
  download; re-check them after the first real download on each OS.
"""

from __future__ import annotations

import platform
import sys
from dataclasses import dataclass

HYPERFRAMES_VERSION = "0.9.81"

#: sha256 of ``engine/package-lock.json``; the install refuses a different lockfile.
LOCKFILE_SHA256 = "836c1df9a514a6f7f0fae947715fd7fc4e91307c2af23ab6cae2ab95f495b9af"


@dataclass(frozen=True)
class Asset:
    url: str
    sha256: str
    #: Approximate download size in MB, shown on the setup card.
    size_mb: int


@dataclass(frozen=True)
class FFmpegPin:
    version: str
    assets: tuple[Asset, ...]


_RIEDL = "https://ffmpeg.martin-riedl.de/download/macos"
_BTBN = (
    "https://github.com/BtbN/FFmpeg-Builds/releases/download/autobuild-2026-10-31-12-59/"
    "ffmpeg-n8.1.3-27-g8dca1586f4-"
)

FFMPEG: dict[str, FFmpegPin] = {
    "macos-arm64": FFmpegPin(
        "9.1",
        (
            Asset(
                f"{_RIEDL}/arm64/1795207104_9.1/ffmpeg.zip",
                "1f66e9a690a7f1c9e60b012379f8869c11818d1797f45b21dbb2f2564ba61ae1",
                29,
            ),
            Asset(
                f"{_RIEDL}/arm64/1795207104_9.1/ffprobe.zip",
                "6ef2df5f575042923a28537ab37adf936f28bf3e7b85de23a1447ed447ec1dbd",
                29,
            ),
        ),
    ),
    "macos-x64": FFmpegPin(
        "9.1",
        (
            Asset(
                f"{_RIEDL}/amd64/1795212433_9.1/ffmpeg.zip",
                "35b3d82cccc2c1d644d49d15f5e57eb913a08ef68f798042c90eecec62c51f1e",
                34,
            ),
            Asset(
                f"{_RIEDL}/amd64/1795212433_9.1/ffprobe.zip",
                "41ca7b7cba7992e33f1da3f1bf54db8ec103a4d387b1bfac3162062e8b1074ad",
                34,
            ),
        ),
    ),
    "linux-x64": FFmpegPin(
        "8.1",
        (
            Asset(
                f"{_BTBN}linux64-gpl-8.1.tar.xz",
                "41e9c565594c390622cf968d82fa4135d9e9a11d06c1515644288cbc844e3380",
                110,
            ),
        ),
    ),
    "linux-arm64": FFmpegPin(
        "8.1",
        (
            Asset(
                f"{_BTBN}linuxarm64-gpl-8.1.tar.xz",
                "a08c0ee6e1c4e02139344b303002dcc7c37cf125d639f1fbd15dabee40fcb525",
                100,
            ),
        ),
    ),
    "windows-x64": FFmpegPin(
        "8.1",
        (
            Asset(
                f"{_BTBN}win64-gpl-8.1.zip",
                "401dffcf14c301082e1fc03b0bc876b92ea676bfc521fc56e80a1537d137034f",
                150,
            ),
        ),
    ),
    "windows-arm64": FFmpegPin(
        "8.1",
        (
            Asset(
                f"{_BTBN}winarm64-gpl-8.1.zip",
                "40029da82e02abf0d12491e23666e710b7a8943d13501594cf38e6135b95efba",
                140,
            ),
        ),
    ),
}


def target(system: str | None = None, machine: str | None = None) -> str:
    """This machine's pin key, e.g. ``macos-arm64``. Raises for an unknown pair."""
    system = system or sys.platform
    machine = (machine or platform.machine()).lower()
    os_name = (
        "macos"
        if system == "darwin"
        else "windows"
        if system.startswith("win")
        else "linux"
        if system.startswith("linux")
        else system
    )
    chip = (
        "arm64"
        if machine in {"arm64", "aarch64"}
        else "x64"
        if machine in {"x86_64", "amd64", "x64"}
        else machine
    )
    key = f"{os_name}-{chip}"
    if key not in FFMPEG:
        raise ValueError(f"Motioncut has no FFmpeg build for {key}")
    return key
