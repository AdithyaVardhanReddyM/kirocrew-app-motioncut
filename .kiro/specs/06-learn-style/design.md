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

Checked 2026-11-23 on HyperFrames 0.9.81, signed out, on this Mac.

| Fact | Result |
| --- | --- |
| `measure probe`, `cuts`, `events --map`, `look` | PASS (spike, and again here). `events --map -o <dir>` writes a strip PNG and a map JSON |
| `measure ink --at <s> [--roi]` | PASS, no sign-in. JSON: `roi`, `ink` (text when nothing stands out) |
| `measure curve --start --end [--roi]` | PASS, no sign-in. JSON `moves[]`: `prop`, `duration_s`, `overshoot_pct`, `ease` (closest GSAP ease) |
| `snapshot --against <video>` | PASS. Writes `frame-NN-at-Xs.png`, `ref-NN-at-Xs.png`, `pair-NN-at-Xs.jpg` and `contact-sheet.jpg` |
| `beats` | Needs a project with an `<audio>` clip (spike). A plain tone gives `count: 0, bpm: null` |
| `transcribe --engine whisper` | whisper-cpp is not installed here. We pass `--no-runtime-install --optional`, so it answers `{"ok":false,"skipped":true,"reason":"whisper_unavailable"}` and `wpm` stays empty. No silent runtime install. Word-list shape on success: **not verified** |
| palettegen by area | `palettegen=max_colors=8:stats_mode=full`, then `paletteuse=dither=none` on a 160 px copy, pixels counted in Python (`backend/palette.py`) |
| Where saved styles live | `<app data>/styles/<id>/` (never the repo). `backend/styles.py` looks there after the built-ins |

## Drafts

A draft is a project folder with `styleDraft` in `project.json` (`from`, `reference`,
`saved`). Home's project list hides it. So the project routes (chat, changed, jobs,
cancel), spec 03's preview and the agents' project tools all work on a draft as is.

| Where | What |
| --- | --- |
| `<data>/projects/<draft>/style/tokens.json`, `style.md` | The draft style |
| `<data>/projects/<draft>/index.html` | Starter of the `from` style; its `mc-*` defaults follow the draft tokens (live sample) |
| `<data>/references/<draft>/source.<ext>` | The dropped video (deleted on save unless kept) |
| `<data>/references/<draft>/analysis.json`, `contact.png`, `frames/ref-NN.png` (640 px), `frames/thumb-NN.png` (320 px) | The analysis |

Job kinds (request files, `FILE_KINDS`): `style_analyze` and `style_compare`, both in the
quick lane. Measured on the first 120 s only.

MCP tools (stylist only): `style_draft`, `style_analyze`, `style_tokens`, `style_compare`,
`style_save`.

## Screen contract (for spec 00)

All JSON under `/api/apps/motioncut`. Owner-gated: every POST, PUT, DELETE.

| Route | Body | Answer |
| --- | --- | --- |
| `POST /styles/learn` | multipart, field `video` (the file); or JSON `{path, from?}` for a local file. Links refused (400 `bad_video`). Max 2 GB (413) | 201 `view` + `job` (the `style_analyze` job id) |
| `POST /styles/learn/new` | `{from?, title?}`. No `from`: New style. `from`: Duplicate | 201 `view` |
| `GET /styles/learn/fonts` | | `{fonts: [{family, file, weights}], eases: [str]}` for the pickers |
| `GET /styles/learn/{draft_id}` | | `view` (below). Poll while `analyzeJob` or `compareJob` runs |
| `GET /styles/learn/{draft_id}/analysis` | | Full `analysis.json` (404 `no_analysis` before it is measured) |
| `GET /styles/learn/{draft_id}/stills/{name}` | | PNG/JPG: a `stills[].file`, `contact.png`, or a `compare[]` name |
| `PUT /styles/learn/{draft_id}/tokens` | `{tokens: <partial tokens.json>}`; objects merge, lists replace | `{tokens, changed}`; 400 `bad_tokens` names the field |
| `POST /styles/learn/{draft_id}/analyze` | | 202 `{job}` (measure again) |
| `POST /styles/learn/{draft_id}/compare` | `{at?: [s, ...]}` (up to 8) | 202 `{job}` |
| `POST /styles/learn/{draft_id}/save` | `{name, summary?, keepVideo?}` | 201 `{style: {id, name, source, stills, keptVideo}}` |
| `DELETE /styles/learn/{draft_id}/video` | | `{deleted: bool}` |
| `DELETE /styles/mine/{style_id}` | | `{deleted: id}`; built-ins are never deleted |

`view` = `{draft: {id, title, chat, from, reference, saved, hasVideo}, tokens, analysis
(the derived numbers), analysisErrors, stills: [{file, time}], contact: bool, analyzeJob,
compareJob, compare: [names], lastRender, changed}`.

Screen notes: side-by-side shows `compare[]` pairs (`pair-*.jpg`) or `stills` next to
the sample player. The token editor sends one PUT per change, debounced about 200 ms,
then reloads the player when `changed` moves (`GET /projects/{id}/changed`). The chat
opens the `motioncut-stylist` agent and stores its key with `PUT /projects/{draft_id}/chat`.
Open the chat with the draft id in the first message.

## Layout

| Path | Job |
| --- | --- |
| `backend/analysis.py` | One function per source; merges into `analysis.json` |
| `backend/palette.py` | Frames at cuts → palettegen → ranked colours |
| `backend/styles_user.py` | Drafts, token checks and the variable map, save, delete user styles under `<app data>/styles/` |
| `backend/learn_routes.py` (`LEARN_ROUTES`) | Drop, analysis status, tokens, compare, save, duplicate |
| `skills/motioncut/references/style-learning.md` | How the stylist reads `analysis.json` |

## Live preview

The token editor writes tokens to a scratch sample project and the player reloads it; no render job. Writes are debounced (about 200 ms).

## Content rule

`style_save` keeps at most 6 stills, downscaled to 320 px wide, and drops audio and the source copy unless the user keeps it.

## Testing

Light, per the owner (2026-11-23): `tests/test_learn.py` covers palette ranking, frame
times, loudness parsing, link refusal, token edits, and that save keeps no footage or
audio. CI has no FFmpeg or engine, so the measure run itself was checked by hand on this
Mac (a 6 s FFmpeg clip with 3 shots and a tone): every source ran, `snapshot --against`
made pairs, and a project made from the saved style passed `hyperframes check`.
Vitest for token editor state: UI, after spec 00.
