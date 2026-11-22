# Requirements Document

## Introduction

Build phase 1 of `docs/PLAN.md`: the engine and the setup card. The app installs a pinned HyperFrames, a pinned FFmpeg and a browser into its own data folder, only when the user clicks, and proves it with a hard-coded sample that renders on macOS, Windows and Linux. Builds on `00-ui-design-system` for the card's parts.

Facts settled by the Phase 0 spike (`docs/spike-findings.md`, macOS arm64, 2026-11-23) are stated as facts. What it left open is marked **(verify in task 1)**.

**Out of scope:** agents, MCP tools and the job runner (spec 02, except the minimal install runner this phase needs); the editor (03); voice and captions models beyond their setup rows (04).

**Terms.**
- App data: the app's own data folder that Kiro Crew gives it.
- Engine: HyperFrames installed from `engine/package-lock.json` into `<app data>/engine/`.
- Pins: URLs and SHA-256 hashes in `backend/engine_pins.py`.
- Setup card: the first-run card with one row per item.
- Ready line: the one line the card collapses to, e.g. "Ready · HyperFrames 0.9.81 · FFmpeg 9.1" (the version comes from the pin; 8.1 on Linux and Windows).
- Target: one of six OS and chip pairs: macOS arm64/x64, Windows x64/arm64, Linux x64/arm64.

## Requirements

### 1. Manifest and backend hooks

1. `app.json` SHALL declare `backend.hooks.routes` and the page `/apps/motioncut` with `ui.entry` `dist/index.mjs`.
2. `app.json` SHALL NOT declare `setup.onInstall`, `onEnable` or other lifecycle scripts, because those run through `/bin/bash`.
3. The routes SHALL answer under `/api/apps/motioncut/` only, matching `permissions.api`.
4. Slow work SHALL run off the gateway's event loop, through the scaffold's job runner (`backend/jobs.py`, started by `backend.hooks.on_startup` and stopped by `on_shutdown`). This spec adds job kinds to `jobs.KINDS` only. Page-started installs SHALL use `ctx.job` if it fits. **(verify in task 1: hooks answer, `ctx.job` fits page-started work)**
5. Every mutating route SHALL call `ctx.require_owner` first, scrub served text with `ctx.scrub`, and audit with `ctx.audit`.
6. This spec SHALL add rows only to the `ENGINE_ROUTES` section of `backend/routes.py`.

### 2. Setup card

0. The setup card screen SHALL be built by `00-ui-design-system`, which owns all UI. This spec SHALL ship the routes and the row states the card reads.
1. The card SHALL show rows: Video engine, FFmpeg, Browser, Node, Voice and music (optional), Local voices (optional), Captions (optional).
2. Each row SHALL show what it is, its size, a button and a progress line. Nothing SHALL install without a click.
3. WHEN Video engine, FFmpeg and Browser are ready, THEN the card SHALL collapse to the ready line.
4. A failed row SHALL say what failed in plain words and SHALL offer Retry.
5. The Node row SHALL be read only: it SHALL name the Node 22+ Kiro Crew found, or what to install.

### 3. Video engine

