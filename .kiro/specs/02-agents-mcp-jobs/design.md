# Design Document: 02-agents-mcp-jobs

## Overview

Two processes share one folder. The tool server (sandboxed, started by Kiro Crew per agent) and the backend (in the gateway) never call each other. Requests and results are files.

```
agent ─▶ tool server (mcp/server.py, stdio)
             │ file_write / file_edit / check / snapshot  (fast, in-process)
             │ render_start / narrate / …                 (slow)
             ▼
   <project>/jobs/<id>.request.json ─▶ job runner (backend) ─▶ hf_runner
             ▲                                   │
             └──────── jobs/<id>.json ◀──────────┘
page (Home, editor) ─▶ backend routes ─▶ same project files
```

Source: `docs/PLAN.md` ("Agents", "Agent tools", "Projects on disk", "Jobs"), 2026-11-23.

**Settled by the spike:** `autoApprove` is stripped from app agents; `workerAutoApprove` covers the app's own worker slots only; agent placeholders `{APP_DATA}`, `{UV_BIN}`, `{HOST_PATH}`, `{PATH_SEP}` are what PPTX Maker uses; `check` and `snapshot` need no sign-in.

**To confirm in implementation (task 1):** the server starts live from a bare app; Python and `mcp` resolve on Windows; the sandbox hides `secrets/` from the server; `createChat({ slotKey })`; the tool server's sandbox can write project folders.

## Confirmed

From the installed Kiro Crew source and an end-to-end run on this Mac (2026-11-23):

- An agent file's `mcpServers` entry reaches kiro-cli as written. The bare `python` and relative-script rewrite (`kiro_crew/apps/bridges_mcp.py` `resolve_stdio_command`) applies only to **manifest-level** `mcpServers`, so `python mcp/server.py` failed to start (no `python` on stock macOS, and the script resolved against the chat's folder). The agents launch `{UV_BIN} run --no-project --quiet --python >=3.11 {APP_ROOT}/mcp/server.py --data {APP_DATA}`, the same bundled `uv` PPTX Maker uses. The server still puts the app root on `sys.path` itself, so it runs from any folder.
- `{APP_ROOT}` and `{APP_DATA}` render in agent files (`apps/agent_template_values.py`); the server gets its data folder as `--data {APP_DATA}`.
- The tool server is standard library only (newline-delimited JSON-RPC), so there is **no root `requirements.txt`** and no pip install into the gateway.
- `styles/plain/` is dropped: spec 05 part A's presets (`styles/<id>/starter/`) are the starters; `project_create` defaults to `plain` if one ever exists, else the first style.
- End to end, with the real `kiro_crew.sandbox` strict spawn: `project_create` → `file_write` → `block_add` → `check` (15 s) → `snapshot` (3 stills, 2.5 s) → `render_start` (28 s draft MP4 in 12 s, h264 1920x1080, 840 frames).
- Still open: the server starting live inside Kiro Crew, `secrets/` hidden from it, `createChat({ slotKey })`, Windows.

## Where each tool runs

`check` and `snapshot` start Chrome. They run in the job runner so one place owns the Chrome-sandbox fallback (`HYPERFRAMES_CHROME_SANDBOX=0`, spec 01) and the sandboxed spawn.

| Tool | Runs in | Why |
| --- | --- | --- |
| `project_create`, `project_read` | MCP process | Files only |
| `style_list`, `style_read`, `block_list`, `block_add` | MCP process | Files only |
| `file_write`, `file_edit`, `file_read` | MCP process | Files only; quick lint is static |
| `notes_open`, `note_done` | MCP process | Files only |
| `check` | Job runner (waits) | Starts Chrome |
| `snapshot` | Job runner (waits) | Starts Chrome |
| `render_start`, `render_status` | Job runner / MCP reads job file | Slow; one render at a time |
| `narrate`, `music_make`, `sfx_make` | Job runner | Needs the key in `secrets/` |
| `voice_list` | Job runner (waits) | ElevenLabs needs the key |
| `music_pick` | MCP process | Library files only |
| `style_analyze` | Job runner | Slow; FFmpeg and Chrome |
| `style_save` | MCP process | Files only |

Every engine child in the job runner goes through the gateway sandbox via `backend/_host.py`, like PPTX Maker.

## Layout

| Path | Job |
| --- | --- |
| `agents/motioncut-{director,quick,composer,stylist}.json` | Agent files, `mcpServers.motioncut` |
| `prompts/*.md` | One short prompt per agent |
| `skills/motioncut/SKILL.md`, `references/*.md` | Format rules, style format, blocks, loop, pacing |
| `mcp/server.py` | Tool server; thin over `backend/` pure modules that import nothing from the gateway |
| `requirements.txt` | `mcp` only. Root placement is unsure: PPTX Maker warns a root file makes a registry install pip into the gateway; the review says the gateway installs it into `data/.kirocrew-deps/` **(verify in task 1)** |
| `backend/projects.py` | Create, read, list, move projects folder |
| `backend/safe_path.py` | Resolve and contain every path; shared by server and routes |
| `backend/jobs.py` | Scaffold hooks exist; add kinds, request-file watcher, cancel watch, one-render lock, restart sweep |
| `backend/lint.py` | Quick lint after each write |
| `styles/plain/` | The one starter style this phase needs |
| `backend/routes.py` (`PROJECT_ROUTES`) | Projects and jobs routes |

## Job file shapes

`request.json`: `{id, kind, project, args, createdAt}`. `job.json`: `{id, kind, state: queued|running|done|failed|cancelled, progress, message, result, startedAt, endedAt}`. Writes are atomic (temp + rename).

## Refresh signal

`file_write` touches `<project>/.changed` with a counter. The page polls `GET projects/{id}/changed` only while visible.

## Testing

pytest: path containment (`..`, absolute, symlink, Windows drive and UNC), job state machine with a fake runner, restart sweep, one-render lock, project create shape, each tool's happy path with a fake engine. One end-to-end test drives the server over stdio.
