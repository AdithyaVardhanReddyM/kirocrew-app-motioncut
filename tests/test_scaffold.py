"""Contract tests for the frozen scaffold: manifest, agents, hooks, ignore rules."""

from __future__ import annotations

import asyncio
import json
from pathlib import Path

from backend import jobs, routes

FROZEN_KEYS = {
    "name", "version", "displayName", "description", "author", "license",
    "minKiroCrewVersion", "tags", "defaultEnabled", "agents", "skills", "permissions",
    "credentialMasks", "dependencies", "backend", "ui", "contributes", "platform",
    "iconPath", "heroImage", "heroImageDark", "heroImageDetail", "heroImageDetailDark",
    "screenshots", "screenshotsDark", "highlights", "useCases",
}


def _manifest(app_root: Path) -> dict:
    return json.loads((app_root / "app.json").read_text(encoding="utf-8"))


def test_manifest_keys_are_frozen(app_root: Path) -> None:
    # iconPath arrived with the owner's icon (spec 00); the store fields arrived in spec 07.
    assert set(_manifest(app_root)) == FROZEN_KEYS


def test_every_mcp_tool_is_declared_and_used(app_root: Path) -> None:
    m = _manifest(app_root)
    declared = set(m["permissions"]["mcpTools"])
    used: set[str] = set()
    for rel in m["agents"]:
        agent = json.loads((app_root / rel).read_text(encoding="utf-8"))
        used |= {t for t in agent["tools"] if t.startswith("@motioncut/")}
    assert used == declared


def test_no_agent_has_a_general_write_tool(app_root: Path) -> None:
    for rel in _manifest(app_root)["agents"]:
        agent = json.loads((app_root / rel).read_text(encoding="utf-8"))
        assert not {"write", "fs_write", "shell", "execute_bash"} & set(agent["tools"]), rel
        assert "autoApprove" not in json.dumps(agent), rel


def test_tool_server_launch_needs_no_path_lookup(app_root: Path) -> None:
    """Kiro Crew passes an agent file's server command to kiro-cli as written.

    A bare ``python`` is looked up on PATH (missing on stock macOS) and a relative
    script resolves against the chat's folder, so the server never starts. Only the
    host placeholders give absolute paths.
    """
    for rel in _manifest(app_root)["agents"]:
        server = json.loads((app_root / rel).read_text(encoding="utf-8"))["mcpServers"]["motioncut"]
        assert server["command"] == "{UV_BIN}", rel
        assert "{APP_ROOT}/mcp/server.py" in server["args"], rel
        assert server["args"][server["args"].index("--data") + 1] == "{APP_DATA}", rel


def test_parents_can_reach_the_composer(app_root: Path) -> None:
    for name in ("director", "quick"):
        agent = json.loads((app_root / f"agents/motioncut-{name}.json").read_text(encoding="utf-8"))
        assert agent["toolsSettings"]["subagent"]["availableAgents"] == ["motioncut-composer"]


def test_ui_dist_is_not_ignored(app_root: Path) -> None:
    lines = (app_root / ".gitignore").read_text(encoding="utf-8").splitlines()
    rules = [ln.strip() for ln in lines if ln.strip() and not ln.startswith("#")]
    assert not any(r.rstrip("/") in {"dist", "ui/dist", "/ui/dist"} for r in rules)


def test_register_routes_returns_records(ctx) -> None:
    records = routes.register_routes(ctx)
    assert all(r.path.startswith("/") and r.method in {"GET", "POST", "PUT", "DELETE"} for r in records)
    assert ctx.health.issues == []


def test_job_hooks_start_and_stop(ctx) -> None:
    asyncio.run(jobs.on_startup(ctx))
    assert jobs.state() == {"running": True, "job_sdk": True}
    asyncio.run(jobs.on_shutdown(ctx))
    assert jobs.state()["running"] is False


def test_job_hooks_report_missing_job_sdk(ctx) -> None:
    ctx.job = None
    asyncio.run(jobs.on_startup(ctx))
    assert jobs.state()["job_sdk"] is False
    assert ctx.health.issues


def test_manifest_asks_for_the_job_runner(app_root: Path) -> None:
    # Kiro Crew builds ctx.job only for apps whose manifest grants "jobs": true
    # (kiro_crew/apps/context.py); without it the setup card cannot install anything.
    assert _manifest(app_root)["permissions"].get("jobs") is True
