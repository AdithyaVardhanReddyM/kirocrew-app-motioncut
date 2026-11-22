# Implementation Plan: 06-learn-style

## Overview

Needs `05-styles-blocks` finished. Languages: Python (`backend/`), TypeScript (`ui/`), Markdown (stylist prompt and reference).

## Tasks

- [x] 1. Read and confirm
  - Read the Phase 0 spike findings; copy answers into `design.md` ("Confirmed")
  - By hand, signed out, still open: `measure ink`, `measure curve`, `transcribe --engine whisper`, `snapshot --against` (probe, cuts, events, look, beats settled by the spike)
  - _Requirements: 2.3, 4.2_

- [x] 2. Input
  - [x] 2.1 Drop route: local file only, copy to references; refuse URLs
    - _Requirements: 1.1, 1.2_

- [x] 3. Analysis
  - [x] 3.1 `analysis.py` probe, cuts, events, look
    - _Requirements: 2.1, 2.2_
  - [x] 3.2 `palette.py` palettegen at cuts, ranked
    - _Requirements: 2.2_
  - [x] 3.3 Ink, curve, beats, ebur128, transcribe
    - transcribe runs only when whisper-cpp is already installed (`--optional`); its word-list shape is not verified
    - _Requirements: 2.2_
  - [x] 3.4 Real `style_analyze` job; contact sheet
    - _Requirements: 2.1_

- [x] 4. Stylist
  - [x] 4.1 Prompt and `style-learning.md`; descriptive name rule
    - _Requirements: 3.1, 3.2_
  - [x] 4.2 Sample build and `snapshot --against`
    - _Requirements: 4.1, 4.2_
  - [x] 4.3 Real `style_save`; content rule; test no footage kept
    - _Requirements: 5.1, 5.2, 5.3_

- [ ] 5. Screen contract (routes done; screens: UI: after spec 00)
  - [x] 5.1 `LEARN_ROUTES`: drop, progress, side-by-side data; owner gate
    - _Requirements: 1.1, 4.2_
  - [x] 5.2 Token write route for the live sample
    - _Requirements: 6.2, 6.3_
  - [x] 5.3 Duplicate and New style routes
    - _Requirements: 6.1, 6.4_
  - [x] 5.4 UI: after spec 00. Learn a style screen (drop, progress, side-by-side), token editor (colour, font, sliders for pace, energy, radius, ease) with live sample, New style and Duplicate buttons, Vitest for editor state
    - _Requirements: 4.2, 6.1 to 6.4_

- [ ] 6. Checks
  - [x] 6.1 `ruff check backend tests && mypy backend && python -m pytest`
  - [ ] 6.2 CI green
  - [ ] 6.3 Manual on this Mac: learn from a local file, tune, save, apply, delete original (backend half done by hand, see design.md Testing; full run needs the screens)
    - _Requirements: 7.1_
