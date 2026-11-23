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

At 9:16 the blocks keep their words in the band the phone apps leave clear (288 to 1248 px down,
about 18% in from each side), and no reading text is set under 28 px.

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
| caption-track | Captions from narrate's word timings (`words`: `audio/narration/<scene>.words.json`) or paced by the style's words per minute; shows whenever it is added, even if the style has captions off |
| logo-outro | Closing card: mark, name, line, link; `logo` (an image path in `assets/`, from asset_fetch) replaces the drawn mark |
| cutout-poster | An editorial poster: mono kicker, serif title with an italic line, a black-and-white cut-out (an assets/ image, or drawn keycaps or a tangle) on a disc, props, a statement that builds word by word (`*stars*` mark accent words), a mono caption |
| scribble-word | A key word with a hand-drawn circle, underline, arrow or box drawing on, and a hand-written note |
| callout | An object or a user photo with up to three tags on leader lines that draw out to it |
| digit-roll | A year or number that builds digit by digit, or paper chips that cover an old number |
| typewriter-line | A statement typed letter by letter with a caret; the key word gets an underline |
| panel-wipe | The turn: a colour panel sweeps across, then a lead-in and big words land on it |
| photo-print | A photo the user gave, as a black-and-white torn, circle or framed print, with a name |
| blur-headline | A two-tone headline that sharpens in from a blur word by word, with optional face chips, floating tags and a badge |
| prompt-bar | A glass search or prompt bar: the question types in, a ghost completion is accepted, the button is clicked and the bar grows into a card of answers |
| cursor-zoom | An app window or laptop tilts in, the cursor clicks a button, the camera dives in to the click and a toast confirms it |
| float-cards | A hero object with UI chips floating around it at different depths, or app icons orbiting a person |
| logo-spark | Logo reveal: a spark sweeps a ring on a night ground, the ring becomes the app icon, a flash to light, the name types in, then tagline, buttons, link; `logo` (an image path in `assets/`) replaces the icon's letters |
| bubble-wipe | Transition: a glass bubble swells into a full accent ground; the line repeats faintly behind and the headline lands |
| proof-count | Social proof: a count ticking up to the customer number, a rating, a strip of plain wordmarks |
| slot-stat | Huge condensed numbers that roll in letter by letter in their own slots, with a small label; several stats roll one to the next |
| delta-tile | A change as a full-frame tile: an arrow and a number counting up in the corner, a gradient wedge, a caption |
| tower-compare | Two to four full-height columns rising side by side while their values count |
| scrub-chart | A chart that draws while its value counts, then a cursor scrubs it with a tooltip; area or bars, full frame or a flipping card |
| treemap | Parts of a whole as full-frame tiles that open one by one, sized by share |
| kpi-cards | Two to four dashboard cards sliding in over a field, values ticking, change pills and mini charts |
| tile-scatter | A short line in the middle of a white canvas while picture tiles land around it at different depths, drift, then fly out; or tiles settle in a ring round a centre circle |
| word-build | A sentence that builds one word per spoken word in the middle of the canvas: words wait grey and turn ink, picture chips sit inside the line, huge faint ghost words drift above and mirrored below; or a big line typed with a caret and a selection sweep |
| card-fan | Tall picture cards fanned on a turning arc, each card's picture changing in a ripple, with a two-line title in the hollow of the arc |
| node-link | A simple flow diagram: two or three circle nodes with name tags, dashed links with dots travelling along them and amount tags, an elbow tag above, then a frame draws round it and a title lands |
| variant-strip | One picture that changes look step by step while a row of thumbnails marks which one is showing and a list names each look; a small label types in above |
| tile-swarm | Outro: dozens of tiny picture tiles burst into a cloud, drift, then collapse into one point that becomes a mark, the name and a link |

The six blocks above from `scribble-word` down take `field` (the paper colour: `bg`,
`surface`, `accent`, `highlight`, `text` or `series-2`; `panel-wipe` takes `panel` and
`from`) and `drift` (a slow camera push over the scene, 0 to 0.2). Text on a field turns
to that field's ink colour on its own.

The seven blocks from `blur-headline` down take `field` (the ground: `glow`, the background
with the style's blue bloom; `bg`, plain; `accent`; or `night`, the accent mixed deep into
black) and `drift` (a slow camera push, 0 to 0.2). `logo-spark` makes its own night-to-light
ground and takes `end` instead; `bubble-wipe` takes `from` and `to`. UI inside them (windows,
cards, rows) stays light on any ground, and its words come from the params.

The six blocks from `slot-stat` down take `field` (`bg`, `surface`, `accent`, `highlight` or
`text`, the dark field, where numbers turn to the highlight colour) and `drift` (0 to 0.2).
Numbers in their params keep their format while they count (`$3.63B`, `4,812`, `71%`).

The six blocks from `tile-scatter` down take `field` (`bg`, the canvas; `surface`, white; `text`,
night; or `accent`) and `drift` (0 to 0.2). Pictures come from the user (`images`, `chips`,
`center`: image paths in `assets/` from asset_fetch, split by `|`); without them each tile is an abstract art card drawn from the
series colours. Words waiting to be spoken show as the ink at part opacity, so they work on any
ground. `word-build` takes `[]` in its line for a picture chip.

No HyperFrames registry blocks are used yet; any added with `hyperframes add` get a
line in `NOTICE`.
