# Desk Notes

Calm creator look: warm paper neutrals, clean rounded type, soft note cards that pop in, lists that build one line at a time.

Every value here is **chosen**: this is a built-in style made from scratch, so nothing was measured.
The numbers live in `tokens.json`; this file explains them.

## Palette roles

| Role | Hex | Mark |
| --- | --- | --- |
| Background | `#f3ede2` | **chosen** |
| Surface (cards) | `#fffdf8` | **chosen** |
| Text | `#2b2824` | **chosen** |
| Muted text | `#6f675d` | **chosen** |
| Lines and tracks | `#e2d8c8` | **chosen** |
| Accent | `#3f7a64` (text on it `#fffdf8`) | **chosen** |
| Highlight | `#f3d77e` (text on it `#2b2824`) | **chosen** |
| Chart series 1-6 | `#3f7a64`, `#e0a645`, `#7fa7c9`, `#c98a6b`, `#9bb58a`, `#8d86b8` | **chosen** |

Warm paper ground with one sage accent. Butter yellow is the highlighter: one word or one bar, never a whole card.

## Type

- Display: **Urbanist** 800, case `none`, tracking -0.02 em. **chosen**
- Body: **Urbanist** 500. **chosen**
- Fonts are bundled OFL files in `fonts/` (see `NOTICE`).

Sizes in px per ratio (**chosen**):

| Ratio | Display | Title | Body | Caption | Figure | Margin |
| --- | --- | --- | --- | --- | --- | --- |
| 16:9 | 124 | 64 | 36 | 44 | 250 | 128 |
| 9:16 | 107 | 55 | 31 | 38 | 215 | 79 |
| 1:1 | 94 | 49 | 27 | 33 | 190 | 77 |
| 4:5 | 99 | 51 | 29 | 35 | 200 | 79 |

One rounded geometric family for everything. Headlines are heavy and sentence case; body is medium and never under 32 px at 16:9.

## Layout

- Grid: 12 columns; margin as above. **chosen**
- Text may take at most 70% of the frame width. **chosen**
- Safe area: keep copy inside the margin; captions own the bottom band. **chosen**

Content sits left on a 12-column grid with generous margins. One idea per card; cards float with soft shadows instead of borders.

## Motion

- Typical shot: 4.5 s (range 3-7 s). **chosen**
- Enter: `pop`; exit: `drop`; stagger 0.12 s; energy 0.45. **chosen**
- Transitions: `fade`. **chosen**
- Eases (GSAP): in `power2.in`, out `back.out(1.6)`. **chosen**
- Hold before a cut: 0.8 s. **chosen**

Cards pop in with a small overshoot, lines build with a 0.12 s stagger, and scenes leave by dropping and fading. Nothing spins or flashes.

## Graphics kit

- Corner radius 28 px, card border 0 px, shadow `0 18px 40px rgba(70,55,35,0.12), 0 2px 6px rgba(70,55,35,0.08)`. **chosen**
- Texture: `paper`. **chosen**

Note cards with 28 px corners. Charts are thick and rounded, sage first. Quotes sit on a card with a big sage mark. Icons are line icons on butter tiles.

## Captions

- On, position `bottom`, look `box`. **chosen**

A dark rounded box low in the frame, four words at a time, the spoken word in sage.

## Sound

- Music tempo 80-100 bpm; sound effects on hits: no; narration 150 wpm. **chosen**

Lo-fi or soft acoustic beds, no hit effects. Narration is relaxed.

## Never

- No neon, no pure black, no hard drop shadows.
- No more than one highlighted word per line.
- No fast cuts under 2.5 s.
- No pink.
