# Design Document: 01-engine-setup

## Overview

The backend runs inside the gateway (`backend.hooks.routes`). It owns three things in this phase: the pins, the installers, and one HyperFrames runner. The setup card calls routes; slow work goes to a small thread pool that the job runner of spec 02 later replaces.

```
setup card ─▶ /api/apps/motioncut/setup/* ─▶ installers (engine, ffmpeg, browser)
                                                 │ asset_downloader + sha256
                                                 ▼
                                         <app data>/engine, /bin
                                                 │
"Render a test" ─▶ hf_runner.run(["render", sample], env=minimal) ─▶ sample.mp4
```

Source: `docs/PLAN.md` ("Setup card", "Engine install", "Cross-OS"), 2026-11-23. Ideas carried over from Polly's wrapper (`backend/src/polly_backend/departments/engine/hyperframes.py` in polly-app): progress parsing, one-line refusals, cancel by process group. Copied and adapted, not shared.

**To confirm in implementation (task 1):** only what "Still open" lists below.

## Confirmed (Phase 0 spike, `docs/spike-findings.md`, macOS arm64)

| Fact | Result |
| --- | --- |
| HyperFrames 0.9.81 via `npm ci --ignore-scripts`, `PUPPETEER_SKIP_DOWNLOAD=1` | Works; lockfile committed in `engine/` |
| 3 s sample render with static FFmpeg and system Chrome | Works only with `HYPERFRAMES_CHROME_SANDBOX=0` inside Seatbelt |
| Cancel by group | Works on macOS, plus a Chrome `--user-data-dir` backstop |
| `check`, `snapshot`, `timeline`, `measure`, `beats`, `tts` | No sign-in needed |
| `hooks.routes` in-gateway under `/api/apps/<app>/` | Confirmed in code (`apps/manifest.py`) |
| Node seam | None; app ships its own lookup |
| FFmpeg pins | Chosen for six targets (see spike file) |

CLI flags as verified are in the spike file's "CLI flags" table; use them as written.

**Still open (task 1):** strict-mode `sandboxed_spawn_argv`; live bare-app install (hooks answering, `on_startup`, trust grant); Windows and Linux; Edge.

## Layout

| Path | Job |
| --- | --- |
| `backend/routes.py` (`ENGINE_ROUTES`) | setup status, install, cancel, render test |
| `backend/jobs.py` (`KINDS`) | install and test-render job kinds |
| `backend/_host.py` | sandboxed spawn, downloader, Node lookup seams (fail closed) |
| `backend/paths.py` | App data paths, all `pathlib` |
| `backend/engine_pins.py` | HyperFrames version; FFmpeg URLs and SHA-256: two per macOS target (ffmpeg, ffprobe), one per Linux/Windows target |
| `backend/setup/engine.py` | `npm ci` into `<app data>/engine` |
| `backend/setup/ffmpeg.py` | Download, verify, unpack with member checks; system FFmpeg probe |
| `backend/setup/browser.py` | Find Chrome/Chromium per OS; `browser ensure` fallback |
| `backend/setup/node.py` | Own Node lookup (env, nvm, fnm, Volta, nvm-windows, PATH), `node -v` >= 22 |
| `backend/hf_runner.py` | Spawn node + entry, minimal env, progress parse, refusal line |
| `backend/procs.py` | Per-OS process group start and cancel; safe replace and delete |
| `engine/package.json`, `engine/package-lock.json` | Pin HyperFrames 0.9.81 and `@hyperframes/player` 0.9.81 (committed) |
| `samples/hello/` | The 3 s sample project |

## Routes

| Method and path | Does |
| --- | --- |
| `GET setup/status` | One entry per row: state, version, size, message |
| `POST setup/{row}/install` | Starts the row's install; returns at once |
| `POST setup/{row}/cancel` | Stops it |
| `POST setup/ffmpeg/use-system` | Points at a system FFmpeg with libx264 |
| `POST setup/test-render` | Renders the sample; returns its path |

