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

## Token shapes `style_tokens` accepts

Send only the values you change, nested as in `tokens.json`
(`{"palette": {"accent": "#e4572e"}, "sound": {"wpm": 150}}`). Anything else is refused
with the path that is wrong.

| Path | Shape |
| --- | --- |
| `palette.bg`, `surface`, `text`, `muted`, `line`, `accent`, `on_accent`, `highlight`, `on_highlight` | `"#rrggbb"`: six lower-case hex digits |
| `palette.series` | exactly 6 of those |
| `type.display` / `body` / `mono` / `hand` | `{"family": "<bundled family>", "fallback": "sans-serif" \| "serif" \| "monospace" \| "cursive", "weight": 100-900}`; `display` also takes `case` (`none`, `uppercase`, `lowercase`) and `tracking` (-0.1 to 0.3) |
| `type.sizes["16:9"]`, `["9:16"]`, `["1:1"]`, `["4:5"]` | whole px: `display` 24-400, `title` 20-240, `body` 16-120, `caption` 16-160, `figure` 40-600, `margin` 0-400 |
| `layout` | `columns` 1-24 (whole), `text_max` 20-100 (% width) |
| `motion.enter` | `rise`, `pop`, `slide`, `fade`, `scale`, `wipe` or `blur` |
| `motion.exit` | `fade`, `drop`, `slide` or `none` |
| `motion.transition` | `cut`, `fade`, `slide`, `wipe` or `zoom` |
| `motion.ease_in`, `ease_out` | a GSAP ease: `power1`-`power4`, `back`, `elastic`, `bounce`, `circ`, `expo` or `sine` + `.in` / `.out` / `.inOut`, optionally `(1.4)`; or `none`, `linear`, `steps(n)` |
| `motion.energy`, `stagger` | 0 to 1 |
| `motion.shot_len` | seconds, 0.3-30; `shot_range` `[low, high]` seconds; `hold` 0-10 |
| `shape` | `radius` 0-80, `stroke` 0-12, `shadow` a CSS box-shadow without `;{}<>` or quotes |
| `texture` | `none`, `paper`, `glow`, `grid`, `dots` or `grain` |
| `captions` | `on` true/false, `position` `top`/`center`/`bottom`, `style` `box`/`plain`/`pop` |
| `sound.wpm` | a whole number 60-260 (round a measured 151.6 to 152) |
| `sound.tempo` | `[low, high]`, two whole numbers 40-220 (a measured 118 bpm → `[114, 122]`) |
| `sound.sfx_on_hits` | true/false |
| `measured` | list of the dotted paths you set from numbers (`"palette.bg"`, `"sound.tempo"`) |

Fonts: the family must be one of the bundled fonts (the refusal lists them); `fonts` is
kept in step with the type roles for you.
