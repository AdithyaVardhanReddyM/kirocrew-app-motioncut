# Requirements Document

## Introduction

Build phase 5 of `docs/PLAN.md`: the 12 built-in styles with samples, the style gallery, applying a style to a project, and the block library. Split in two parts (`PLAN-REVIEW.md` #9). **Part A** (no engine needed, can start early): the style file format, the `tokens.json` schema, the 12 presets' `style.md` and `tokens.json`, and block HTML. **Part B** (after `01-engine-setup` works): rendered samples and thumbnails, `hyperframes check` over blocks, and style apply. The gallery screen is built by `00-ui-design-system`. Routes go in `STYLE_ROUTES`.

**Out of scope:** learning a style from a video and the token editor (06).

**Terms.**
- Style: a folder `styles/<id>/` with `style.md`, `tokens.json`, `sample.mp4`, `thumb.png` (and `source.json` for learned styles).
- Tokens: the machine-readable values the inspector edits and compositions read as variables.
- Block: a scene template in `blocks/`, parameterised by tokens, copied into a project as editable source.
- Starter: the project files a style gives `project_create`.

## Requirements

### 1. Style format

1. `style.md` SHALL have fixed sections: Palette roles, Type, Layout, Motion, Graphics kit, Captions, Sound, Never.
2. Each value SHALL be marked **measured** or **chosen**.
3. `tokens.json` SHALL hold every value a composition reads, under one schema checked by a test.
4. A style SHALL never name a real creator, channel or brand in its id, name, sample or output.

### 2. Built-in presets

1. The app SHALL ship 11 presets, made from scratch: Paper Trail, Desk Notes, Product Walkthrough, Flat Science, Ledger, Clay World, Whiteboard, Newsroom, Data Story, Film Archive, Neon Terminal. (Owner, 2026-11-23: Paper Trail replaces Paper Collage and Kinetic Type. Owner, 2026-11-23: Moodboard replaces Desk Notes.)
2. Each preset SHALL have its own starter project (part A), then a 5-second looping sample and a thumbnail (part B).
3. Samples SHALL be committed at 720p, about 600 KB each, and replaced rarely; or rendered on first run. No Git LFS. **(open question in the plan; the owner decides before part B)**
4. Presets SHALL use bundled OFL fonts only, credited in `NOTICE`.

### 3. Gallery

1. Home's Styles section SHALL show built-in and saved styles, each with its sample.
2. Hovering SHALL play the sample. Keyboard focus SHALL play it too.
3. **New style** SHALL open the stylist chat (flow in 06).

### 4. Applying a style

1. The style chip in the editor SHALL switch a project's style.
2. Switching SHALL rewrite the project's variables and leave its content and timing alone.
3. The director SHALL pick the closest preset when a user names a creator or channel, and SHALL never repeat the name.

### 5. Blocks

1. The library SHALL include: title card, section card, stat counter, big number, bar chart (with a race variant), line, donut, area, comparison, timeline, process steps, icon grid, map with pins, quote card, lower third, caption track, logo outro.
2. Every block SHALL read colours, fonts and motion from tokens only.
3. `block_list()` SHALL list blocks with a one-line use; `block_add(project, block)` SHALL copy one in as editable source.
4. The composer SHALL prefer blocks over writing from scratch.
5. HyperFrames registry blocks MAY be added with `hyperframes add`, with credit in `NOTICE`.

### 6. Quality

1. Every block in every preset SHALL pass `hyperframes check` with no errors in all four ratios.

### 7. Done

1. Part A SHALL be done when the schema test passes for all 12 presets and every block. Part B SHALL be done when CI is green and the gallery and style switch pass a hand check on this Mac.
