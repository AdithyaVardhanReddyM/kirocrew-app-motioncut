"""Browser row: use Chrome or Chromium already on the machine, else ``browser ensure``.

Edge on Windows is not used: the spike did not show it renders correctly.
"""

from __future__ import annotations

import os
import shutil
import sys
from pathlib import Path

from .. import hf_runner, paths


def candidates(env: dict[str, str] | None = None, home: Path | None = None) -> list[Path]:
    env = dict(os.environ) if env is None else env
    home = home or Path.home()
    if sys.platform == "darwin":
        apps = [Path("/Applications"), home / "Applications"]
        names = [
            ("Google Chrome.app", "Google Chrome"),
            ("Chromium.app", "Chromium"),
            ("Google Chrome for Testing.app", "Google Chrome for Testing"),
        ]
        return [a / app / "Contents" / "MacOS" / exe for a in apps for app, exe in names]
    if sys.platform.startswith("win"):
        roots = [env.get(k) for k in ("PROGRAMFILES", "PROGRAMFILES(X86)", "LOCALAPPDATA")]
        return [
            Path(r) / sub
            for r in roots
            if r
            for sub in (
                Path("Google/Chrome/Application/chrome.exe"),
                Path("Chromium/Application/chrome.exe"),
            )
        ]
    found = [
        shutil.which(n, path=env.get("PATH"))
        for n in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser")
    ]
    fixed = [Path("/usr/bin/google-chrome"), Path("/opt/google/chrome/chrome"), Path("/snap/bin/chromium")]
    return [Path(p) for p in found if p] + fixed


def find_system() -> Path | None:
    for path in candidates():
        if path.is_file() and os.access(path, os.X_OK):
            return path
    return None


def ensure(key: str, tools: hf_runner.Tools) -> Path:
    """Run ``hyperframes browser ensure`` then ``browser path``. BLOCKING."""
    hf_runner.run(tools, ["browser", "ensure"], key=key, cwd=paths.data(), timeout=900)
    text = hf_runner.run(tools, ["browser", "path"], key=key, cwd=paths.data(), timeout=60)
    for line in reversed(text.splitlines()):
        path = Path(line.strip())
        if line.strip() and path.is_absolute() and path.is_file():
            return path
    raise hf_runner.Refusal("HyperFrames did not report where it put the browser")
