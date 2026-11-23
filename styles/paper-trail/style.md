# Paper Trail

An editorial collage on light paper: black-and-white cut-outs on coral and lime discs, a serif title with a red italic line, words that build one at a time.

Values marked **measured** were measured from reference clips studied for this style (patterns
only: no frames, photos or footage from them ship). Values marked **chosen** were picked to
fit. The numbers live in `tokens.json`; this file explains them. How to tell a story in this
style is in `playbook.md`.

## Palette roles

| Role | Hex | Mark |
| --- | --- | --- |
| Background (light paper) | `#e5e1db` | **measured** |
| Surface (lighter paper, prints, cards) | `#f3f0ea` | **chosen** |
| Text (ink) | `#141212` | **measured** |
| Muted text | `#6b6560` | **chosen** |
| Lines (pencil arrows, rules) | `#141212` | **measured** |
| Accent (red) | `#c22b26` (text on it `#f6f2ec`) | **chosen**: the measured `#d1342e`, a little darker so red words pass 3:1 on creased paper |
| Highlight (yellow splash, marker) | `#f0ca1a` (text on it `#141212`) | **measured** |
| Series 1-6 | coral `#e79d8c`, lime `#a7d289`, red `#c22b26`, yellow `#f0ca1a`, ink `#141212`, grey `#9c958d` | coral, lime, red, yellow **measured**, rest **chosen** |

The paper is light and warm grey, never olive, mustard or dark. Colour comes only from flat
discs and splashes behind the cut-outs (coral and lime, or yellow), and from red words, red
scribbles and one red prop. Photos are black and white with grain; at most one coloured object.

## Type

- Display: **Playfair Display** 800, case `none`, tracking -0.015 em: the serif title. **chosen** (closest open serif to the one seen)
- Hand (`--mc-font-hand`): **Playfair Display Italic** 700, always in red: the title's second line and accent words. **chosen**
- Body: **Inter** 600; statements use Inter 800. **chosen**
- Mono (`--mc-font-mono`): **Courier Prime** 700: kickers and captions. **chosen**
- Playfair Display ships as the unmodified upstream TTFs (it has a Reserved Font Name); the others
  are OFL files in `fonts/` (see `NOTICE`).

Sizes in px per ratio (**chosen**):

| Ratio | Display | Title | Body | Caption | Figure | Margin |
| --- | --- | --- | --- | --- | --- | --- |
| 16:9 | 128 | 64 | 34 | 40 | 260 | 96 |
| 9:16 | 112 | 56 | 30 | 40 | 224 | 120 |
| 1:1 | 100 | 50 | 27 | 34 | 200 | 64 |
| 4:5 | 104 | 52 | 28 | 36 | 208 | 64 |

Four voices, each with one job: a tiny red mono kicker between two short rules (`— 1873 · THE
FIRST TYPEWRITER —`); a serif title in ink with a red italic second line ("No AI / *video model*");
a bold sans statement with one or two red words ("Built for **1874.**"); a small mono caption at
the bottom. Words build one at a time, pale grey to ink.

## Layout

- Grid: 12 columns; margin as above. **chosen**
- Text may take at most 64% of the frame width. **chosen**
- Safe area: keep copy inside the margin; captions own the bottom band. **chosen**
- 9:16: words stay in the band the phone apps leave clear, 288 to 1248 px down; the blocks move their frame there on their own. **chosen**

A poster, top to bottom: kicker, title, the collage (a disc about 60% of the width with the
cut-out over it and 2-4 small props around it), the statement, the caption. At 16:9 the collage
sits right and the words left, or the world runs across the middle as a strip (the road).

## Motion

- Typical scene: 3.5 s (range 2.5-6 s). **measured** (scenes build in place for 2.5-9 s)
- Enter: `pop`; exit: `none`; stagger 0.1 s; energy 0.6. **chosen**
- Transitions: `slide` (the next collage pushes in), or a hard swap between two scenes with the
  same layout; inside a scene, the camera pans or drifts. **measured**
- Eases (GSAP): in `power2.in`, out `power3.out`. **chosen** (soft landings, no hard bounce)
- Hold before a cut: 0.8 s. **chosen**

The build is fast: a dot grows into the disc, the second disc pops, the cut-out lands with a
short blur, props pop one by one, all inside about 1 s. Then words arrive one at a time on the
narration. Scribbles draw on. The camera drifts slowly the whole time.

## Graphics kit

- Corner radius 2 px, no border, a soft paper shadow `0 8px 18px`. **chosen**
- Texture: `paper`: crumpled paper creases, grain and a soft vignette on every frame. **measured**

Cut-outs: black and white, halftone grain, a white cut edge and a soft shadow. Discs: coral
with a smaller lime, or a yellow paint splash with rays. Props: a red stopwatch, a bell, a stack of
papers, a roll of paper, a warning sign, thin pencil arrows, sparkles, a square of grid paper.
Scribbles: red circles, arrows and underlines. Torn paper strips and edges.

## Captions

- On, position `bottom`, look `pop`. **measured** (word by word at the bottom)

Short and word by word. Off in poster scenes, whose statement already says the words.

## Sound

- Music tempo 90-115 bpm; sound effects on hits: yes; narration 165 wpm. **chosen**

A soft paper pop for each piece that lands, a pencil scratch on scribbles. Narration is quick and
conversational; words on screen land on its beat.

## Never

- No olive, mustard or dark paper; the ground is light paper.
- No colour photos: cut-outs are black and white (one coloured object at most).
- No more than two disc colours in one scene, and red is the only colour in words.
- No glossy gradients, glows, 3D type or hard bounces.
- No fully still frame: something drifts or lands at least every second.
- No photos of real people the user did not ask for, and no logos they did not supply.
- No slide layouts with bullet lists.
