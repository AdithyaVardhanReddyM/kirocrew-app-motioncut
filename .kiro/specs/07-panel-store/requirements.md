# Requirements Document

## Introduction

Build phase 7 of `docs/PLAN.md`: the chat side-panel tab, store readiness, and the listing request. Builds on every earlier spec. The panel tab's screen is built by `00-ui-design-system` (it owns all UI); this spec owns its data contract, the README, media, readiness checks, the version tag and the listing request.

Corrected from the plan by `PLAN-REVIEW.md` (#4, #5): a listing is an **issue** on `kirodotdev/KiroCrew`, not a pull request; catalog `categories` is an array; the app needs a mapped tag.

**Out of scope:** new features.

**Terms.**
- Panel tab: the `Video` tab in `contributes.panelTabs`, mounted from `ui/dist/panel.mjs`.
- Readiness rules: KiroCrewApps rules R1 to R5, checked on a fresh clone.
- Listing request: the "App Store listing request" issue (template `app-store-listing.yml`) on `kirodotdev/KiroCrew`; a maintainer writes the catalog entry.

## Requirements

### 1. Side-panel tab

1. `app.json` SHALL keep the `Video` panel tab (already in the frozen manifest) with an icon from the host's fixed list (`Layers`).
2. The tab SHALL read `useAppInfo().session` to find the project tied to that chat. **(verify in task 1: field shape at the pinned SDK level)**
3. The tab SHALL show the preview, the scene list with build progress, the note tray and a Render button.
4. The tab SHALL stop polling while hidden (`useAppInfo().active`).
5. WHEN a chat has no project, THEN the tab SHALL say so in one line with a Start button.

### 2. README and media

1. The README SHALL meet the `KiroCrewCaptain/kirocrew-app-template` standard and PPTX Maker's `CHECKLIST.md`: what it is, the problem, 3 use cases with screenshots, a screen recording, how to use, a trust note.
2. The README SHALL say that Kiro Crew asks for a trust grant before the app's code runs, and what the first run looks like without it.
3. The README SHALL state where data lives, what leaves the machine (setup downloads, ElevenLabs when on), and what disable and uninstall keep.
4. Store fields SHALL be added to `app.json`: `iconPath` (512 px, opaque), hero images light and dark, detail heroes, `screenshots`, `highlights`, `useCases`.

### 3. Tags and category

1. `tags` SHALL keep at least one tag the store maps to a category (`productivity` is in the frozen manifest), so Discover does not file the app under Other. **(verify in task 1: the tag→category table in `publishing-guide.md` §3)**

### 4. Readiness

1. Rules R1 to R5 SHALL pass on a fresh clone. R1: `ui/dist/` is committed and not ignored.
2. Every file `app.json` names SHALL exist.
3. A version SHALL be tagged (`v0.1.0` or later) and `app.json` `version` SHALL match.

### 5. Listing request

1. The listing SHALL be requested by opening an "App Store listing request" issue on `kirodotdev/KiroCrew`, naming the repo URL, the pinned ref, and one category.
2. The issue SHALL follow the template's checklist (publishing guide §14).
3. No pull request SHALL be opened on `kirodotdev/KiroCrewApps`.

### 6. Done

1. The phase SHALL be done when the readiness checks pass on a fresh clone, CI is green, the tag exists, and the listing issue is open.