## Setup card contract (for spec 00)

`GET setup/status` answers:

```json
{
  "ready": false,
  "readyLine": "Ready · HyperFrames 0.9.81 · FFmpeg 9.1",
  "rows": [
    {"id": "engine", "label": "Video engine", "state": "missing", "version": "0.9.81",
     "size_mb": 60, "message": "", "progress": 0.0, "optional": false, "actions": ["install"]}
  ],
  "test": {"state": "idle", "progress": 0.0, "message": "", "output": ""}
}
```

| Field | Values |
| --- | --- |
| `id` | `engine`, `ffmpeg`, `browser`, `node`, `voice`, `local-voices`, `captions` (in this order) |
| `state` | `missing`, `installing`, `ready`, `failed`, `cancelled`, `optional` |
| `actions` | Buttons to show: `install`, `retry`, `cancel`, `use-system` (FFmpeg only). Empty for `node` and the optional rows |
| `message` | One plain line (scrubbed): progress text, the failure reason, or what was found |
| `progress` | `0.0`-`1.0` while `installing` |
| `readyLine` | Non-empty once engine, FFmpeg, browser and Node are ready; the card collapses to it |
| `test.state` | `idle`, `installing`, `done`, `failed`, `cancelled`; `test.output` is the MP4 path when `done` |

Buttons: `install` and `retry` → `POST setup/{row}/install`; `cancel` → `POST setup/{row}/cancel`
(`row` may be `test`); `use-system` → `POST setup/ffmpeg/use-system`; "Render a test" →
`POST setup/test-render`. Each POST returns at once (202); poll `setup/status`.
Optional rows (voice, local voices, captions) are placeholders until spec 04.

## As built (2026-11-23)

- Page-started installs run through `ctx.job` (kinds `setup.engine`, `setup.ffmpeg`,
  `setup.browser`, `setup.test_render`). Row progress is held in memory, because
  `ctx.job` records only the terminal state.
- HOME and XDG folders are shared by all runs under `<app data>/hf/`, so the browser
  download and voice models persist; TMPDIR is per run under `<app data>/runs/<id>/`.
- Children start through `sandboxed_spawn_argv(mode="strict", extra_writable_dirs=(app data,))`
  and `popen_limited`, in a new session. Outside Kiro Crew nothing is spawned.
- The Chrome-sandbox fallback is remembered for the gateway's life once one run needs it.
- Hand check on this Mac (worker session, outer sandbox `standard`): engine install,
  browser found, sample rendered (h264 1280x720, 90 frames, 3.0 s), cancel mid-render
  left no process.
- macOS FFmpeg pins moved from Martin Riedl to osxexperts.net (conductor's decision,
  2026-11-23): the Riedl host answers 403 to the gateway downloader's User-Agent.
  osxexperts URLs carry no version, so an upstream update fails closed on the hash.
  Apple Silicon 9.1, Intel 8.0. If a system FFmpeg with libx264 is found, the row
  lists `use-system` first.

## Minimal environment

Built from scratch, never copied from `os.environ`, except `SystemRoot` and the locale. `PATH` holds the Node folder only, so no system FFmpeg is picked up by accident. Adds the telemetry, update and skills keys, the three tool paths, `HYPERFRAMES_PYTHON`, a private `HOME`, `XDG_CONFIG_HOME`, `XDG_CACHE_HOME` and `TMPDIR` under `<app data>/runs/<id>/`, and `HYPERFRAMES_CHROME_SANDBOX=0` only on the fallback retry.

## Errors

Every failure becomes `{row, message}` with a plain sentence. Hash mismatch deletes the download and says so. A busy file on Windows names the file.

## Testing

pytest with the minimal fake host: pins shape, member checks, env building, progress parsing, spawn refused without the sandbox seam. No render in CI for now; the real render is a hand check on this Mac.
