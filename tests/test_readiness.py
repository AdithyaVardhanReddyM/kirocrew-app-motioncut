"""Spec 07: KiroCrewApps readiness rules R1-R5 and the store fields, checked on this tree.

Rules: kirodotdev/KiroCrewApps review/app-readiness-rules.md. Store fields and the
tag-to-category table: kirodotdev/KiroCrew docs/app-kit/publishing-guide.md sections 3-4.
"""

from __future__ import annotations

import json
import re
import shutil
import struct
import subprocess
from pathlib import Path

import pytest

IMAGE_KEYS = ("iconPath", "heroImage", "heroImageDark", "heroImageDetail", "heroImageDetailDark")
LIST_IMAGE_KEYS = ("screenshots", "screenshotsDark")
# publishing-guide.md section 3, the Productivity and Agents & Automation rows we may use.
CATEGORY_TAGS = {"productivity", "reports", "files", "agents", "automation", "workflows", "visualization"}
INSTALL_STATE = ("data/", ".app_secret", "installed.json", "app-crons.json")


def _manifest(app_root: Path) -> dict:
    return json.loads((app_root / "app.json").read_text(encoding="utf-8"))


def _referenced(m: dict) -> list[str]:
    """Every repo-relative path app.json names (ui entries resolve under ui/)."""
    paths = [m["ui"]["entry"] and f"ui/{m['ui']['entry']}"]
    paths += [f"ui/{t['entry']}" for t in m.get("contributes", {}).get("panelTabs", [])]
    paths += list(m["agents"]) + [f"{s}/SKILL.md" for s in m["skills"]]
    paths += [m[k] for k in IMAGE_KEYS if k in m]
    paths += [p for k in LIST_IMAGE_KEYS for p in m.get(k, [])]
    for hook in m["backend"]["hooks"].values():
        paths.append(hook.split(":")[0].replace(".", "/") + ".py")
    return paths


def _git(app_root: Path, *args: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(["git", *args], cwd=app_root, capture_output=True, text=True, check=False)


def _in_git(app_root: Path) -> bool:
    return shutil.which("git") is not None and _git(app_root, "rev-parse").returncode == 0


def test_r1_every_referenced_file_exists(app_root: Path) -> None:
    missing = [p for p in _referenced(_manifest(app_root)) if not (app_root / p).is_file()]
    assert missing == []


def test_r1_no_referenced_file_is_ignored_or_uncommitted(app_root: Path) -> None:
    if not _in_git(app_root):
        pytest.skip("not a git checkout")
    paths = _referenced(_manifest(app_root))
    ignored = _git(app_root, "check-ignore", "--no-index", *paths).stdout.split()
    assert ignored == []


def test_r2_manifest_shapes(app_root: Path) -> None:
    m = _manifest(app_root)
    assert isinstance(m["permissions"], dict)
    assert all(isinstance(s, str) for s in m["skills"])
    assert m["ui"]["entry"].endswith(".mjs")
    assert all(t["entry"].endswith(".mjs") for t in m["contributes"]["panelTabs"])
    assert re.fullmatch(r"\d+\.\d+\.\d+(?:[-+][\w.]+)?", m["version"])
    assert re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", m["name"])


def test_r3_skill_text_has_no_hardcoded_loopback(app_root: Path) -> None:
    for rel in _manifest(app_root)["skills"]:
        for f in (app_root / rel).rglob("*.md"):
            assert not re.search(r"127\.0\.0\.1:\d+|localhost:\d+", f.read_text(encoding="utf-8")), f


def test_r4_store_metadata(app_root: Path) -> None:
    m = _manifest(app_root)
    for key in (*IMAGE_KEYS, "screenshots", "highlights", "useCases"):
        assert m.get(key), key
    for p in [m[k] for k in IMAGE_KEYS] + [p for k in LIST_IMAGE_KEYS for p in m.get(k, [])]:
        assert not p.startswith("/") and ".." not in p.split("/") and p.endswith(".png"), p
    assert len(m["highlights"]) <= 12 and all(len(h) <= 300 for h in m["highlights"])
    assert set(m["tags"]) & CATEGORY_TAGS, "tags would file the app under Other"
    assert all(t == t.lower() for t in m["tags"])


def test_r4_icon_is_512_and_opaque(app_root: Path) -> None:
    head = (app_root / _manifest(app_root)["iconPath"]).read_bytes()[:26]
    assert head[:8] == b"\x89PNG\r\n\x1a\n"
    width, height, _depth, color_type = struct.unpack(">IIBB", head[16:26])
    assert (width, height) == (512, 512)
    assert color_type in (0, 2), "icon has an alpha channel"  # 0 grey, 2 RGB: no alpha


def test_r5_no_install_state_is_committed(app_root: Path) -> None:
    if not _in_git(app_root):
        pytest.skip("not a git checkout")
    files = _git(app_root, "ls-files").stdout.splitlines()
    bad = [f for f in files if any(f == s or f.startswith(s) for s in INSTALL_STATE)]
    assert bad == []
