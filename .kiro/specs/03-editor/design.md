# Design Document: 03-editor

## Overview

The editor is one page route (`/apps/motioncut?project=<id>` or a sub-route, verify in task 1). It reads project files through backend routes and writes only through routes that call HyperFrames or the same safe file helpers the tool server uses.

```
all under /api/apps/motioncut/
Editor page ─▶ GET  projects/{project_id}                 (project.json, storyboard, notes)
            ─▶ GET  projects/{project_id}/files/{p1}[/{p2}[/{p3}]]  (player source, read only; p1..p6)
            ─▶ POST projects/{project_id}/timeline        (hyperframes timeline … --json)
            ─▶ POST projects/{project_id}/variables       (data-composition-variables)
            ─▶ POST projects/{project_id}/notes           (add, send)
            ─▶ POST projects/{project_id}/render          (job request)
            ◀─ GET  projects/{project_id}/changed         (poll while visible)
```

Source: `docs/PLAN.md` ("Editor", "Preview serving", "What carries over from Polly"), 2026-11-23. Notes, the per-element timeline and the render report adapt Polly's editor ideas.

**To confirm in implementation (task 1):** player loading through the app proxy, and whether its plain `fetch` carries the app's scoped auth (the scoped client is `useAppApi().raw`); player runtime served from local files (Polly found the player names a jsdelivr base for its runtime); `hyperframes timeline` subcommands at the pinned version; how `openChat({ slotKey })` maps a chat to a project. Take the Phase 0 spike's findings first.

## Confirmed

