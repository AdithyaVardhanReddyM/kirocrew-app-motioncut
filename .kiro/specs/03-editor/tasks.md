# Implementation Plan: 03-editor

## Overview

Needs `02-agents-mcp-jobs` finished. Languages: Python (`backend/`). Screen tasks (3 to 8 UI parts) are done in `00-ui-design-system` against this spec; the backend parts are done here.

## Tasks

- [ ] 1. Read and confirm
  - Read the Phase 0 spike findings; copy answers into `design.md` ("Confirmed")
  - By hand if still open: player through the app proxy with scoped auth, local runtime, `hyperframes timeline` flags, `openChat({ slotKey })`
  - _Requirements: 2.1, 2.5, 5.2, 1.2_

- [ ] 2. Serving and refresh
  - [ ] 2.1 Fixed-depth read-only file routes in `EDITOR_ROUTES`, with containment tests
    - _Requirements: 2.1, 2.3_
  - [ ] 2.2 Player runtime files served by the app
    - _Requirements: 2.5_
  - [ ] 2.3 `changed` route and visible-only polling
    - _Requirements: 2.4_

- [ ] 3. Page frame
  - [ ] 3.1 `Editor.tsx` layout and top bar with ratio switch and Open chat
    - _Requirements: 1.1, 1.2_
  - [ ] 3.2 `Player.tsx`: play, scrub, frame step, safe-area guides
    - _Requirements: 2.2_

- [ ] 4. Scenes
  - [ ] 4.1 Scene cards from storyboard with still and length
    - _Requirements: 3.1_
  - [ ] 4.2 Drag to reorder writes to disk
    - _Requirements: 3.1_
  - [ ] 4.3 Building step shown from job and agent progress
    - _Requirements: 3.2_

- [ ] 5. Inspector
  - [ ] 5.1 Text and timing edits
    - _Requirements: 4.1_
  - [ ] 5.2 Variables route and editor
    - _Requirements: 4.1, 4.2_

- [ ] 6. Timeline
  - [ ] 6.1 Tracks from `data-start`/`data-duration`; cut marks
    - _Requirements: 5.1_
  - [ ] 6.2 `timeline.py` move, trim, split, delete; undo
    - _Requirements: 5.2, 5.3_
  - [ ] 6.3 Beat grid and waveform slots (filled in spec 04)
    - _Requirements: 5.1_

- [ ] 7. Notes
  - [ ] 7.1 `notes.ts` model and payload with tests
    - _Requirements: 6.2_
  - [ ] 7.2 Comment and Draw tools; tray; jump to moment
    - _Requirements: 6.1, 6.4_
  - [ ] 7.3 Send to agent; show `note_done` replies
    - _Requirements: 6.2, 6.3_

- [ ] 8. Render queue
  - [ ] 8.1 Options, queue, progress, Cancel, Show in folder
    - _Requirements: 7.1, 7.2_
  - [ ] 8.2 `report.py` with freeze and audio checks
    - _Requirements: 7.3_

- [ ] 9. Checks
  - [ ] 9.1 `ruff check backend tests && mypy backend && python -m pytest`
  - [ ] 9.2 CI green
  - [ ] 9.3 Manual on this Mac: edit, trim, note → agent fix, render each format; light then dark
    - _Requirements: 8.1_
