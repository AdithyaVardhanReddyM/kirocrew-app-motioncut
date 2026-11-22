# Blocks

Scene templates in the app's `blocks/` folder. `block_list` returns each block's
name, one-line use, default duration and params.

| Block | Use |
| --- | --- |
| title-card | Opening title: kicker, headline, one line under it |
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

## `block_add(project, block, scene, start, duration, params)`

One call makes one scene:

1. copies `block.html` to `compositions/<scene>.html`, renaming the block's id prefix
   to the scene id and setting the frame size to the project's ratio;
2. mounts a host in `index.html` at `start` seconds for `duration` seconds with
   `params` as its `data-variable-values`;
3. stretches the video length to the last scene's end.

Param formats: lists use `|` between items and `:` inside one (`Search:62|Video:31`);
a bar race item takes several values (`9 am:22,18,15`). Unknown params are dropped
and listed in `ignoredParams`.

Scenes do not overlap on track 1: start each one where the last ends. To remove an
example scene from the starter, delete its host `<div ...></div>` from `index.html`
with `file_edit`, then fix the root `data-duration` and `const DUR`.
