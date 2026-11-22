# Requirements Document

## Introduction

Build phase 6 of `docs/PLAN.md`: learn a style from the user's own video, and make your own style. The measure pipeline, the stylist flow, the side-by-side sample, and the token editor with live preview. Builds on `05-styles-blocks` (style format, blocks, gallery) and `02-agents-mcp-jobs` (job runner, stylist agent).

The screens (Learn a style, token editor) are built by `00-ui-design-system`; routes go in `LEARN_ROUTES`, owner-gated. HyperFrames `measure` facts are marked **(verify in task 1)**.

**Out of scope:** downloading videos from any site; HyperFrames Pro features (`reverse-any-video`, style templates, cloud).

**Terms.**
- Reference video: a file the user drops in and has the right to use.
- Analysis: `analysis.json` plus a contact sheet, made with no model in the loop.
- Draft: a `style.md` and `tokens.json` the stylist writes from the analysis.
- Token editor: the screen with colour, font, slider and ease controls for a style.

## Requirements

### 1. Add a video

1. **Learn a style** SHALL accept the user's own file only. It SHALL refuse URLs.
2. The file SHALL be copied into the app's data folder.

### 2. Measure

1. `style_analyze(video)` SHALL run as a job and write `analysis.json` and a contact sheet, with no model.
2. It SHALL use: `ffprobe` (size, rate, length); `hyperframes measure cuts`, `events --map`, `look`, `ink`, `curve`; FFmpeg `palettegen` at each cut (6 to 8 colours by area); `hyperframes beats` and FFmpeg `ebur128`; local `hyperframes transcribe --engine whisper` for words per minute and on-screen captions.
3. No step SHALL need a sign-in or a paid plan. Spike: `measure probe`, `cuts`, `events`, `look` and `beats` run signed out. **(verify in task 1: `measure ink`, `curve`, and `transcribe`)**
4. Beats SHALL be measured by putting the reference's audio in a scratch project as an `<audio>` clip, since `beats` works on a project.

### 3. Write

1. The stylist SHALL read the analysis, look at the frames, and write a draft marking each value measured or chosen.
2. The stylist SHALL propose a descriptive name. It SHALL never use a creator, channel or brand name.

### 4. Prove

1. The stylist SHALL build a 6 to 8 second sample in the draft style on neutral content and render it.
2. The page SHALL show the sample next to frames from the original (`snapshot --against`). **(verify in task 1: flag exists at the pinned version)**

### 5. Tune and save

1. The user SHALL tune in chat or in the token editor, then save with `style_save(draft)`.
2. After save, the user MAY delete the original video. The style SHALL keep only numbers and a few small reference stills in `source.json` and its folder.
3. No footage, faces, voices, logos or show names SHALL be carried into the style.

### 6. Make your own

1. **New style** SHALL open the stylist chat, which works from words and reference images.
2. The token editor SHALL offer colour pickers, font pickers (bundled fonts only), sliders for pace, motion energy and corner radius, and an ease picker.
3. A live sample SHALL re-render in the player on every change, with no full render.
4. **Duplicate** SHALL start a new style from any built-in.

### 7. Done

1. The phase SHALL be done when CI is green and a style learned from a local file is saved and applied on this Mac.
