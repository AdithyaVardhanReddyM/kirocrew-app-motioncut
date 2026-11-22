# Design Document: 06-learn-style

## Overview

Measure is pure backend and deterministic. Judgement is the stylist's. The user sees both side by side and saves.

```
drop file ─▶ copy to <app data>/references/<id>/ ─▶ style_analyze job
     analysis.py: ffprobe │ measure cuts/events/look/ink/curve │ palettegen │ beats + ebur128 │ transcribe
                                        ▼
                     analysis.json + contact.png
                                        ▼
       stylist ─▶ draft style.md + tokens.json ─▶ sample (6-8 s) ─▶ snapshot --against
                                        ▼
                token editor / chat tweaks ─▶ style_save ─▶ styles/<new id>/ (user styles dir)
```

Source: `docs/PLAN.md` ("Learn a style from a video", "Make your own"), 2026-11-23.

**To confirm in implementation (task 1):** each `measure` subcommand's flags and JSON at the pinned version, signed out; `snapshot --against`; palettegen settings that rank by area; transcribe model size and run time on a 2-minute file; where saved user styles live (app data, not the repo). Take the Phase 0 spike's findings first.

## Confirmed

_Empty until task 1._

## Layout

| Path | Job |
| --- | --- |
| `backend/analysis.py` | One function per source; merges into `analysis.json` |
| `backend/palette.py` | Frames at cuts → palettegen → ranked colours |
| `backend/styles_user.py` | Save, duplicate, delete user styles under `<app data>/styles/` |
| `backend/routes.py` (`LEARN_ROUTES`) | Drop, analysis status, tokens, save, duplicate |
| `skills/motioncut/references/style-learning.md` | How the stylist reads `analysis.json` |

## Live preview

The token editor writes tokens to a scratch sample project and the player reloads it; no render job. Writes are debounced (about 200 ms).

## Content rule

`style_save` keeps at most 6 stills, downscaled to 320 px wide, and drops audio and the source copy unless the user keeps it.

## Testing

pytest with a short fixture video made by FFmpeg `testsrc` in the test: each analysis source, merge shape, palette ranking, save keeps no footage. Vitest for token editor state.
