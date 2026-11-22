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

_Empty until task 1._

## Layout

| Path | Job |
| --- | --- |
| `backend/routes.py` (`EDITOR_ROUTES`) + `backend/editor.py` | Files, changed, variables, timeline, notes, render |
| `backend/timeline.py` | Wraps `hyperframes timeline … --json`; keeps one undo copy |
| `backend/report.py` | Render report: ffprobe, `freezedetect`, audio level checks |
| `ui/src/editor/*` | Built by spec 00 to this spec's behaviour: Player, Scenes, Inspector, Timeline, NotesLayer, RenderQueue, `notes.ts` |

## Notes payload

One chat message: a short header, then one block per note: time `mm:ss.f`, spot as percent of frame, text, still attached. Note ids let `note_done` close them.

## Testing

pytest for file route containment, timeline wrapper with fixture JSON, undo, report numbers on a fixture MP4. Vitest for notes payload, track layout from attributes, ratio guides.
