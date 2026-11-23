# Data Story

Numbers as the hero: one big figure or chart per beat on a flat lilac, yellow or black field, values that count while their chart grows, and letters that roll in.

Values marked **measured** were measured from reference clips studied for this style (patterns
only: no frames, names, logos or numbers from them ship). Values marked **chosen** were picked
to fit. The numbers live in `tokens.json`; this file explains them. How to tell a story in
this style is in `playbook.md`.

## Palette roles

| Role | Hex | Mark |
| --- | --- | --- |
| Background (lilac field) | `#a69ec5` | **measured** |
| Surface (pale lilac-white field, cards) | `#f2f0f7` | **measured** |
| Text (ink, and the dark field) | `#0e0e0e` | **measured** |
| Muted text | `#3b3742` | **chosen** (darkened from the measured `#4c484d` to read on lilac) |
| Lines and tracks | `#c3c2ce` | **measured** |
| Accent (violet) | `#5448e3` (text on it `#ffffff`) | **measured** |
| Highlight (yellow) | `#f3f260` (text on it `#0e0e0e`) | **measured** |
| Series 1-6 | `#5448e3`, `#7edee6`, `#f59e4b`, `#e19ab8`, `#9a69fa`, `#f3f260` | orange **chosen**, rest **measured** |

Five flat fields to cut between, one per beat: lilac (`bg`), pale (`surface`), violet
(`accent`), yellow (`highlight`) and ink (`text`). On the ink field numbers turn yellow.
Gradients live only inside chart shapes: columns, wedges and treemap tiles run from a series
colour to pale. Never the same field twice in a row.

## Type

- Display: **Bricolage Grotesque** 700, case `none`, tracking -0.04 em. **chosen** (its width
  axis gives the heavy condensed caps seen on the big rolling numbers)
- Body and labels: **Inter** 500. **chosen**
- Fonts are bundled OFL files in `fonts/` (see `NOTICE`).

Sizes in px per ratio (**chosen**):

| Ratio | Display | Title | Body | Caption | Figure | Margin |
| --- | --- | --- | --- | --- | --- | --- |
| 16:9 | 116 | 60 | 34 | 40 | 300 | 104 |
| 9:16 | 100 | 52 | 30 | 36 | 260 | 120 |
| 1:1 | 88 | 46 | 27 | 32 | 228 | 66 |
| 4:5 | 92 | 48 | 28 | 33 | 240 | 70 |

Two voices: the number, huge and tight (`$3.63B`, `↑71%`, `50K`), and the label, tiny caps
in Inter (`TOTAL SALES`, `AVG RETENTION`). Hero stats can go condensed and all caps. Numbers
are tabular so counters never wobble.

## Layout

- Grid: 12 columns; margin as above. **chosen**
- Text may take at most 64% of the frame width. **chosen**
- Safe area: keep copy inside the margin; captions own the top band. **chosen**
- 9:16: words stay in the band the phone apps leave clear, 288 to 1248 px down; the blocks move their frame there on their own. **chosen**

Full-bleed: charts touch the frame edges (columns stand on the bottom edge, area charts
bleed off it, treemaps fill the frame). The number sits top-left or dead centre. Widget
cards collage and overlap. Never a chart inside a box with a title bar.

## Motion

- Typical beat: 2 s (range 0.7-4 s). **measured** (a new chart every 2.0 s; montage cuts
  every 0.67 s; a scrub plus flip over 3.9 s)
- Enter: `rise`; exit: `none`; stagger 0.06 s; energy 0.85. **chosen**
- Transitions: `cut` to a new field colour on the beat. **measured**
- Eases (GSAP): in `power3.in`, out `power4.out`. **chosen** (fast settle, no bounce)
- Hold before a cut: 0.5 s. **chosen**

The number always moves: it counts while its chart grows, ticks up a few units on a widget,
or rolls in letter by letter, each character sliding up in its own slot. Columns rise,
areas draw left to right, treemap tiles open from their corner, a cursor scrubs a chart
with a tooltip. The camera barely moves (a 2-3% push); the data does the moving.

## Graphics kit

- Corner radius 28 px, no border, a soft shadow `0 24px 60px rgba(14, 14, 14, 0.18)` on
  cards. **chosen**
- Texture: `none`. **measured** (flat fields)

Flat colour fields; full-bleed columns, areas and treemap tiles with series-to-pale
gradients; a diagonal gradient wedge behind a delta; widget cards in ink, white, yellow and
tinted lilac with a dot label, a change pill and a mini line, bars or ring; a dark tooltip
pill on a hover line; thin bars that darken as the cursor passes.

## Captions

- Off, position `top`, look `plain`. **measured** (none of the clips use captions)

When on: plain, top band, so they never cover the chart's bottom edge.

## Sound

- Music tempo 110-128 bpm; sound effects on hits: yes; narration 170 wpm. **chosen**

A tight, modern beat. A soft tick while numbers count, a click on each slot roll and cut,
a whoosh on a card flip. Narration is quick and confident.

## Never

- No invented numbers presented as real: example data is labelled as an example.
- No numbers without a label.
- No 3D charts, no pie charts; use a treemap or donut for parts of a whole.
- No more than one chart per beat (the widget collage counts as one).
- No still number: it counts, ticks or rolls.
- No same field colour twice in a row.
