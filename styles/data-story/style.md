# Data Story

The story told through numbers: one stat per scene, charts that draw in with a single annotation, quiet type and a lot of air.

Every value here is **chosen**: this is a built-in style made from scratch, so nothing was measured.
The numbers live in `tokens.json`; this file explains them.

## Palette roles

| Role | Hex | Mark |
| --- | --- | --- |
| Background | `#fbfaf6` | **chosen** |
| Surface (cards) | `#ffffff` | **chosen** |
| Text | `#17202b` | **chosen** |
| Muted text | `#68717d` | **chosen** |
| Lines and tracks | `#e4e2da` | **chosen** |
| Accent | `#1f6fd1` (text on it `#ffffff`) | **chosen** |
| Highlight | `#f5c451` (text on it `#17202b`) | **chosen** |
| Chart series 1-6 | `#1f6fd1`, `#f0a830`, `#3aa57a`, `#7b8a9e`, `#9fc3ee`, `#d8dde4` | **chosen** |

Near-white paper and ink text. One blue carries the story's main series; amber marks the one thing to look at. Every other series stays grey.

## Type

- Display: **Sora** 700, case `none`, tracking -0.025 em. **chosen**
- Body: **Inter** 450. **chosen**
- Fonts are bundled OFL files in `fonts/` (see `NOTICE`).

Sizes in px per ratio (**chosen**):

| Ratio | Display | Title | Body | Caption | Figure | Margin |
| --- | --- | --- | --- | --- | --- | --- |
| 16:9 | 108 | 58 | 34 | 40 | 270 | 132 |
| 9:16 | 93 | 50 | 29 | 34 | 232 | 82 |
| 1:1 | 82 | 44 | 26 | 30 | 205 | 79 |
| 4:5 | 86 | 46 | 27 | 32 | 216 | 82 |

A geometric display face for figures and titles, a neutral body face for labels and sources. Figures are big and tabular.

## Layout

- Grid: 12 columns; margin as above. **chosen**
- Text may take at most 64% of the frame width. **chosen**
- Safe area: keep copy inside the margin; captions own the bottom band. **chosen**

One number or one chart per scene. Charts fill the frame inside a wide margin; the title sits top-left like a headline.

## Motion

- Typical shot: 5 s (range 3.5-8 s). **chosen**
- Enter: `rise`; exit: `fade`; stagger 0.1 s; energy 0.4. **chosen**
- Transitions: `fade`. **chosen**
- Eases (GSAP): in `power2.in`, out `power2.out`. **chosen**
- Hold before a cut: 1.2 s. **chosen**

Slow and plain: rise and fade on power2.out, lines draw over about 2 s, bars grow once. Holds are long so a number can be read twice.

## Graphics kit

- Corner radius 10 px, card border 1 px, shadow `none`. **chosen**
- Texture: `grid`. **chosen**

Thin grid lines, no chart boxes, round line caps, a dark value tag at the end of a line. Sources in small muted type under figures. Bar races for change over time.

## Captions

- On, position `top`, look `plain`. **chosen**

On, plain, at the top so they never cover axes.

## Sound

- Music tempo 70-95 bpm; sound effects on hits: no; narration 145 wpm. **chosen**

Sparse piano or ambient pads, no hit effects. Narration is measured.

## Never

- No 3D charts, no pie charts with more than five parts.
- No more than one highlighted series.
- No numbers without a label or a source.
- No pink.