1. The engine SHALL install by `npm ci` from the committed `engine/package-lock.json` into `<app data>/engine/`, with `--ignore-scripts` and `PUPPETEER_SKIP_DOWNLOAD=1`.
2. The pinned HyperFrames version (0.9.81) SHALL be shown on the row. `engine/package.json` and `engine/package-lock.json` are committed from the spike (lockfile sha256 `836c1df9…b9af`; one lockfile covers every OS's `@esbuild/*` package; `npm ci` took 4.5 s).
3. An update SHALL be a lockfile change in a new app version, never a runtime upgrade.

### 4. FFmpeg

1. The app SHALL fetch a static FFmpeg and ffprobe for the current target through the gateway's `asset_downloader.download_to(path, url, sha256=…)`, unpacked into `<app data>/bin/`.
2. `backend/engine_pins.py` SHALL hold the spike's pins (`docs/spike-findings.md`, "FFmpeg pins"): macOS arm64 (FFmpeg 9.1) and x64 (FFmpeg 8.0) from osxexperts.net, with **separate ffmpeg and ffprobe zip entries** (changed from Martin Riedl on 2026-11-23: that host answers 403 to the gateway downloader; osxexperts URLs carry no version, so an upstream update fails closed on the hash); Linux and Windows x64 and arm64 from BtbN's **month-end** autobuild `autobuild-2026-10-31-12-59` (FFmpeg 8.1, one archive with both tools in `bin/`). Only month-end BtbN tags SHALL be pinned, since daily tags are pruned. BtbN hashes are GitHub asset digests and SHALL be re-checked after the first real download.
2a. Loudness checks SHALL compare against the app's own reference values, because HyperFrames warns its loudness fixtures match only FFmpeg 8.0.1.
3. Archive members SHALL be checked so nothing unpacks outside `<app data>/bin/`.
4. IF a system FFmpeg with libx264 is found, THEN the row SHALL offer to use it instead.
5. FFmpeg binaries SHALL never be committed.

### 5. Browser and Node

1. The app SHALL look for Chrome or Chromium in each OS's usual places first.
2. IF none is found, THEN **Install browser** SHALL run `hyperframes browser ensure`.
3. Edge on Windows SHALL be used only if the spike shows it renders correctly. **(verify in task 1)**
4. Kiro Crew has no `ctx` seam for Node; its own lookup (`_find_node_binary`: nvm, then PATH) is private. The app SHALL ship its own lookup: an env override, then nvm, fnm, Volta and nvm-windows folders, then PATH, and SHALL check `node -v` is 22 or newer. (Spike: Node v25.2.0 found on this Mac.)

### 6. Running HyperFrames

1. Every run SHALL spawn `node` with the HyperFrames JS entry from `<app data>/engine`, never `npx` or a `.cmd` shim.
2. Every run SHALL get a minimal environment: `HYPERFRAMES_NO_TELEMETRY=1`, `DO_NOT_TRACK=1`, `HYPERFRAMES_NO_UPDATE_CHECK=1`, `HYPERFRAMES_SKIP_SKILLS=1`, `HYPERFRAMES_FFMPEG_PATH`, `HYPERFRAMES_FFPROBE_PATH`, `HYPERFRAMES_BROWSER_PATH`, `HYPERFRAMES_PYTHON` (for `tts`), a private `HOME`, `XDG_CONFIG_HOME`, `XDG_CACHE_HOME` and `TMPDIR` per run under app data, and no keys from the gateway. With these, the spike kept every cache under app data.
2a. Chrome cannot start its own sandbox inside Kiro Crew's Seatbelt sandbox (spike: "Failed to initialize sandbox", render fails). The runner SHALL try with Chrome's sandbox first and, on that failure, retry with `HYPERFRAMES_CHROME_SANDBOX=0`. Because Chrome then runs unsandboxed, compositions SHALL stay local-only: `--refuse-outside-files` and no web URLs.
3. Renders SHALL pass `--refuse-outside-files`.
4. Every child (node, Chrome, FFmpeg) SHALL be spawned through the gateway sandbox in strict mode (`kiro_crew.sandbox.sandboxed_spawn_argv` / `run_limited`), looked up only in `backend/_host.py`, like PPTX Maker. IF the seam is missing, THEN nothing SHALL be spawned. (Spike: Node, FFmpeg and Chrome render inside Seatbelt with `HYPERFRAMES_CHROME_SANDBOX=0`.) **(verify in task 1: `sandboxed_spawn_argv` strict mode itself, with `extra_writable_dirs` for app data)**
5. Every run SHALL start in its own process group. Cancel SHALL `killpg` (TERM, then KILL) on macOS and Linux, then kill any process whose `--user-data-dir` is under the job's private `TMPDIR`, because Puppeteer starts Chrome outside the group. (Spike, macOS: 0 node, ffmpeg or Chrome left after cancel; `ps` is refused in the sandbox, `pgrep -g` works.) Windows SHALL use a Job Object or `taskkill /T /F`. **(verify in task 1: Windows)**
6. Progress lines SHALL be parsed and failures SHALL become one plain reason.

### 7. Sample project

1. A hard-coded 3-second sample project SHALL ship in the repo and render to MP4 from the setup card ("Render a test").
2. The sample SHALL use only bundled fonts and local files.

### 8. Cross-OS and CI

1. Paths SHALL use `pathlib`; no shell strings, no `/` joins, no `~`. Folder names with spaces and Unicode SHALL work.
2. On Windows, renders SHALL write to a temporary name and rename; deletes SHALL retry briefly and then name the busy file.
3. CI SHALL stay the one light ubuntu-latest job (lint, typecheck, unit tests). No render in CI for now (owner's call, 2026-11-23).
4. The phase SHALL be done when CI is green and a hand check passes on this Mac. Windows and Linux in-host behaviour SHALL be listed as unverified in the README until someone checks them.
