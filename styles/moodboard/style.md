# Moodboard

A white canvas you pin pictures and words to: small centred lines that build word by word, picture tiles that scatter, ring and swarm around them, huge faint serif words and one lime accent.

Values marked **measured** come from the reference clips (studied for patterns only; nothing
from them ships). Values marked **chosen** were set to fit. The numbers live in `tokens.json`;
this file explains them.

## Palette roles

| Role | Hex | Mark |
| --- | --- | --- |
| Background | `#fcfcfb` | **measured** |
| Surface (tiles, cards) | `#ffffff` | **chosen** |
| Text | `#121212` | **measured** |
| Muted text | `#8a8a8a` | **measured**, darkened to pass 3:1 |
| Lines and tracks | `#e4e4e2` | **chosen** |
| Accent | `#c2f25e` (text on it `#121212`) | **measured** |
| Highlight (text selection) | `#b9d6fb` (text on it `#121212`) | **measured** |
| Chart series 1-6 | `#5ac078`, `#c2f25e`, `#3d7bf0`, `#ea4c46`, `#f0a63a`, `#7a5cc7` | 1, 2, 4 **measured**; 3, 5, 6 **chosen** |

The canvas is white or a hair off it, and the type is ink and grey. Colour comes from the
pictures. Lime is the one accent: a label pill, the end mark. Selection blue sweeps behind a
word, the way text is selected on screen. In diagrams series 1 (green) is the node and link
colour, series 3 (blue) the travelling dots, series 4 (red) the warning tag.

## Type

- Display: **Instrument Serif** 400, case `none`, tracking -0.01 em. **chosen** (the clips use a book serif and a neutral grotesk)
- Body: **Inter** 500. **chosen**
- Fonts are bundled OFL files in `fonts/` (see `NOTICE`).

Sizes in px per ratio (**chosen**; the centred line is the title size, about the 52 px **measured**):

| Ratio | Display | Title | Body | Caption | Figure | Margin |
| --- | --- | --- | --- | --- | --- | --- |
| 16:9 | 150 | 60 | 34 | 40 | 240 | 112 |
| 9:16 | 120 | 54 | 32 | 40 | 200 | 120 |
| 1:1 | 110 | 50 | 29 | 36 | 184 | 72 |
| 4:5 | 114 | 52 | 30 | 37 | 192 | 72 |

Lines are small and centred, set in the serif, sentence case. Words waiting to be spoken show
grey (the ink at 40%) and turn ink as they land; a quiet word stays grey. Big type is for one
typed line or a ghost word: the serif at about twice display size and 9% ink, cropped by the
top edge and mirrored at the bottom. Labels, tags and diagram titles use Inter.

## Layout

- Grid: 12 columns; margin as above. **chosen**
- Text may take at most 60% of the frame width; the centred line usually takes under 45%. **measured**
- Safe area: copy stays in the middle; pictures may run off the frame edges. **measured**
- 9:16: words stay in the band the phone apps leave clear, 288 to 1248 px down; the blocks move their frame there on their own. **chosen**

The middle of the frame belongs to the words. Pictures sit around them, never under them, at
mixed sizes and three depths. Plenty of empty white: if the frame feels full, remove a tile.

## Motion

- Typical shot: 3.5 s (range 2-6 s). **measured**
- Enter: `blur`; exit: `fade`; stagger 0.08 s; energy 0.55. **measured**
- Transitions: `cut` (white to white reads as one continuous canvas). **measured**
- Eases (GSAP): in `power2.in`, out `expo.out`. **chosen**
- Hold before a cut: 0.8 s. **chosen**

Words fade up out of a light blur, one per spoken word, about every 0.4 s at 150 wpm. Tiles land
a few at a time with a short scale-up, drift outward slowly at different speeds, then fly off
the edges to clear the canvas. No bounce on type; nothing spins.

## Graphics kit

- Corner radius 8 px, card border 0 px, shadow `0 22px 48px rgba(18, 18, 18, 0.10), 0 2px 6px rgba(18, 18, 18, 0.06)`. **chosen**
- Texture: `none`. **measured**

Picture tiles with small corners and a soft lift. Circle crops for people. Picture chips
inside a sentence, in brackets. Diagrams: green discs, dashed links with moving blue dots,
square-cornered tags, a pale green frame that draws on. Without user pictures every tile is an
abstract art card made from the series colours (a sun, hills, an object on white, two tones).

## Captions

- Off, position `bottom`, look `plain`. **measured**

The centred line is the caption: it follows the narration word for word. Turn captions on only
for scenes with no line of their own (a card fan, a swarm).

## Sound

- Music tempo 100-120 bpm; sound effects on hits: no; narration 150 wpm. **measured**

Light modern beds, soft electronic or piano. A quiet tick on typed letters at most. The voice
is calm and close.

## Never

- No dark grounds except one night scene; no texture or grain.
- No text over a picture tile; no words in the corners.
- No more than one accent colour on screen besides the pictures.
- No bounce or spin on type.
- No logos or photos of real people the user did not supply.
