# Data Story playbook

How to make a video in this style. `style.md` holds the values; this file holds the craft.
Read both before writing a storyboard.

## When to use it

- A story told through numbers: a year in review, results, a report, a market, "by the
  numbers", growth updates, creator and channel stats, survey findings.
- Social clips and loops (1:1, 9:16) as much as wide videos (16:9).

Not for: product demos (use Product Walkthrough), a story with a twist and evidence (use
Paper Trail), picture-led launches and manifestos (use Moodboard).

## What you need from the user

The numbers. Ask in the interview, once:

1. **The headline number**: the one figure the video is about.
2. **Four to eight more**, each with what it means: a change (40% → 71%), a comparison
   (2024 vs 2025), a trend (a series of values), parts of a whole (shares), a few KPIs.
3. **Units and time**: $, %, K, per week, which months.
4. **Where they come from** (for the end or the description).

Use only their numbers. If they have none, build the video with clearly made-up example
data: say so in chat, and on screen in a title or second line (`scrub-chart`'s `sub`, a
treemap or tower title) wherever it fits. Never round a number into a claim it does not
support.

## Story shape

| Beat | Share of the video | What it does |
| --- | --- | --- |
| Hook | first 2-4 s | The headline number rolling in at frame 0, maybe followed by one or two more. |
| Context | ~20% | What it means: the change (delta), the comparison (columns). |
| Build | ~50% | One metric per beat, each a different chart: the trend, the split, the dashboard. |
| Payoff | last 3 s | The verdict as one number ("3x"), held 2 s. Often the hook number again. |

Lengths: 15 s is 6-8 beats, 30 s is 10-14 beats, 60 s is 20-26 beats. Each beat is one
number or one chart. Change the chart type every beat so the rhythm never repeats.

## Signature moves

Use 5-7 in a video. Each says how to build it.

1. **Slot roll**: huge condensed numbers, each character sliding up into its own slot,
   staggered; a small caps label rolls in under the right edge. Several stats roll from one
   to the next. The hook and the payoff. Best on the ink field (numbers turn yellow).
   Block: `slot-stat`.
2. **Delta tile**: a change as a full-frame tile: an arrow and the number counting up in the
   top-left corner, a gradient wedge sweeping in on a diagonal, a caption bottom-left. Give
   the value without a sign when the arrow shows the direction. Block: `delta-tile`.
3. **Towers**: two to four full-height columns rising side by side to their values while the
   numbers count at their feet. Before/after, this year/last year, A vs B. Block:
   `tower-compare`.
4. **Draw and scrub**: a chart draws left to right while its big value counts, then a cursor
   scrubs it and a tooltip shows the value under it. `mode: area` for trends, `mode: bars`
   for daily or weekly counts (the bars darken as the cursor passes). `frame: card` puts it
   on a card that can flip in and out (`flip`). Block: `scrub-chart`.
5. **Treemap**: parts of a whole as full-frame tiles that open one after another, sized by
   share. Up to six parts. Block: `treemap`.
6. **Widget collage**: two to four dashboard cards slide in and overlap, each with a value
   that ticks up, a change pill and a mini line, bars or ring. For "everything at once".
   Block: `kpi-cards`.
7. **Classic charts**: `bar-chart` (with `race` for ranks over time), `line-chart`,
   `donut-chart`, `area-chart` and `big-number` all pick up this palette. Use them for data
   the blocks above do not fit, such as a ranking.

## Camera

- Almost locked off: a 2-3% push over a beat at most. The data does the moving.
- Charts bleed off the frame edges; never shrink a chart into a box to leave room.

## Transitions

| Moment | Transition |
| --- | --- |
| Default, between beats | Hard cut on the beat to a new field colour |
| Number to number | The slot roll (old rolls up and out, new rolls in) |
| Into or out of a card | Card flip on its vertical axis |
| Into a change | The delta tile's wedge sweep |
| Never | Cross-fades, spins, 3D chart turns |

## Words

- Narration is quick and plain, about 170 words per minute, one number per sentence, the
  number said as it lands.
- On screen: the number and a 1-4 word label. A caption line under a delta tile can be up
  to 8 words; give it 0.5 s plus 0.3 s a word.
- Labels are what the number counts, not a sentence ("Avg basket", "Came back").
- Example data is marked as an example (the starter's trend says so in its second line).

## Field rotation

Use the five fields in turn, never the same twice in a row: ink (`text`) for the hook and the
payoff, violet (`accent`) for a delta, pale (`surface`) for towers, yellow (`highlight`) for
a trend, lilac (`bg`) for widget cards. Treemaps fill the frame with their own colours.

## Pace per scene

| Scene type | Length | Layers |
| --- | --- | --- |
| Hook (slot roll) | 1.3-1.5 s per stat | first stat half up at frame 0, label by 0.15 s |
| Delta | 2.5-3 s | wedge (0 s), number counting 0-1.5 s, caption (0.35 s) |
| Towers | 2.5-3 s | columns rise and count over 1.4 s, labels at 0.15 s |
| Draw and scrub | 3-3.5 s | draw with the value 0-1.4 s, scrub 1.5-2.6 s, hold |
| Treemap | 2.5-3 s | tiles every 0.2 s, names follow |
| Widget collage | 3 s | cards every 0.16 s, values tick, pills pop, charts draw |
| Payoff | 2.5-3 s | one stat rolls in, held 2 s |

Sound: a soft tick while numbers count, a click on each cut and slot roll, a whoosh on a
flip. Music 110-128 bpm.

## Example storyboard (25 s, 16:9)

A made-up online shop's year, with example data. This is the starter.

| # | Time | Scene | On screen | Narration | Moves |
| --- | --- | --- | --- | --- | --- |
| 1 | 0-4.2 | Hook | Ink field: 12.4K Orders → 71% Came back → 4.8 Avg rating | "Twelve thousand orders. Seventy-one percent came back. Rated four point eight." | slot roll |
| 2 | 4.2-7 | Context | Violet tile: ↑71%, "of customers came back for a second order" | "Up from forty." | delta tile |
| 3 | 7-9.6 | Context | Pale field: towers $42K (2024) and $68K (2025) | "Revenue grew by more than half." | towers |
| 4 | 9.6-13 | Build | Yellow field: "Weekly orders / Example data" 412, area draws, scrub to a week | "Every month beat the last." | draw and scrub (area) |
| 5 | 13-15.8 | Build | Treemap: Search 46%, Social 24%, Email 14%, Direct 10%, Other 6% | "Most found the shop through search." | treemap |
| 6 | 15.8-18.8 | Build | Lilac field: cards Repeat orders 4,812, Avg basket $38, Reviews 1,204 | "Repeat orders, bigger baskets, more reviews." | widget collage |
| 7 | 18.8-22.2 | Build | Pale field: "Email signups" card, bars, scrub, flips in and out | "And the list kept growing." | draw and scrub (bars, card) |
| 8 | 22.2-25 | Payoff | Ink field: 3X more repeat orders | "Three times the repeat orders." | slot roll |

## Mistakes to avoid

- Slides: a title, a chart in a box and bullet points.
- Two charts in one beat, or the same chart type twice in a row.
- A still number: if it is not counting, ticking or rolling, add the move.
- Tiny labels on huge numbers with no unit.
- Made-up numbers without "Example data".

## Before you render

- The hook number is on screen at 0 s.
- Every beat has one number or chart and a label for it.
- Fields change every beat; no field twice in a row.
- Every number comes from the user or is marked as example data.
- The payoff is held at least 2 s.
