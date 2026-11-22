# Implementation Plan: 00-ui-design-system

## Overview

Comes first, and owns every screen. Done 2026-11-23: build, theme, parts, D2 direction, setup card, Home and the editor shell on stand-in data where routes are missing; 3.3 and 4.4 wait (owner: build first, test later). Specs 01 to 07 ship routes and data; the screen tasks below follow each one. Language: TypeScript (`ui/`). The visual direction waits on the design-lab item; every task here works with neutral stand-in tokens.

## Tasks

- [x] 1. Read and confirm
  - Read PPTX Maker's `ui/package.json`, `ui/vite.config.ts` and one page for how React, `useTheme()` and `useAppInfo()` reach an app bundle
  - SDK hooks are confirmed by the spike (`docs/spike-findings.md` row 20)
  - Write findings into `design.md`
  - _Requirements: 1.1, 1.2, 2.1_

- [x] 2. Build setup
  - [x] 2.1 `ui/package.json`, `vite.config.ts` with two entries (`index`, `panel`), React external
    - _Requirements: 1.1, 1.2_
  - [x] 2.2 `npm run build` writes `ui/dist/index.mjs` and `ui/dist/panel.mjs`; both committed
    - _Requirements: 1.3_
  - [x] 2.3 Vitest config and one passing smoke test
    - _Requirements: 4.2_

- [ ] 3. Theme
  - [x] 3.1 `useMcTheme.ts` over the host's `useTheme()`, with a mock for tests
    - _Requirements: 2.1, 2.3_
  - [x] 3.2 `tokens.ts` with neutral stand-in values
    - _Requirements: 4.4, 5.1, 7.2_
  - [ ] 3.3 Test: theme switch re-renders a part with new colours
    - _Requirements: 2.1_

- [ ] 4. Parts
  - [x] 4.1 Button, Field, PasswordField, Select, Slider
    - _Requirements: 4.1, 4.2_
  - [x] 4.2 SetupRow, Progress, StatusLine (renders nothing when empty)
    - _Requirements: 3.1, 4.1_
  - [x] 4.3 Card, Tabs, EmptyState, Dialog, Menu
    - _Requirements: 3.3, 4.1_
  - [ ] 4.4 Keyboard, focus and accessible-name test per part
    - _Requirements: 4.2_

- [ ] 5. Guard rails
  - [x] 5.1 Test: no hex colours in `parts/` and `pages/`; no `italic`; no serif families
    - _Requirements: 2.3, 3.2_
  - [x] 5.2 `ui/src/dev/Parts.tsx` demo page, light and dark, kept out of `dist/`
    - _Requirements: 4.3_

- [x] 6. Visual direction (waits on the design-lab item)
  - [x] 6.1 Write the chosen direction into `design.md` ("Visual direction")
    - _Requirements: 7.1_
  - [x] 6.2 Put its values in `tokens.ts`; no feature screen changes
    - _Requirements: 7.3_

- [ ] 7. Screens (each after its owning spec's routes land)
  - [x] 7.1 Setup card: rows, size, button, progress, Retry, ready line (01)
    - _Requirements: 6.1_
  - [x] 7.2 Home: start buttons via `createChat` then `openChat`, project grid (02)
    - _Requirements: 6.1_
  - [x] 7.3 Editor: top bar, player, scenes, inspector, timeline, notes, render queue (03)
    - _Requirements: 6.1_
  - [ ] 7.4 Settings → Voice and music (04)
    - _Requirements: 6.1_
  - [ ] 7.5 Style gallery (05)
    - _Requirements: 6.1_
  - [ ] 7.6 Learn a style and token editor (06)
    - _Requirements: 6.1_
  - [ ] 7.7 Video panel tab (07)
    - _Requirements: 6.1_

- [ ] 8. Checks
  - [x] 8.1 `cd ui && npm ci && npx tsc --noEmit && npm test && npm run build`; add these steps to CI under the 00 marker
  - [ ] 8.2 Manual on this Mac: every screen in light, then dark; AA contrast
    - _Requirements: 2.2, 2.4_

## Left after the foundation PR (2026-11-23)

- 3.3 theme-switch test and 4.4 per-part keyboard, focus and name tests (owner: build first, test later).
- 7.3 editor: wire spec 03 routes when they land (files, timeline edits, variables, notes send, render jobs and reports); load `@hyperframes/player` for the preview slot; real posters and scene stills.
- 7.5 style gallery: serve spec 05's samples through a `/styles` route (`STYLE_ROUTES` is still empty), then drop the stand-in art.
- 7.4 Settings → Voice and music (04), 7.6 Learn a style and token editor (06), 7.7 Video panel tab content (07; `panel.mjs` is an empty state now).
- 8.2 hand check inside Kiro Crew on this Mac, light then dark, AA contrast (checked in the local harness only so far).

