# Design Document: 07-panel-store

## Overview

Last phase. The panel tab reuses the editor's preview, scenes, notes and render parts (built in `00-ui-design-system`). The rest is docs, media and a request to the store maintainers.

```
chat side panel ─▶ panel.mjs ─▶ useAppInfo().session ─▶ GET /api/apps/motioncut/projects/by-chat/{slot_key}
                                                   └▶ same preview / scenes / notes / render parts as the editor
fresh clone ─▶ readiness checks (R1-R5) ─▶ tag vX.Y.Z ─▶ listing request issue on kirodotdev/KiroCrew
```

Source: `docs/PLAN.md` ("In the chat", build phase 7) and `PLAN-REVIEW.md` (#4, #5, #17, #21, #22), 2026-11-23.

**To confirm in implementation (task 1):** `useAppInfo().session` shape (present on panel tabs, absent on routed pages); the issue template's fields; the tag→category table; how the store fetches `app.json` and images from the repo at the pinned ref; whether `capture/capture.py` from PPTX Maker can be reused for the media.

## Confirmed

_Empty until task 1._

## Layout

| Path | Job |
| --- | --- |
| `ui/src/panel/VideoTab.tsx` | Built by spec 00 from shared parts |
| `backend/routes.py` (02 section) | `GET projects/by-chat/{slot_key}` |
| `assets/` | Icon, heroes, screenshots |
| `capture/` | Media capture scripts, adapted from PPTX Maker |
| `CHECKLIST.md` | README acceptance checklist, adapted from PPTX Maker |
| `tests/test_readiness.py` | R1-R5, every referenced file exists, version matches tag |

## Repo size

Committed binaries stay small: samples at most 720p and about 600 KB each, replaced rarely. No Git LFS: a plain clone copy may not fetch it.

## Testing

pytest for readiness. Vitest for the tab's no-project and hidden states (in spec 00's suite).
