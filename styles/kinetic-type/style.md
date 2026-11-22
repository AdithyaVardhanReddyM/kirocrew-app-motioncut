# Kinetic Type

The words are the video: huge condensed type, cuts on the beat, words that slam, slide and swap colour on every hit.

Every value here is **chosen**: this is a built-in style made from scratch, so nothing was measured.
The numbers live in `tokens.json`; this file explains them.

## Palette roles

| Role | Hex | Mark |
| --- | --- | --- |
| Background | `#111111` | **chosen** |
| Surface (cards) | `#1d1d1d` | **chosen** |
| Text | `#f6f5ef` | **chosen** |
| Muted text | `#a8a79f` | **chosen** |
| Lines and tracks | `#333333` | **chosen** |
| Accent | `#c8ff3e` (text on it `#111111`) | **chosen** |
| Highlight | `#7fd8ff` (text on it `#111111`) | **chosen** |
| Chart series 1-6 | `#c8ff3e`, `#7fd8ff`, `#ffe066`, `#b9a6ff`, `#f6f5ef`, `#6d6d6d` | **chosen** |

Black ground, off-white type, acid lime as the hit colour and ice blue as the counter-hit. A cut can flip the ground to lime with black type.

## Type

- Display: **Bricolage Grotesque** 800, case `uppercase`, tracking -0.035 em. **chosen**
- Body: **Bricolage Grotesque** 500. **chosen**
- Fonts are bundled OFL files in `fonts/` (see `NOTICE`).

Sizes in px per ratio (**chosen**):

| Ratio | Display | Title | Body | Caption | Figure | Margin |
| --- | --- | --- | --- | --- | --- | --- |
| 16:9 | 150 | 76 | 38 | 52 | 330 | 110 |
| 9:16 | 129 | 65 | 33 | 45 | 284 | 68 |
| 1:1 | 114 | 58 | 29 | 40 | 251 | 66 |
| 4:5 | 120 | 61 | 30 | 42 | 264 | 68 |

One variable grotesque at 800, uppercase, tight. Display sizes are huge on purpose: a word may fill most of the width.

## Layout

- Grid: 6 columns; margin as above. **chosen**
- Text may take at most 90% of the frame width. **chosen**
- Safe area: keep copy inside the margin; captions own the bottom band. **chosen**

Centre-weighted, 6 columns. Text may take 90% of the width. One to three words per shot.

## Motion

- Typical shot: 1 s (range 0.5-2.5 s). **chosen**
- Enter: `scale`; exit: `none`; stagger 0.05 s; energy 0.95. **chosen**
- Transitions: `cut`. **chosen**
- Eases (GSAP): in `power4.in`, out `expo.out`. **chosen**
- Hold before a cut: 0.2 s. **chosen**

Words scale down from 135% on expo.out, hard cuts on the beat, no exits (the cut is the exit). Shots last about a second.

## Graphics kit

- Corner radius 0 px, card border 0 px, shadow `none`. **chosen**
- Texture: `none`. **chosen**

No cards, no shadows, square corners. Numbers are treated as type. Charts only as giant single figures.

## Captions

- On, position `center`, look `pop`. **chosen**

On, centre, set in the display face; they become part of the type.

## Sound

- Music tempo 118-128 bpm; sound effects on hits: yes; narration 175 wpm. **chosen**

Driving 118-128 bpm tracks, a hit or whoosh on every cut. Narration fast.

## Never

- No serif or script faces.
- No soft shadows or rounded cards.
- No shot longer than 2.5 s.
- No more than two colours on screen at once besides black and white.
- No pink.
