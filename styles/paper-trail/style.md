# Paper Trail

A story cut from paper: flat paper fields, black-and-white cut-outs, yellow label tags, hand-drawn circles and a camera that never stops drifting.

Values marked **measured** were measured from reference clips studied for this style (patterns
only: no frames, photos or footage from them ship). Values marked **chosen** were picked to
fit. The numbers live in `tokens.json`; this file explains them. How to tell a story in this
style is in `playbook.md`.

## Palette roles

| Role | Hex | Mark |
| --- | --- | --- |
| Background (mustard paper) | `#d3ca8a` | **measured** |
| Surface (cream paper card) | `#efe7cf` | **chosen** |
| Text (ink) | `#1b1c18` | **measured** |
| Muted text | `#5d5639` | **chosen** |
| Lines (scribbles, leader lines) | `#1b1c18` | **measured** |
| Accent (panel red) | `#a41c00` (text on it `#f4ecd8`) | **measured** |
| Highlight (label yellow) | `#e8d345` (text on it `#7a1400`) | **measured** |
| Series 1-6 | `#a41c00`, `#73a47f`, `#e8d345`, `#1b1c18`, `#c9783a`, `#8a8063` | sage **measured**, rest **chosen** |

Other paper fields to cut between, one per scene: yellow-green `#d7d365` (**measured**),
cream `#e0d9b9` (**measured**), panel red `#a41c00`, ink `#1b1c18` for a dark beat.
Photos stay black and white or sepia. Red and yellow carry the meaning; nothing else is
saturated.

## Type

- Display: **Bricolage Grotesque** 800, case `none`, tracking -0.03 em. **chosen** (matches the
  bold grotesk seen)
- Body and labels: **Inter** 600. **chosen**
- Fonts are bundled OFL files in `fonts/` (see `NOTICE`).

Sizes in px per ratio (**chosen**):

| Ratio | Display | Title | Body | Caption | Figure | Margin |
| --- | --- | --- | --- | --- | --- | --- |
| 16:9 | 120 | 64 | 34 | 40 | 260 | 96 |
| 9:16 | 104 | 56 | 30 | 40 | 224 | 64 |
| 1:1 | 92 | 50 | 27 | 34 | 200 | 64 |
| 4:5 | 96 | 52 | 28 | 36 | 208 | 64 |

Headlines change colour per word (ink, accent red, an orange from the series) and step up in
size: a small lead-in word, then the big payoff word. Statements and quotes can be typed like
a typewriter; short annotations can look hand-written. Labels are Inter 700 on a yellow tag.

## Layout

- Grid: 12 columns; margin as above. **chosen**
- Text may take at most 62% of the frame width. **chosen**
- Safe area: keep copy inside the margin; captions own the bottom band. **chosen**

A collage, not a slide: a paper field, one or two cut-out objects, one headline and one or two
labels. Objects may bleed off the frame edge. Leave a clear side for the words.

## Motion

- Typical shot: 3 s (range 2-5 s). **measured** (shots of 2-4 s, means 3.0 s and 3.9 s)
- Inside a shot, a new layer every 0.5-1 s. **measured**
- Enter: `pop`; exit: `none`; stagger 0.12 s; energy 0.7. **chosen**
- Transitions: `cut` on a word or beat, usually with a new paper colour. **measured**
- Eases (GSAP): in `power2.in`, out `back.out(1.6)`. **chosen** (the overshoot seen on pops)
- Hold before a cut: 0.6 s. **chosen**

Things enter from off-frame and land with a small overshoot. Labels wipe in from the left,
then their text appears. Digits roll in one at a time. Every shot has a slow push-in or drift
(about 5-10% scale over the shot); layers at different depths drift at different speeds.

## Graphics kit

- Corner radius 2 px, no border, a hard offset paper shadow `4px 6px 0`. **chosen**
- Texture: `paper` (grain plus a soft vignette on every frame). **measured**

Flat paper fields; collage shapes (circle, half-circle, triangle, star) in sage, yellow and
red; cream torn-paper cards; yellow label tags with a thin leader line; hand-drawn circles,
underlines and arrows in ink or yellow; photos as black-and-white prints with a torn edge, a
circle crop or a cream cut-out border.

## Captions

- On, position `bottom`, look `box`. **measured** (word-by-word captions on a dark box)

Short, word by word, on a dark box at the bottom. Off when the scene's headline already says
the same words.

## Sound

- Music tempo 90-115 bpm; sound effects on hits: yes; narration 165 wpm. **chosen**

A paper rustle or soft pop on each layer that lands, a pencil scratch on scribbles, a
typewriter tick on typed text. Narration is quick and conversational.

## Never

- No real people, logos or brand marks unless the user supplied the image.
- No colour photos: photos are black and white or sepia.
- No more than two saturated colours in one scene (besides the photo).
- No glossy gradients, glows, blur shadows or 3D type.
- No fully still frame: something drifts or lands at least every second.
- No slide layouts with bullet lists.
