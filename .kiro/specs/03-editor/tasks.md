# Implementation Plan: 03-editor

## Overview

Needs `02-agents-mcp-jobs` finished. Languages: Python (`backend/`). Screen tasks (3 to 8 UI parts) are done in `00-ui-design-system` against this spec; the backend parts are done here.

## Tasks

- [ ] 1. Read and confirm (backend facts done, see design.md "Confirmed"; proxy auth and `sandbox-origin` still open)
  - Read the Phase 0 spike findings; copy answers into `design.md` ("Confirmed")
  - By hand if still open: player through the app proxy with scoped auth, local runtime, `hyperframes timeline` flags, `openChat({ slotKey })`
  - _Requirements: 2.1, 2.5, 5.2, 1.2_

- [ ] 2. Serving and refresh
  - [x] 2.1 Fixed-depth read-only file routes in `EDITOR_ROUTES`, with containment tests
    - _Requirements: 2.1, 2.3_
  - [x] 2.2 Player runtime files served by the app
    - _Requirements: 2.5_
  - [x] 2.3 `changed` route (spec 02, done) and visible-only polling (UI: after spec 00)
    - _Requirements: 2.4_

- [x] 3. Page frame
  - [x] 3.1 `Editor.tsx` layout and top bar; the ratio switch draws that ratio's crop and offers "Ask for 9:16" (no ratio-change route)
    - _Requirements: 1.1, 1.2_
  - [x] 3.2 UI: after spec 00. `Player.tsx`: play, scrub, frame step, safe-area guides
    - _Requirements: 2.2_

- [x] 4. Scenes
  - [x] 4.1 UI: after spec 00. Scene cards from storyboard with still and length
    - _Requirements: 3.1_
  - [x] 4.2 Drag to reorder writes to disk (backend done: `PUT scenes/order`; UI: after spec 00)
    - _Requirements: 3.1_
  - [x] 4.3 UI: after spec 00. Building step shown from job and agent progress
    - _Requirements: 3.2_

- [x] 5. Inspector
  - [x] 5.1 Text (text-only elements) and timing edits (`PUT text`, `POST timeline`); ease is the Motion variables
    - _Requirements: 4.1_
  - [x] 5.2 Variables route (done) and editor (UI: after spec 00)
    - _Requirements: 4.1, 4.2_

- [x] 6. Timeline
  - [x] 6.1 UI: after spec 00. Tracks from `data-start`/`data-duration`; cut marks
    - _Requirements: 5.1_
  - [x] 6.2 `timeline.py` move, trim, split, delete; undo
    - _Requirements: 5.2, 5.3_
  - [x] 6.3 Beat grid and waveform slots (drawn when spec 04 fills `beats`/`waveform`)
    - _Requirements: 5.1_

- [x] 7. Notes
  - [x] 7.1 Payload built by the backend (`POST notes/send`); the page posts it to the chat
    - _Requirements: 6.2_
  - [x] 7.2 UI: after spec 00 (backend done: `POST notes`, `notes/{id}/remove`). Comment and Draw tools; tray; jump to moment
    - _Requirements: 6.1, 6.4_
  - [x] 7.3 UI: after spec 00. Send to agent; show `note_done` replies
    - _Requirements: 6.2, 6.3_

- [x] 8. Render queue
  - [x] 8.1 UI: after spec 00 (backend done: `POST render`, `GET renders`, `renders/{n}/reveal`). Options, queue, progress, Cancel, Show in folder
    - _Requirements: 7.1, 7.2_
  - [x] 8.2 `report.py` with freeze and audio checks
    - _Requirements: 7.3_

- [ ] 9. Checks
  - [x] 9.1 `ruff check backend tests && mypy backend && python -m pytest`
  - [ ] 9.2 CI green
  - [ ] 9.3 UI: after spec 00. Manual on this Mac: edit, trim, note → agent fix, render each format; light then dark
    - _Requirements: 8.1_
