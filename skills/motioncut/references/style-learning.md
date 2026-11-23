# Reading a style analysis

`style_analyze(draft)` returns `measured` (the numbers below), `errors` (sources that
failed; treat those values as **chosen**) and stills taken just after each cut.
Measured on the first 2 minutes only.

| Number | What it tells you | Token |
| --- | --- | --- |
| `shotSeconds.median`, `min`, `max` | How long a shot stays | `motion.shot_len`, `motion.shot_range` |
| `cutsPerMinute` | Pace | `motion.shot_len`, `motion.energy` |
| `holds.mean` | How long things rest before the next change | `motion.hold` |
| `events` (appear, change, flash) | Busy or calm; many appears = build-ups | `motion.stagger`, `motion.enter` |
| `palette` (`hex`, `share` by area) | Biggest share is usually the background; small saturated shares are accents | `palette.*` |
| `look.luma`, `contrast`, `saturation`, `warmth` | Light or dark, punchy or soft, warm or cool | `palette.bg`, `texture` |
| `eases`, `moveSeconds`, `overshootPct` | How things move: overshoot above 5 % means `back.out`; things that arrive out of focus and sharpen mean `blur` | `motion.ease_out`, `motion.enter` |
| `bpm` | Music tempo | `sound.tempo` |
| `loudness.lufs` | How loud the mix is | none; mention it in style.md Sound |
| `wpm` | Narration pace (missing when no local speech model) | `sound.wpm` |

## Rules

- A token you set from a number above goes in `measured` (dotted path, like
  `motion.shot_len` or `palette.bg`). Everything else is chosen.
- Contrast: `palette.text` on `palette.bg` must stay readable (4.5:1). Fix the measured
  colour slightly rather than ship low contrast, and say so in style.md.
- Type: the stills show the shape (rounded, geometric, condensed, heavy). Pick the
  nearest bundled font; never guess the original's font name.
- Sizes: keep the 4 ratios in `type.sizes`; scale them from the 16:9 values.
- The name says what the look is ("Warm Paper Notes", "Neon Grid Data"). Never a
  creator, channel, show or brand name.
