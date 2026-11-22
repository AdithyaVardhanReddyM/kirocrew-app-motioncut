# Blocks

Scene templates the composer copies into a project instead of writing from scratch.
Each `blocks/<name>/` holds:

- `block.html`: a HyperFrames scene file (`<template>`). Colours, fonts, sizes, corners
  and motion come only from the style's `--mc-*` variables (see `styles/README.md`).
- `block.json`: `name`, a one-line `use`, the id `prefix`, the default `duration` in
  seconds, and `params` (the block's own variables, same shape as
  `data-composition-variables`).

## Copying a block (block_add, part B)

1. Copy `block.html` to `compositions/<scene>.html`, replacing every `mcb-<name>` with
   the scene id. Every id, class and the composition id carry that prefix, so plain
   text replacement is safe.
2. Set the stage clip's `data-duration` to the host slot, and `data-width` /
   `data-height` to the project's ratio.
3. Mount it from `index.html` with `data-composition-id`, `id` and the timeline key all
   equal to the scene id, and the params in `data-variable-values`.

List params use `|` between items and `:` inside an item (`Search:62|Video:31`). Bar
race items take several values: `9 am:22,18,15`. Text params bind with `data-var-text`.

| Block | Use |
| --- | --- |
| title-card | Opening title: kicker, headline and one line under it |
| section-card | Chapter break: big number and chapter name |
| stat-counter | One number that counts up, with a label |
| big-number | A huge figure that lands, with what it means |
| bar-chart | Horizontal bars; `race: true` makes a bar race |
| line-chart | A line that draws in, ending on a value tag |
| donut-chart | Parts of a whole with a legend |
| area-chart | A filled area that sweeps in |
| comparison | Two sides with points each |
| timeline | Dates along a line, each with a note |
| process-steps | Numbered steps joined by arrows |
| icon-grid | Up to six features with line icons |
| map-pins | Abstract map with places that pin in |
| quote-card | A short quote with who said it |
| lower-third | Name and role over footage |
| caption-track | Captions paced by the style's words per minute |
| logo-outro | Closing card: mark, name, line, link |

No HyperFrames registry blocks are used yet; any added with `hyperframes add` get a
line in `NOTICE`.
