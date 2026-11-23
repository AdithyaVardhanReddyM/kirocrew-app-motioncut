# Implementation Plan: 05-styles-blocks

## Overview

Part A (tasks 1 to 4) needs only the scaffold. Part B (tasks 5 to 7) needs `01-engine-setup`, `02-agents-mcp-jobs` and `03-editor` finished. Languages: HTML/CSS/JS (blocks, starters), Python (`backend/`, `scripts/`), TypeScript (`ui/`).

## Tasks

- [x] 1. Read and confirm
  - Read the Phase 0 spike findings; copy answers into `design.md` ("Confirmed")
  - By hand: `data-composition-variables` at the pinned version; `hyperframes add`
  - Ask the owner to settle "commit samples or render on first run" (still open; part B)
  - _Requirements: 2.3, 5.5_

- [x] 2. Format
  - [x] 2.1 `styles/schema.json` and token names; schema test
    - _Requirements: 1.3_
  - [x] 2.2 `style.md` section template; measured/chosen marks
    - _Requirements: 1.1, 1.2_
  - [x] 2.3 Deny-name scan test
    - _Requirements: 1.4_

- [x] 3. Blocks
  - [x] 3.1 Title, section, stat counter, big number, quote, lower third
    - _Requirements: 5.1, 5.2_
  - [x] 3.2 Bar (+ race), line, donut, area
    - _Requirements: 5.1, 5.2_
  - [x] 3.3 Comparison, timeline, process steps, icon grid, map with pins, caption track, logo outro
    - _Requirements: 5.1, 5.2_

- [x] 4. Presets (one sub-task each: tokens, `style.md`, starter, fonts). Owner, 2026-11-23: ship 4 built-ins now, the other 8 later
  - [x] 4.1 Moodboard (replaced Desk Notes), Product Walkthrough (Paper Collage: later)
    - _Requirements: 2.1, 2.2_
  - [ ] 4.2 later: Flat Science, Ledger, Clay World
    - _Requirements: 2.1, 2.2_
  - [x] 4.3 Paper Trail, replacing Kinetic Type (Whiteboard, Newsroom: later)
    - _Requirements: 2.1, 2.2_
  - [x] 4.4 Data Story (Film Archive, Neon Terminal: later)
    - _Requirements: 2.1, 2.2_
  - [x] 4.5 Font files and `NOTICE` credits
    - _Requirements: 2.4_

- [ ] 5. Samples (part B)
  - [ ] 5.0 `blocks.py`, real `block_list` and `block_add`
    - _Requirements: 5.3, 5.4_
  - [x] 5.1 `scripts/render_samples.py`; render the 4 built-in samples and thumbs (other 8 with their presets)
    - Committed, not rendered on first run. Sources in `styles/<id>/sample/index.html`; 5 s, 1280x720, under 600 KB; freezedetect (n=-60dB, d=0.5) finds no freeze in any
    - _Requirements: 2.2, 2.3_

- [ ] 6. Apply and gallery (part B)
  - [ ] 6.1 `styles.py` apply; test content and timing unchanged
    - _Requirements: 4.1, 4.2_
  - [ ] 6.2 `STYLE_ROUTES` for the gallery; screen built in spec 00
    - _Requirements: 3.1, 3.2, 3.3_
  - [ ] 6.3 Style chip switch in the editor
    - _Requirements: 4.1_
  - [ ] 6.4 Director prompt: closest preset, never repeat a name
    - _Requirements: 4.3_

- [ ] 7. Checks
  - [ ] 7.1 `ruff check backend tests && mypy backend && python -m pytest`
  - [ ] 7.2 Local script: `hyperframes check` over blocks × presets × ratios (not in CI for now)
    - _Requirements: 6.1_
  - [ ] 7.3 Manual on this Mac: gallery plays, switch style on a project
    - _Requirements: 7.1_
