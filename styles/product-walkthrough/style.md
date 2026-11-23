# Product Walkthrough

Software promo: glass app cards on a white-and-blue glow, two-tone headlines that sharpen in from a blur, a typed search bar, a cursor that clicks and dives in, and a logo that sparks on.

Values marked **measured** were measured from reference clips studied for this style (patterns
only: no frames, screenshots, product names or logos from them ship). Values marked **chosen**
were picked to fit. The numbers live in `tokens.json`; this file explains them. How to tell a
story in this style is in `playbook.md`.

## Palette roles

| Role | Hex | Mark |
| --- | --- | --- |
| Background (white ground) | `#f9fafc` | **measured** |
| Surface (glass cards, UI) | `#ffffff` | **chosen** |
| Text (ink navy) | `#17233d` | **measured** |
| Muted text | `#5f6b85` | **chosen** |
| Lines and pale blue tint | `#e2ebf9` | **measured** |
| Accent (action blue) | `#2157f4` (text on it `#ffffff`) | **measured** |
| Highlight (glow blue) | `#c9daf4` (text on it `#1a3fb8`) | **measured** |
| Series 1-6 | `#2157f4`, `#25d68d`, `#5b8bfa`, `#f2a93b`, `#8b7cf6`, `#a1bbeb` | blues and mint **measured**, amber and violet **chosen** |

One hue family plus white. The accent colours the payoff words, buttons, the cursor and the
glow; nothing else is saturated. The **night** ground for the logo reveal is the accent mixed
deep into black (about `#051028`, **measured**); the blocks make it from the accent, so it
follows the user's brand colour. To match a product, change only `accent` and `highlight`.

## Type

- Display: **Inter** 600, case `none`, tracking -0.04 em. **chosen** (matches the clean
  semibold grotesk seen)
- Body: **Inter** 450. **chosen**
- Fonts are bundled OFL files in `fonts/` (see `NOTICE`).

Sizes in px per ratio (**chosen**):

| Ratio | Display | Title | Body | Caption | Figure | Margin |
| --- | --- | --- | --- | --- | --- | --- |
| 16:9 | 116 | 64 | 34 | 40 | 240 | 120 |
| 9:16 | 100 | 56 | 30 | 36 | 206 | 120 |
| 1:1 | 88 | 50 | 27 | 32 | 182 | 72 |
| 4:5 | 92 | 52 | 28 | 33 | 190 | 74 |

Headlines are **two-tone**: the lead words in ink, the payoff words in the accent, on two
lines ("Where is the / **latest deck?**"). Sentence case, never all caps. Big lone numbers
("46 replies", "8:01 am") use the figure size. Small objects can sit inside a sentence: face
chips after the first word, an icon tile above the line.

## Layout

- Grid: 12 columns; margin as above. **chosen**
- Text may take at most 62% of the frame width. **chosen**
- Safe area: keep copy inside the margin; captions own the bottom band. **chosen**
- 9:16: words stay in the band the phone apps leave clear, 288 to 1248 px down; the blocks move their frame there on their own. **chosen**

Centred and airy: one headline or one UI object per beat, in the middle of the frame, with
the glow behind it. UI cards and devices take 60-65% of the width; floating chips sit in the
corners around them. Never a slide with a title on the left and bullets on the right.

## Motion

- Typical beat: 2 s (range 1-4 s). **measured** (beats every 1.0-2.0 s, mean 1.4 s and 2.0 s;
  feature lists change every 2.0 s)
- Inside a beat, something moves every 0.3-0.5 s. **measured**
- Enter: `blur`; exit: `fade`; stagger 0.07 s; energy 0.7. **chosen** (the blur-in seen on
  every word and card)
- Transitions: `zoom` (a blur push or a dive into the next beat), with morphs and the lens
  bubble. **measured** (almost no hard cuts in the clips)
- Eases (GSAP): in `power2.in`, out `expo.out`. **chosen** (fast settle, no overshoot except
  on small badges and icons)
- Hold before a cut: 0.4 s. **chosen**

Things arrive out of focus (blur about 16 px, a little low, faint) and sharpen in 0.3-0.5 s,
word by word. Text in bars and URLs types at about 18 letters a second with a blinking caret.
The cursor glides on `power2.inOut`, clicks with a squash and a ring, and the camera dives in
after it. Every beat has a slow push-in (4-6% over the beat) and the glow breathes behind.

## Graphics kit

- Corner radius 24 px, card border 1 px, a soft blue shadow
  `0 30px 80px rgba(33, 87, 244, 0.16), 0 2px 10px rgba(23, 35, 61, 0.06)`. **chosen**
- Texture: `glow`. **measured** (a blue bloom rising from the bottom edge with soft vertical
  light rays, and pale blooms in the top corners)

Frosted glass cards and pills (white at 80-90%, a white edge, the blue shadow); app icon
tiles with a light-to-accent gradient; drawn UI: a window or laptop with a sidebar, labelled
rows and one primary button; face chips are initials on coloured circles; a hand-sized arrow
cursor in the accent. UI is drawn from the user's words, never a screenshot.

## Captions

- Off, position `bottom`, look `plain`. **measured** (none of the clips use captions; the
  on-screen headline carries the words)

When on: plain text, bottom band, and off in any beat whose headline says the same words.

## Sound

- Music tempo 105-125 bpm; sound effects on hits: yes; narration 165 wpm. **chosen**

A bright, light electronic bed. Soft clicks on cursor taps, a key tick under typing, a
whoosh on each blur push or dive, a shimmer on the logo spark, a pop on badges and chips.

## Never

- No real product names, logos, screenshots or customer names unless the user supplied them.
- No more than one saturated hue (the accent) besides tiny badges and face chips.
- No slide layouts: no bullet lists, no title-left/text-right, no more than 6 headline words.
- No hard cut where a morph, blur push or dive can carry the change.
- No fully still frame: something sharpens, types, floats or pushes at least every second.
- No dark mode inside the UI: windows and cards stay light even on the night ground.