Checked 2026-11-23 on HyperFrames 0.9.81 (the spike's engine folder), backend part only.

| Question | Answer |
| --- | --- |
| `hyperframes timeline` edit subcommands | `move <ref> <time>`, `trim <ref> --start/--end/--duration`, `split <ref> <time>`, `delete <ref> [--start --end]`, plus `set`, `duplicate`, `ids`, `apply`, `undo <receipt JSON>`. All take `--dir <project> --json`. A refusal is exit 1 with `{ok: false, error: {message, hint}}`. HyperFrames writes backups under `<project>/.hyperframes/`. |
| Undo | Motioncut keeps its own one-level copy in `<project>/.undo/` (HyperFrames' `undo` needs the whole receipt and keeps history under the private HOME). Undo is refused (409) if an agent changed the HTML since. |
| Player runtime offline | The player names a jsdelivr runtime URL but has a `runtime-src` attribute. The app serves the runtime and the player from the engine folder at `/player/{name}`. |
| Player sandbox | The player's iframe gets `allow-scripts allow-same-origin`; a `sandbox-origin` attribute removes `allow-same-origin`. Whether the player still works with it: **not checked**. |
| Player through the app proxy with scoped auth | **Not checked** (needs the installed app). |
| `openChat({ slotKey })` | Spec 02 stores the key with `PUT /projects/{id}/chat`; the page calls `openChat` with `project.chat.slotKey`. |

## Routes for the UI

All under `/api/apps/motioncut`. JSON unless noted. (owner) = mutating: owner gate, audit, then `.changed` moves. Errors are `{error, code}` with 400 (`refused`, `bad_path`), 403 (owner), 404 (`no_project`, `no_file`) or 409 (`changed`). Strings in answers are scrubbed.

| Route | Body | Answer |
| --- | --- | --- |
| `GET /player/hyperframes-player.js` | | The player (global build). Load it with a `<script>` tag. |
| `GET /player/hyperframe.runtime.iife.js` | | The runtime. Put this URL in the player's `runtime-src`. |
| `GET /projects/{id}/files/{p1}` … `/{p1}/…/{p6}` | | The raw file (HTML/CSS/JS scrubbed; HTML and SVG with a same-origin-only CSP). Player `src` = `…/files/index.html`. Dot files and `jobs/` are 404. |
| `GET /projects/{id}` | | Spec 02: project, scenes, sceneFiles, openNotes, storyboard. Scene cards come from `scenes` (`id, src, start, duration`). |
| `GET /projects/{id}/changed` | | Spec 02: `{changed: n}`. Poll about once a second while visible. |
| `PUT /projects/{id}/scenes/order` (owner) | `{order: [sceneId…]}` (every scene once) | `{scenes, duration}`; scenes re-laid end to end. |
| `GET /projects/{id}/variables` | | `{variables: [{id, type: color\|number\|string\|boolean, label, default}]}` |
| `PUT /projects/{id}/variables` (owner) | `{values: {id: value}}` | `{variables}` |
| `PUT /projects/{id}/text` (owner) | `{file: "index.html" \| "compositions/x.html", id, text}` | `{ok: true}`; only elements that hold text alone. |
| `GET /projects/{id}/timeline` | | `{duration, tracks: [{kind, rows: [{id, ref, kind, trackKind, start, duration, end, absStart, absEnd, file, trackIndex, src, nested, label}]}], cuts: [s], beats: null, waveform: null, undo: {what, at} \| null}` |
| `POST /projects/{id}/timeline` (owner) | `{op: move\|trim\|split\|delete, ref: "#id", time?, start?, end?, duration?}`: move/split need `time`; trim needs one of start/end/duration | The new timeline (as GET). HyperFrames' refusal comes back as a 400 with its hint. |
| `POST /projects/{id}/undo` (owner) | | `{undone: "trim #title"}`; 400 when nothing to undo, 409 when the files changed since. Covers timeline, variables, text and scene order. |
| `GET /projects/{id}/notes` | | `{notes: [note]}` |
| `POST /projects/{id}/notes` (owner) | `{time, text, spot: {x, y}, circle?: {x, y, r}, still?: "data:image/png;base64,…"}`; x, y, r in percent of the frame | `{note}`. Without `still` a snapshot job takes one (`stillJob`). |
| `POST /projects/{id}/notes/{noteId}/remove` (owner) | | `{removed}` |
| `POST /projects/{id}/notes/send` (owner) | | `{message, notes, stills}`; marks them `sentAt`. The page posts `message` to the project chat (stills are project paths, served by the file route). |
| `POST /projects/{id}/render` (owner) | `{format: mp4\|webm\|gif\|png, quality: draft\|standard\|high, fps?: 30\|60}` | `{job}`. Progress and Cancel use spec 02's `GET …/jobs/{job}` and `POST …/jobs/{job}/cancel`. One render runs at a time. |
| `GET /projects/{id}/renders` | | `{renders: [report + path], folder}` newest first |
| `POST /projects/{id}/renders/{n}/reveal` (owner) | | Opens the OS file manager on render n. `{shown}` |
| `GET /projects/{id}/renders/{n}/download` (owner) | | Render n's file as an attachment named `<id>-render-<nnn>.<ext>`; PNG frames come as one zip (`…-frames.zip`). Only files inside `renders/`. |

note = `{id, time, spot, circle, text, still, stillJob, status: open|done, createdAt, sentAt, reply, doneAt}`; the agent closes it with `note_done`.

report (`renders/<n>.report.json`) = `{n, file, format, quality, fps, sizeBytes, duration, ratio, style, lastCheck, job, startedAt, endedAt, checks}`; for mp4/webm `checks = {duration, sizeBytes, width, height, fps, hasAudio, frozen: [{start, end, duration}], silent: [...], maxVolumeDb, clipped}` or `{error}`. PNG renders to a `renders/<n>-frames/` folder.

Not built here: ease editing (it lives in each scene's GSAP script; the inspector shows the `mc-ease-*` variables instead).

## Layout

| Path | Job |
| --- | --- |
| `backend/routes.py` (`EDITOR_ROUTES`) + `backend/editor_routes.py` | The route handlers |
| `backend/editor.py` | Served files, variables, scene order, text, notes, the one undo |
| `backend/project_jobs.py` (`render`) | Render formats, fps and the report (spec 02's kind, extended) |
| `backend/timeline.py` | Wraps `hyperframes timeline … --json`; keeps one undo copy |
| `backend/report.py` | Render report: ffprobe, `freezedetect`, audio level checks |
| `ui/src/editor/*` | Built by spec 00 to this spec's behaviour: Player, Scenes, Inspector, Timeline, NotesLayer, RenderQueue, `notes.ts` |

## Notes payload

One chat message: a short header, then one block per note: time `mm:ss.f`, spot as percent of frame, text, still attached. Note ids let `note_done` close them.

## Testing

pytest for file route containment, timeline wrapper with fixture JSON, undo, report numbers on a fixture MP4. Vitest for notes payload, track layout from attributes, ratio guides.
