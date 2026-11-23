# Styles

A style is data. A folder `styles/<id>/` holds:

| File | Job |
| --- | --- |
| `tokens.json` | Every value a composition reads. Checked against `schema.json` by `tests/test_styles.py`. |
| `style.md` | The same rules in words, with fixed sections: Palette roles, Type, Layout, Motion, Graphics kit, Captions, Sound, Never. Each value is marked **measured** or **chosen**. |
| `playbook.md` | Optional. How to tell a story in this style: story shape, signature moves and the blocks that make them, camera, transitions, pace per scene, an example storyboard. `style_read` returns it. |
| `starter/` | The project `project_create` copies: `index.html`, `compositions/*.html`, `hyperframes.json`. |
| `sample.mp4`, `thumb.png` | The 5 s gallery loop (it says what Motioncut does, in this style) and its poster frame. Rendered by `scripts/render_samples.py`; served by `GET /styles/{id}/sample.mp4` and `/thumb.png` for the Home screen's style cards. |
| `source.json` | Learned styles only (spec 06). |

Built-in now: `moodboard`, `product-walkthrough`, `data-story`, `paper-trail`.
Names describe a look. They never name a real creator, channel or brand
(`tests/data/deny_names.txt`).

## How tokens reach a video

```
tokens.json ──flatten──▶ index.html <html data-composition-variables='[…]'>
                              │  HyperFrames sets each one as --<id> on the root
                              ▼
compositions/<scene>.html reads var(--mc-*) in CSS and getComputedStyle in its script
```

Confirmed on HyperFrames 0.9.81: root variables cascade into every mounted scene, and a
scene's own variables (block params) come from its host's `data-variable-values`.
A number variable arrives unitless, so CSS writes `calc(var(--mc-radius) * 1px)`.

## Token → variable map

| tokens.json | Variable | Type |
| --- | --- | --- |
| `palette.bg`, `surface`, `text`, `muted`, `line`, `accent`, `on_accent`, `highlight`, `on_highlight` | `mc-bg` … `mc-on-highlight` (`_` becomes `-`) | color |
| `palette.series[0..5]` | `mc-series-1` … `mc-series-6` | color |
| `type.display.family` + `fallback` | `mc-font-display` = `"Family", fallback` | string |
| `type.body.family` + `fallback` | `mc-font-body` | string |
| `type.display.weight`, `type.body.weight` | `mc-weight-display`, `mc-weight-body` | number |
| `type.mono` (optional) family + fallback, weight | `mc-font-mono`, `mc-weight-mono`; without it a system monospace, weight 700 | string, number |
| `type.hand` (optional) family + fallback, weight | `mc-font-hand`, `mc-weight-hand`; without it the display face | string, number |
| `type.display.case`, `tracking` | `mc-case`, `mc-tracking` (em) | string, number |
| `type.sizes[<ratio>].display/title/body/caption/figure` | `mc-size-display` … `mc-size-figure` (px, the project's ratio) | number |
| `type.sizes[<ratio>].margin` | `mc-margin` (px) | number |
| `layout.text_max` | `mc-text-max` (% of width) | number |
| `shape.radius`, `stroke`, `shadow` | `mc-radius`, `mc-stroke` (px), `mc-shadow` (CSS) | number, number, string |
| `motion.enter`, `exit`, `ease_in`, `ease_out` | `mc-enter`, `mc-exit`, `mc-ease-in`, `mc-ease-out` | string |
| `motion.energy`, `stagger`, `shot_len`, `hold` | `mc-energy`, `mc-stagger`, `mc-shot-len`, `mc-hold` | number |
| `captions.on`, `position`, `style` | `mc-captions`, `mc-caption-position`, `mc-caption-style` | boolean, string, string |
| `sound.wpm` | `mc-wpm` | number |

`layout.columns`, `motion.transition`, `motion.shot_range`, `texture`, `sound.tempo` and
`sound.sfx_on_hits` guide the agents and the starter's backdrop; no block reads them.

Switching a project's style (part B) rewrites only this variable list. Content, timing
and scene files stay as they are.

## Starter contract

- `index.html` declares the 16:9 variables, `@font-face` rules pointing at
  `assets/fonts/<file>`, a backdrop layer, and the scene hosts.
- `project_create` (spec 02) must add `assets/`: `gsap.min.js` and each file in
  `tokens.json` → `fonts` copied from `fonts/`. The committed starter has no `assets/`.
- Each scene in `compositions/` is a block copy (prefix renamed to the scene id) or a
  style-owned scene (`hook.html` in Paper Trail). Product Walkthrough's starter is block copies only.

## Checks run for part A

Each starter, assembled with `assets/` as above, passes `hyperframes check --json`
(HyperFrames 0.9.81, `ok: true`, no errors) at 16:9. Other ratios and every block in
every preset are part B (task 7.2).
