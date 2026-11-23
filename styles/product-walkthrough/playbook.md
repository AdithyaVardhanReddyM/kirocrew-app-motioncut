# Product Walkthrough playbook

How to make a video in this style. `style.md` holds the values; this file holds the craft.
Read both before writing a storyboard.

## When to use it

- Software, apps and AI tools: launch videos, feature announcements, "how it works", landing
  page heroes, onboarding teasers, changelog highlights.
- Anything where the hero is a product UI the viewer should want to use.
- 16:9 for sites and YouTube, 9:16 for shorts and stories, 1:1 and 4:5 for feeds.

Not for: stories with a twist (use Paper Trail), chart-heavy reports (use Data Story), picture-led
launches and manifestos with no app UI (use Moodboard).

## What you need from the user

Ask in the interview, once:

1. **The product**: its name, what it does in one line, and who it is for.
2. **The pain**: the moment before the product ("Where is the latest deck?").
3. **Two or three features**, each as an action a user takes ("search all your apps at
   once", "share with one click"). These become the UI beats.
4. **Proof** (optional): a real customer count, a rating, a time saved. Never invent numbers;
   without real ones, skip the proof beat.
5. **The ending**: the call to action and the link.
6. **Brand colour** (optional): if they give one, set `accent` to it and `highlight` to a pale
   tint of it. Everything else follows.

The UI is always drawn from their words: screen titles, row labels and button text come from
the features. Never fake a screenshot, a real company's logo or a real customer name. If
they give a logo image, it can replace the letter mark in the end card.

## Story shape

| Beat | Share of the video | What it does |
| --- | --- | --- |
| Hook | first 2 s | The pain as a question, a time or a number, sharpening in at frame 0. |
| Mess | ~15% | The pain made visible: chips piling up, a tool orbit, replies stacking. |
| Reveal | 2-3 s | "There is a better way": the logo sparks on, or the question is typed into the product. |
| Features | ~45% | One feature per beat: a two-tone headline, then the UI doing it with a cursor. |
| Proof | 2-3 s | A count, a rating, a strip of customer wordmarks. Only with real numbers. |
| End card | last 4-5 s | Logo, tagline, one or two buttons, the link. Held at least 2 s once complete. |

Lengths: 15 s is 6-8 beats, 30 s is 12-16 beats, 60 s is 24-30 beats. Beats are short
(1.5-3 s) and flow into each other; the pace comes from things sharpening, typing and
clicking inside each beat, not from cuts.

## Signature moves

Use 5-7 in a video, each where it fits the story. Each says how to build it.

1. **Blur headline**: the lead words in ink, the payoff words in the accent, each sharpening in
   from a blur on its own beat; optional face chips inside the sentence, an icon tile above,
   glass tags floating around, a badge that pops at the end ("46 replies" + "46 new"). With
   `out: blur` it ends in a blur push into the next beat. Block: `blur-headline`.
2. **Typed prompt**: a glass search or prompt bar; the question types in with a caret, a ghost
   completion shows in the accent and is accepted, the cursor clicks the button, and the bar
   grows into a card of answers. The best "how it works" beat. Block: `prompt-bar`.
3. **Cursor dive**: a window or laptop tilts in and settles, the cursor picks a row, clicks the
   button, the camera dives in to the click and a toast confirms it. One per feature. Block:
   `cursor-zoom`.
4. **Floating chips**: the mess (or the result) around a hero: a phone with chat bubbles, a
   date tile, a note, a toggle that flips on, a count badge, a person with a message, drifting
   at three depths. `layout: orbit` circles app icon tiles around a person for "too many
   tools". Block: `float-cards`.
5. **Logo spark**: on the night ground a spark sweeps a glowing ring, the ring becomes the app
   icon, a white flash turns the ground light, the name types beside the icon. Use it twice:
   as the reveal (no tagline or buttons) and as the end card (tagline, buttons, link). Block:
   `logo-spark`.
6. **Lens bubble**: a glass bubble wobbles up, fills with the accent and swells over the frame;
   the line repeats faintly behind and the headline lands with an icon tile. The one big
   colour change of the video, at the reveal or the strongest feature. Block: `bubble-wipe`.
7. **Proof count**: "Trusted by" then the count ticking up to the real number, a rating that
   counts up, a strip of wordmarks (made-up or the user's customers). Block: `proof-count`.
8. **Feature grid**: up to six features with line icons, for a quick "and also" beat near the
   end. Block: `icon-grid` (it sharpens in too).

## Camera

- Every beat pushes in slowly (4-6% over the beat, `sine.inOut`); the glow drifts and
  breathes behind. Never a fully still frame.
- Devices sit slightly turned (rotateX 8°, rotateY -7°) and turn flat when the camera dives.
- Chips in front drift faster than the hero behind them (parallax).
- The dive: when the cursor clicks, push to about 1.75x toward the click in 0.6 s
  (`power3.inOut`) with a short motion blur, then keep drifting.

## Transitions

| Moment | Transition |
| --- | --- |
| Default, between beats | Blur push: the old beat races forward out of focus, the new one sharpens in |
| Into a feature's detail | Cursor dive into the click |
| Reveal or the biggest feature | Lens bubble into the accent ground |
| Into the logo | Cut to the night ground, spark, flash back to light |
| Same object, new state | Morph: the bar grows into a card, the ring becomes the icon |
| Never | Hard cuts between light beats, spins, glitch effects, cross-dissolves of busy UI |

## Words

- Narration is upbeat and plain: short sentences, about 165 words per minute, "you" and "your
  team", the product name said at the reveal and at the end.
- On screen, at most 6 headline words at once. Give each headline 0.5 s plus 0.3 s a word on
  screen (2 s covers 5 words).
- Headlines: lead words in ink, payoff in the accent. The payoff is the benefit, not the
  feature name ("get the right file", not "Semantic search").
- UI labels: short, real-sounding, in the user's domain (row names, people's first names,
  times like "2 hours ago"). People are first names and initials only.
- Captions: off by default; the headlines carry the words.

## Pace per scene

| Scene type | Length | Layers |
| --- | --- | --- |
| Hook | 2-2.5 s | headline half-sharp at frame 0, payoff by 0.4 s, tags by 0.8 s, blur push out |
| Mess | 2-3 s | hero (0 s), chips every 0.12 s, a toggle or badge at 1.3 s |
| Typed prompt | 3.5-4.5 s | bar (0 s), typing (0.35 s), ghost (+0.1 s), click (+0.85 s), answers (+0.5 s), held 1.7 s |
| Reveal | 2.5-3 s | spark and ring (0-0.9 s), icon (1.0 s), flash (1.4 s), name typed by 2 s |
| Feature dive | 3.5-4 s | device (0 s), rows (0.3 s), row click (1.05 s), button click (1.65 s), dive, toast held 1.3 s |
| Lens bubble | 2.5-3 s | bubble (0 s), swell (0.6 s), headline (0.95 s), held 1.2 s |
| Proof | 3 s | headline (0 s), count (0.2-1.6 s), rating (0.55 s), strip sliding |
| End card | 4.5-5 s | as the reveal, then tagline, buttons, link; held 2 s complete |

Sound: a key tick under typing, a soft click on each cursor tap, a whoosh on blur pushes and
dives, a shimmer on the spark, a pop on badges. Music 105-125 bpm, light and bright.

## Example storyboard (26 s, 16:9)

Product: a made-up search tool, "Kitebase", one search across a team's apps. This is the
starter.

| # | Time | Scene | On screen | Narration | Moves |
| --- | --- | --- | --- | --- | --- |
| 1 | 0-2.2 | Hook | "Where is the / **latest deck?**", tags final_v3.pdf, ask Sam?, #design, old link | "Where is the latest deck?" | blur headline, blur push |
| 2 | 2.2-4.6 | Mess | A person in the middle, eight app icons orbiting, "six apps, one file" | "It's in one of six apps. Somewhere." | floating chips (orbit) |
| 3 | 4.6-9 | Ask | "Q3 pricing deck" typed, ghost "from Maya" accepted, Search clicked, three answers | "Just ask Kitebase." | typed prompt |
| 4 | 9-11.6 | Reveal | Spark, ring, K icon, flash, "Kitebase" typed | "Kitebase searches every app your team uses." | logo spark |
| 5 | 11.6-15.4 | Feature | Laptop: "Pricing deck v4", Sam's row picked, Share clicked, dive, "Shared with 4 people" | "Open it, share it, done." | cursor dive |
| 6 | 15.4-18.2 | Feature | Bubble to blue: chat icon, "Ask in plain words, / **get the right file**" | "Ask the way you'd ask a teammate." | lens bubble |
| 7 | 18.2-21.2 | Proof | "Trusted by / **1,200+ teams**", 4.8 rating, wordmarks | "Over twelve hundred teams already do." | proof count |
| 8 | 21.2-26 | End card | K icon, "Kitebase", "Every file, one **search**", Start free, Book a demo, link | "Kitebase. Try it free." | logo spark |

## Mistakes to avoid

- Slides: a title on the left and bullets on the right, or a paragraph on screen.
- Fake proof: invented customer counts, ratings or real company logos.
- Screenshot look-alikes: copying a real product's UI. Draw a simple, clean UI from the
  user's own words.
- Too many colours: series colours are for face chips and icons only.
- Long static UI: if nothing types, clicks or sharpens for 1 s, add a cursor move or a chip.
- Every beat the same move: alternate headlines, UI beats and chips.

## Before you render

- The hook's headline is half-sharp at 0 s and fully sharp by 0.5 s.
- Every beat has a push-in and at least one thing landing after it starts.
- The UI text comes from the user's words; no real logos, names or numbers they did not give.
- Each headline is on screen at least 0.5 s plus 0.3 s a word.
- The end card is complete and held at least 2 s.
