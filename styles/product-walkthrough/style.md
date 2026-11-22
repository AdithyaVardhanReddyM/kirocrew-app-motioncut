# Product Walkthrough

Software explainer: a clean app mockup, a guided cursor that clicks through it, feature cards, and a soft blue and mint glow behind everything.

Every value here is **chosen**: this is a built-in style made from scratch, so nothing was measured.
The numbers live in `tokens.json`; this file explains them.

## Palette roles

| Role | Hex | Mark |
| --- | --- | --- |
| Background | `#f5f7fc` | **chosen** |
| Surface (cards) | `#ffffff` | **chosen** |
| Text | `#121633` | **chosen** |
| Muted text | `#596080` | **chosen** |
| Lines and tracks | `#e1e5f2` | **chosen** |
| Accent | `#4361ee` (text on it `#ffffff`) | **chosen** |
| Highlight | `#c9f2e3` (text on it `#0f5a43`) | **chosen** |
| Chart series 1-6 | `#4361ee`, `#2bb58a`, `#f2a93b`, `#8b7cf6`, `#5cc8e8`, `#a3acc9` | **chosen** |

Cool off-white ground, ink-navy text, one confident blue for actions and mint as the success highlight. The glow uses the accent and highlight at low opacity.

## Type

- Display: **Inter** 750, case `none`, tracking -0.03 em. **chosen**
- Body: **Inter** 450. **chosen**
- Fonts are bundled OFL files in `fonts/` (see `NOTICE`).

Sizes in px per ratio (**chosen**):

| Ratio | Display | Title | Body | Caption | Figure | Margin |
| --- | --- | --- | --- | --- | --- | --- |
| 16:9 | 112 | 60 | 34 | 40 | 230 | 120 |
| 9:16 | 96 | 52 | 29 | 34 | 198 | 74 |
| 1:1 | 85 | 46 | 26 | 30 | 175 | 72 |
| 4:5 | 90 | 48 | 27 | 32 | 184 | 74 |

A neutral grotesque, tight tracking on headlines, regular body. Numbers are tabular so counters do not wobble.

## Layout

- Grid: 12 columns; margin as above. **chosen**
- Text may take at most 62% of the frame width. **chosen**
- Safe area: keep copy inside the margin; captions own the bottom band. **chosen**

Mockups sit right of centre and take up to 60% of the frame; copy sits left inside 62% width. Cards align to a 12-column grid.

## Motion

- Typical shot: 4 s (range 2.5-6 s). **chosen**
- Enter: `rise`; exit: `fade`; stagger 0.08 s; energy 0.6. **chosen**
- Transitions: `slide`. **chosen**
- Eases (GSAP): in `power2.in`, out `power3.out`. **chosen**
- Hold before a cut: 0.6 s. **chosen**

Things rise 60 px and settle with power3.out. The cursor moves on power2.inOut and clicks with a ring. Scenes slide or fade, never spin.

## Graphics kit

- Corner radius 20 px, card border 1 px, shadow `0 24px 60px rgba(30,40,100,0.12), 0 2px 8px rgba(30,40,100,0.06)`. **chosen**
- Texture: `glow`. **chosen**

White cards with a 1 px line and a soft blue shadow, 20 px corners. Icons are line icons on mint tiles. Charts use blue first, mint second.

## Captions

- Off, position `bottom`, look `plain`. **chosen**

Off by default (product videos are often watched with UI text instead). When on: plain text with a soft halo, bottom.

## Sound

- Music tempo 100-120 bpm; sound effects on hits: yes; narration 160 wpm. **chosen**

Light electronic beds, soft clicks on cursor taps and card hits.

## Never

- No real product names, logos or screenshots.
- No dark mode mixed into the light frame.
- No more than three features in one shot.
- No pink.
