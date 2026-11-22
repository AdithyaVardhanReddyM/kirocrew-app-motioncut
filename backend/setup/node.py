"""Find Node 22+ ourselves: Kiro Crew has no seam for it (spike row 25).

Order: ``MOTIONCUT_NODE`` env override, then nvm, fnm, Volta and nvm-windows
folders (newest version first), then ``PATH``. The version comes from the
folder name when it has one, else from ``node -v``.
"""

from __future__ import annotations

import os
import re
import shutil
import sys
from dataclasses import dataclass
from pathlib import Path

from .. import _host

MIN_MAJOR = 22
ENV_OVERRIDE = "MOTIONCUT_NODE"
WINDOWS = sys.platform.startswith("win")
EXE = "node.exe" if WINDOWS else "node"

_VERSION = re.compile(r"v?(\d+)\.(\d+)\.(\d+)")


@dataclass(frozen=True)
class Node:
    path: Path
    version: str

    @property
    def major(self) -> int:
        m = _VERSION.match(self.version)
        return int(m.group(1)) if m else 0


def parse_version(text: str) -> tuple[int, int, int] | None:
    m = _VERSION.search(text.strip())
    return (int(m.group(1)), int(m.group(2)), int(m.group(3))) if m else None


def _versioned(root: Path, sub: tuple[str, ...]) -> list[Path]:
    """``root/<vX.Y.Z>/<sub>/node`` candidates, newest first."""
    if not root.is_dir():
        return []
    found = []
    for child in root.iterdir():
        v = parse_version(child.name)
        if v:
            found.append((v, child.joinpath(*sub, EXE)))
    return [p for _, p in sorted(found, reverse=True)]


def candidates(env: dict[str, str] | None = None, home: Path | None = None) -> list[Path]:
    env = dict(os.environ) if env is None else env
    home = home or Path.home()
    out: list[Path] = []
    if env.get(ENV_OVERRIDE):
        out.append(Path(env[ENV_OVERRIDE]))
    bin_sub = () if WINDOWS else ("bin",)
    nvm = Path(env["NVM_DIR"]) if env.get("NVM_DIR") else home / ".nvm"
    out += _versioned(nvm / "versions" / "node", ("bin",))
    fnm_roots = [Path(env["FNM_DIR"])] if env.get("FNM_DIR") else []
    fnm_roots += [home / ".local" / "share" / "fnm", home / ".fnm", home / "Library" / "Application Support" / "fnm"]
    if env.get("APPDATA"):
        fnm_roots.append(Path(env["APPDATA"]) / "fnm")
    for root in fnm_roots:
        out += _versioned(root / "node-versions", ("installation", *bin_sub))
    volta = Path(env["VOLTA_HOME"]) if env.get("VOLTA_HOME") else home / ".volta"
    out += _versioned(volta / "tools" / "image" / "node", bin_sub)
    if env.get("NVM_HOME"):  # nvm-windows
        out += _versioned(Path(env["NVM_HOME"]), ())
    if env.get("NVM_SYMLINK"):
        out.append(Path(env["NVM_SYMLINK"]) / EXE)
    on_path = shutil.which("node", path=env.get("PATH"))
    if on_path:
        out.append(Path(on_path))
    return out


def _version_of(path: Path) -> str | None:
    for part in reversed(path.parts):
        v = parse_version(part)
        if v and part.lstrip("v")[0].isdigit():
            return f"v{v[0]}.{v[1]}.{v[2]}"
    from .. import procs

    try:
        _, out = procs.run(
            "node-version", [str(path), "-v"], cwd=path.parent, env=_probe_env(), timeout=15
        )
    except (OSError, procs.Cancelled, _host.SandboxUnavailableError):
        return None
    v = parse_version(out)
    return f"v{v[0]}.{v[1]}.{v[2]}" if v else None


def _probe_env() -> dict[str, str]:
    keep = ("SystemRoot", "LANG", "LC_ALL")
    return {k: os.environ[k] for k in keep if k in os.environ}


def find() -> tuple[Node | None, str]:
    """The first Node 22+ found, and a plain line for the card."""
    older: Node | None = None
    for path in candidates():
        if not path.is_file():
            continue
        path = path.resolve()
        version = _version_of(path)
        if not version:
            continue
        node = Node(path, version)
        if node.major >= MIN_MAJOR:
            return node, f"Node {version}"
        older = older or node
    if older:
        return None, f"Found Node {older.version}; Motioncut needs Node {MIN_MAJOR} or newer from nodejs.org"
    return None, f"Install Node {MIN_MAJOR} or newer from nodejs.org"


def npm_cli(node: Path) -> Path | None:
    """npm's JS entry next to *node*, so npm runs as ``node npm-cli.js``."""
    for base in (node.parent / "node_modules", node.parent.parent / "lib" / "node_modules"):
        cli = base / "npm" / "bin" / "npm-cli.js"
        if cli.is_file():
            return cli
    return None
