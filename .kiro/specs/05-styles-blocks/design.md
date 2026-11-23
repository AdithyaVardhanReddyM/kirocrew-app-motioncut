# Design Document: 05-styles-blocks

## Overview

Styles are data; blocks are HTML that read tokens through CSS variables. A project holds a copy of its style's tokens in `data-composition-variables`, so the inspector and a style switch both edit one place.

```
styles/<id>/tokens.json ──▶ project index.html (data-composition-variables)
                                   ▲
blocks/<block>/block.html ─copy─▶ compositions/<scene>.html  (reads var(--mc-*))
```

Source: `docs/PLAN.md` ("Styles", "Blocks"), 2026-11-23.

**To confirm in implementation (task 1):** how `data-composition-variables` is declared and read at the pinned HyperFrames version; how a sub-composition reads a variable; `hyperframes add` behaviour and licence lines for registry blocks; check rules that block a looping 5 s sample. Take the Phase 0 spike's findings first.

## Confirmed

Checked 2026-11-23 on HyperFrames 0.9.81 (the spike's pinned engine):

- Variables declared on `index.html`'s `<html data-composition-variables>` are set as `--<id>` on the root and cascade into every mounted scene, in CSS and through `getComputedStyle` in a scene script. So tokens live once, in `index.html`, as `mc-*` variables.
- A scene's own variables (block params) come from its host's `data-variable-values`; text binds with `data-var-text`. They stay inside that mount.
- Number variables arrive unitless: CSS uses `calc(var(--mc-x) * 1px)`.
- Scene files: everything inside `<template>`, root `id="root"`, host id = composition id = timeline key, `fromTo` only, no `top`/`left` tweens (lint error `gsap_non_transform_motion`).
- Fonts other than HyperFrames' bundled set need `@font-face` in the file that names them; blocks name fonts only through `var(--mc-font-*)`, and `index.html` holds the faces pointing at `assets/fonts/`.
- `hyperframes add` and registry blocks: not used yet.
- Token list, flatten rule and starter contract: `styles/README.md`. Block copy rule: `blocks/README.md`.
- Owner, 2026-11-23: 4 built-ins now (Moodboard, Product Walkthrough, Data Story, Paper Trail); the other presets later. Owner, 2026-11-23: Paper Trail replaces Kinetic Type, built from reference clips studied for patterns only. Owner, 2026-11-23: Product Walkthrough rebuilt the same way, with seven new blocks and a `blur` enter mode. Owner, 2026-11-23: Data Story rebuilt the same way, with six new blocks; its display face is now Bricolage Grotesque (Sora stays bundled, unused). Owner, 2026-11-23: Moodboard replaces Desk Notes, built the same way from five reference clips, with six new blocks (`tile-scatter`, `word-build`, `card-fan`, `node-link`, `variant-strip`, `tile-swarm`) and Instrument Serif added to `fonts/` (Urbanist stays bundled for the UI, unused by styles). The editor harness keeps its own copy of the old starter in `ui/harness/project/`.

## Layout

| Path | Job |
| --- | --- |
| `styles/<id>/` | 12 preset folders |
| `styles/schema.json` | `tokens.json` schema |
| `blocks/<name>/block.html`, `block.json` | Block source and its params and one-line use |
| `backend/styles.py` | List, read, apply (rewrite variables) |
| `backend/blocks.py` | List, add (copy with new ids) |
| `scripts/render_samples.py` | Renders every preset's sample and thumb; run by hand, output committed |
| `backend/routes.py` (`STYLE_ROUTES`) | `/styles`, `/styles/{style_id}`, `/blocks` |

## Token names

All variables prefixed `--mc-`: palette roles (`bg`, `text`, `accent`, `highlight`, `series-1..6`), type (`font-display`, `font-body`, sizes per ratio), motion (`shot-len`, `ease-in`, `ease-out`, `hold`), shape (`radius`). Exact list fixed in task 2.

## Naming rule

A test scans `styles/` and `blocks/` for a deny list of creator, channel and brand names. The list lives in `tests/data/deny_names.txt`.

## Testing

pytest: schema for all presets, apply keeps content, block add ids, deny-list scan. `hyperframes check` on every block × preset × ratio runs as a local script for now, not in CI.
