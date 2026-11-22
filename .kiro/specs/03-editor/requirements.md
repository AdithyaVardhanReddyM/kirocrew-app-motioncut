# Requirements Document

## Introduction

Build phase 3 of `docs/PLAN.md`: the editor for one project. Preview, scenes, inspector with variables, timeline with hand edits, notes with Send to agent, and the render queue with reports. Builds on `02-agents-mcp-jobs` (projects, jobs, refresh signal) and `00-ui-design-system`.

The editor screens are built by `00-ui-design-system`, which owns all UI; this spec owns the routes, the HyperFrames calls and the behaviour. Corrected from the plan by `PLAN-REVIEW.md` (#11, #17, #19). Facts the spike must confirm are marked **(verify in task 1)**.

**Out of scope:** the side-panel tab (07); voice and music controls (04); the style token editor (06).

**Terms.**
- Player: the `<hyperframes-player>` web component from `@hyperframes/player`.
- Scene card: one storyboard entry with its line of script, a still and its length.
- Variables: the style's colour and font values in `data-composition-variables`.
- Track: one row in the timeline per timed element, from `data-start` and `data-duration`.
- Note: a pin (or drawing) at a moment and a spot, with text and a still.
- Render report: `renders/<n>.report.json`: length, size, check findings, frozen stretches.

## Requirements

### 1. Top bar

1. The top bar SHALL show the title, a ratio switch (16:9, 9:16, 1:1, 4:5), the style chip, **Open chat** and **Render**.
2. **Open chat** SHALL open the project's chat through `openChat({ slotKey })`, with the `slotKey` stored in `project.json` by `createChat` (spec 02).

### 2. Preview

1. The preview SHALL be the player, loading the composition from `/api/apps/motioncut/projects/{project_id}/files/…`. The player fetches nested files relative to the entry (spike: `sample/index.html` then `sample/assets/gsap.min.js`), so any depth is needed. The route registry's `{param}` matches one segment with no tail form (`apps/route_registry.py`), so the app SHALL register fixed-depth routes `/files/{p1}` to `/files/{p1}/…/{p6}`, like PPTX Maker's preview, and project files SHALL stay within six levels. **(verify in task 1: the player's own fetches carry the app's scoped auth through the proxy)**
1a. `backend.webOrigin` SHALL NOT be the fallback: it relays to a spawned backend and undoes the in-gateway hooks. IF the proxy fails, THEN the conductor decides.
2. The player SHALL play, scrub, step one frame and draw safe-area guides for the ratio.
3. The file route SHALL be read only and SHALL refuse paths outside the project. Mutating routes (timeline, variables, notes, render) SHALL call `ctx.require_owner`, scrub and audit, and SHALL sit in the `EDITOR_ROUTES` section.
4. WHEN an agent writes a file, THEN the preview SHALL refresh within about a second while the page is visible.
5. The player SHALL load without network. **(verify in task 1: player runtime served locally)**

### 3. Scenes

1. The left column SHALL show scene cards. Dragging a card SHALL reorder scenes on disk.
2. A card the agent is building SHALL show the step it is on in words ("Writing the chart", "Checking").

### 4. Inspector

1. The inspector SHALL edit the selected element's text, the video's variables, and timing (start, length, ease).
2. Editing a variable SHALL change it in one place for the whole video.

### 5. Timeline

1. The timeline SHALL show one track per timed element, cut marks, and (when present) the beat grid and narration waveform.
2. Move, trim, split and delete SHALL run on the backend, so the file stays the one source of truth. `hyperframes timeline <dir> --json` reads tracks with per-clip `start/end/file/trackIndex` (spike). **(verify in task 1: the edit subcommands at 0.9.81)**
3. Undo SHALL restore the previous file.

### 6. Notes

1. A Comment tool SHALL pin a note at a moment and a spot. A Draw tool SHALL circle a spot.
2. Notes SHALL collect in a tray. **Send to agent** SHALL post all open notes, each with time, spot and still, to the project's chat.
3. Notes SHALL stay open until the agent marks them done with `note_done`, and SHALL show its reply.
4. Clicking a note SHALL jump the player to its moment.

### 7. Render queue

1. Render SHALL offer format (MP4, WebM, GIF, PNG stills), quality (draft, standard, high) and frame rate (30, 60).
2. The queue SHALL show progress, Cancel and Show in folder.
3. Each finished render SHALL keep a report with length, size, check findings and frozen stretches (FFmpeg `freezedetect`) and silent or clipped audio.

### 8. Done

1. The phase SHALL be done when CI is green and the editor flows pass a hand check on this Mac, light theme first, then dark.
