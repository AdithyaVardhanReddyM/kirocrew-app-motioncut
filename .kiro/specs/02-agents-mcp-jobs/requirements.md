# Requirements Document

## Introduction

Build phase 2 of `docs/PLAN.md`: the four agents, the app's own MCP server, the job runner, project folders, the projects Home, and the Guided and Quick flows with the check → snapshot → fix loop. Builds on `01-engine-setup` (runner, processes, paths).

Corrected from the plan by `PLAN-REVIEW.md` (#1, #7, #12 to #17): app MCP tools **prompt the user on every call** (the host strips `autoApprove` from app servers), the general write tool is dropped, and each tool's process is fixed in one table. The spike (`docs/spike-findings.md`) settled the approval facts from the gateway source; what it left open is marked **(verify in task 1)**.

**Out of scope:** the editor (03); narration, music and sound tools beyond stubs (04); the 12 built-in styles and the block library (05; this phase uses one plain starter style); learned styles (06); the side-panel tab (07).

**Terms.**
- Project: one folder under the projects folder, laid out as in the plan ("Projects on disk").
- Tool server: `mcp/server.py`, Python over stdio, declared in each agent file's `mcpServers`.
- Job: a slow task (render, narrate, music, sound, analysis, install) run by the job runner.
- Job runner: one runner inside the app's backend that reads `jobs/<id>.request.json` files.
- Loop: write scene → `check` → `snapshot` → look → fix, until clean.

## Requirements

### 1. Agents

1. `app.json` `agents` SHALL list `motioncut-director`, `motioncut-quick`, `motioncut-composer` and `motioncut-stylist`, each a JSON file in `agents/`.
2. Each agent SHALL have a short prompt in `prompts/` and the skill `skills/motioncut/SKILL.md` with its references: HyperFrames format rules, style file format, block library, the loop, pacing rules.
3. The director SHALL interview (audience, length, ratio, tone, data, narrated or text-only), write `brief.md` and `storyboard.md`, pick a style, then hand scenes to the composer.
4. Quick SHALL turn pasted text, a URL or a table into a storyboard and a first cut in one pass, then ask what to change.
5. The composer SHALL be a subagent only and SHALL never talk to the user.
6. The stylist SHALL be declared now; its flow lands in spec 06.
7. No agent SHALL have a general write or shell tool in `tools`; agents get `@motioncut/*` plus `read`, `glob`, `grep` (Quick also `web_fetch`). Writing only through `file_write`/`file_edit` is a prompt rule as well, since it cannot be fenced without also fencing the tool server.
8. The director and Quick SHALL name the composer in `toolsSettings.subagent.availableAgents` and `trustedAgents`, and their prompts SHALL name it.
9. The four agent files and `skills/motioncut` are already in the frozen manifest; this spec fills them in.

### 2. Tool server

1. Each agent file SHALL declare the tool server in `mcpServers` the way PPTX Maker declares `sdpm` (stdio = no `url`; confirmed in code). **(verify in task 1: it starts live from a bare app)**
2. The server SHALL offer: `project_create`, `project_read`, `style_list`, `style_read`, `block_list`, `block_add`, `file_write`, `file_edit`, `file_read`, `check`, `snapshot`, `render_start`, `render_status`, `notes_open`, `note_done`.
3. `voice_list`, `narrate`, `music_pick`, `music_make`, `sfx_make`, `style_analyze` and `style_save` SHALL exist and answer "not set up yet" until specs 04 and 06.
4. Every path a tool takes SHALL be resolved and refused if it leaves the project folder.
5. Every app MCP tool call in a user's chat SHALL show an approval prompt. The gateway strips `autoApprove` from app agent files (`platform/governance.py` `strip_ungoverned_auto_approve`); agent files SHALL NOT carry it. `permissions.workerAutoApprove: true` with `ctx.auto_approve` skips the prompt only for sessions on the **app's own worker slots** (session-wide, owner-approved, 24 h cap); chats the user opens with `createChat`/`openChat` are not covered. v1 SHALL accept the prompts and keep the tool set small. Using a worker slot for the composer is a later choice for the conductor.
5a. Every tool SHALL be listed in `app.json` `permissions.mcpTools` and in each agent's `tools` (already frozen; a test checks they match). A new tool SHALL be added in both. More than 10 tools shows a "review carefully" warning at install; 22 are declared, so the warning is accepted.
5b. Each tool SHALL run where the table in `design.md` ("Where each tool runs") says: the MCP process or the job runner.
6. `file_write` and `file_edit` SHALL run a quick lint after each write and tell the editor to refresh.
7. `check` SHALL return `hyperframes check --json` findings as plain lines. `snapshot` SHALL return PNG stills as images.

### 3. Job runner

1. All slow work SHALL run in the scaffold's runner (`backend/jobs.py`, `on_startup`/`on_shutdown`). Page-started jobs SHALL use `ctx.job`; MCP-started jobs SHALL use request files, because the tool server cannot call `ctx.job`. This spec adds job kinds and the request-file watcher.
2. A request SHALL be a `jobs/<id>.request.json` file; progress and result SHALL go to `jobs/<id>.json`; cancel SHALL be a `jobs/<id>.cancel` file.
3. At most one render SHALL run at a time per machine; other jobs SHALL queue.
4. A tool for slow work SHALL write a request and wait up to its timeout, then hand back a job id.
5. WHEN the gateway restarts, THEN a job that was running SHALL show failed with "stopped by a restart" and SHALL NOT restart on its own.
6. The tool server SHALL never read `secrets/`. **(verify in task 1: the masked folder is hidden from the server and readable by the backend)**

### 4. Projects and Home

1. `project_create(title, ratio, style)` SHALL make a folder from the style's starter with `project.json`, `brief.md`, `storyboard.md`, `index.html`, `compositions/`, `assets/`, `audio/`, `notes.json`, `jobs/`, `renders/`.
2. Projects SHALL live under `<app data>/projects` in v1. Moving the folder SHALL wait until the spike shows the sandboxed tool server can write there. **(verify in task 1)**
3. Home SHALL show three start buttons (Guided, Quick, Learn a style). Each SHALL call `createChat({ slotKey, agent, title })`, store the `slotKey` in `project.json`, then `openChat({ slotKey })`. `openChat({ agent })` alone gives no key. **(verify in task 1)** The screen is built by `00-ui-design-system`.
4. Home SHALL show a grid of project cards with poster frame, title, length, ratio, style and last render.
5. Routes SHALL go in the `PROJECT_ROUTES` section under `/api/apps/motioncut/`; each `{param}` is one segment; mutating routes SHALL call `ctx.require_owner`, scrub and audit.
6. The page and the agents SHALL never talk directly. Both SHALL read and write the same project files.

### 5. The loop

1. The composer SHALL write each scene, run `check`, take snapshots, look, fix, and repeat until `check` is clean or a fix limit is hit.
2. The composer SHALL report back to the director with what it built and what it could not fix.
3. A first cut SHALL render through `render_start` as a job, with a render report.

### 6. Done

1. The phase SHALL be done when CI is green and a Guided and a Quick video each render on this Mac.
