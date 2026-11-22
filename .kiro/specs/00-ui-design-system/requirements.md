# Requirements Document

## Introduction

The shared look and building parts for every Motioncut screen: the setup card, Home, the editor, Settings → Voice and music, the style gallery and token editor, and the chat side-panel tab. Written from `docs/PLAN.md` ("What the user sees"). This is the **one UI spec**: it owns every screen and the committed `ui/dist/` bundle (`PLAN-REVIEW.md` #8). Specs 01 to 07 own routes, data and behaviour; this spec builds their screens. One owner keeps the committed bundle from conflicting across PRs.

The concrete visual direction (palette, type scale, spacing, corner radius, motion) is **TBD**. A separate design-lab item fills it in; until then the parts use the host's theme values only.

**Out of scope:** the visual direction itself; routes and backend behaviour (owned by 01 to 07); the composition styles inside videos (spec 05).

**Terms.**
- Host: the Kiro Crew dashboard that mounts the app's ESM bundle.
- Host theme: the light or dark theme the host exposes through `useTheme()`.
- Part: a small shared React component (button, row, card, field, slider, empty state, status line).
- Status line: one plain sentence that says what needs attention. It replaces status dots and badges.
- Design lab: the separate item that picks the visual direction on a dummy page, without changing the app.

## Requirements

### 1. Host and stack

1. The UI SHALL run on the host's React 18 and SHALL NOT bundle a second React.
2. The UI SHALL build to ESM files the host mounts: `ui/dist/index.mjs` (page) and `ui/dist/panel.mjs` (side-panel tab).
3. `ui/dist/` SHALL be committed, because Kiro Crew installs by plain clone with no build step.
4. The UI SHALL call only the app's own routes under `/api/apps/motioncut/`.

### 2. Theme

1. Every part SHALL read colours from the host theme through `useTheme()` and SHALL follow a theme change without a reload.
2. Light theme SHALL be designed and checked first. Dark SHALL then be checked on every screen.
3. No part SHALL hard-code a colour that ignores the host theme, except inside a video preview or a style sample.
4. Text and controls SHALL meet WCAG AA contrast in both themes.

### 3. Clean and minimal

1. There SHALL be no status dots. State SHALL be a plain status line, shown only when something needs attention.
2. Type SHALL be sans-serif only. No serif and no italic in the app's own UI.
3. A screen SHALL show only what its current task needs. Secondary actions SHALL sit in a menu, not in rows of pills.
4. There SHALL be no decorative gradients, glows or icons that carry no meaning.

### 4. Shared parts

1. The UI SHALL have one set of parts: button (primary, secondary, quiet), setup row (title, size, button, progress line), card (poster frame, title, meta), field, password field, slider, select, tabs, empty state, status line, progress bar, dialog, menu.
2. Each part SHALL work by keyboard, show a visible focus ring, and carry an accessible name.
3. Each part SHALL have a demo on one dev-only page (`ui/src/dev/Parts.tsx`) in light and dark.
4. Parts SHALL take sizes and spacing from one tokens file (`ui/src/theme/tokens.ts`), so the design lab's direction lands in one place.

### 5. Own CSS

1. The bundle SHALL ship its own CSS. It SHALL NOT rely on Tailwind classes the dashboard stylesheet happens to carry.

### 6. Screens

1. This spec SHALL build every screen, each to its owning spec's requirements: setup card (01), Home (02), editor (03), Settings → Voice and music (04), style gallery (05), Learn a style and token editor (06), Video panel tab (07).
2. A screen SHALL call only routes its owning spec documents. A missing route SHALL be asked of that spec, not added here.
3. UI PRs SHALL land one at a time: rebase, rebuild `ui/dist/`, CI green, then merge.

### 7. Visual direction (TBD)

1. The visual direction SHALL be filled in by the design-lab item and written into `design.md` ("Visual direction").
2. Until then, `tokens.ts` SHALL hold neutral stand-in values that map to host theme values.
3. Changing the direction SHALL need edits only in `tokens.ts` and the parts, never in feature screens.
