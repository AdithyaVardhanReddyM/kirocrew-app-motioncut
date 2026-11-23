# Paper Trail playbook

How to make a video in this style. `style.md` holds the values; this file holds the craft.
Read both before writing a storyboard.

## The look in one breath

Light crumpled paper. In the middle, one black-and-white cut-out (a machine, a person, a
building) sitting on a big coral disc with a small lime one, a few small props around it (a red
stopwatch, a bell, a stack of papers, pencil arrows). Above it, a tiny red mono kicker and a serif
title whose second line is red italic. Below it, a bold statement that builds word by word with one
red word, and a small mono caption. The camera drifts; scenes build in place, slide across, or
the camera pans along a torn paper road.

## When to use it

- History and "how X happened" stories, rivalries, discoveries, money stories, "the real reason".
- Explainers that need a feeling of evidence: archival photos, dates, places, objects.
- Built for 9:16 shorts first; 16:9 works (words left, collage right).

Not for: product demos (Product Walkthrough), chart-heavy reports (Data Story), moodboards and
lists of pictures (Moodboard).

## Cut-outs: the heart of the style

Every poster scene wants one black-and-white cut-out. Get real ones:

1. `web_search` for a public-domain or freely licensed image of the object or scene: prefer
   Wikimedia Commons (public domain or CC0/CC BY), the Library of Congress ("no known
   restrictions"), NASA and other government archives. Transparent PNG objects work best
   ("typewriter png transparent public domain"). Note the source for the credits.
2. `asset_fetch(project, url, name)` saves it into `assets/`.
3. Pass the path as `cutout-poster`'s `image`. The block turns it black and white with contrast,
   adds the white cut edge and a soft shadow. Set `cut`: `cutout` for a transparent PNG, `circle`
   for a portrait, `print` for a full photo.

Rules: never invent a photo of a real person; use a real archival photo only when the story is
about that person and the licence allows it; never put in a logo the user did not supply.

Without a usable image, `cutout-poster` draws its own hero: `hero: keys` (keycaps) or
`hero: tangle` (a typebar tangle), or set `hero: none` and let the disc, props and words carry
the scene.

## Story shape

| Beat | Share | What it does |
| --- | --- | --- |
| Hook | first scene | The claim, on screen at frame 0: "Built for **1874.**" |
| Setup | ~25% | Who, when, where. One fact per poster, each with its own cut-out. |
| Turn | ~10% | The surprise. Change the disc colour (coral to yellow splash) or wipe to red. |
| Build | ~45% | Cause and effect, one link per scene. A road pan for "it spread". |
| Payoff | last 3-5 s | The verdict or the open question: a typed line or a big statement, held 2 s. |

Lengths: 30 s is 7-9 scenes, 60 s is 13-17. A poster scene lasts 3-4 s; the pace comes from
words landing on the narration, not from cutting.

## Signature moves

Use 4-6 kinds in a video. Each says how to build it.

1. **The cut-out poster** (the default scene): `cutout-poster`. Kicker in mono caps ("1873 ·
   Sholes & Glidden", "Step 01", "The result"), an optional serif `title` with `title2` as the
   red italic line ("No AI / video model", "Pick a / look"), the cut-out (`image` or `hero`), a
   `disc`, 2-3 `props`, the statement in `say` with the key word in `*stars*`, and a one-line `note`.
2. **Same layout, new scene**: two posters in a row with the same layout read as one page turning.
   Keep the kicker style, change the cut-out and the disc.
3. **Yellow splash**: `disc: yellow` for the loud beats (the turn, a surprise): a paint splash
   with rays instead of the discs.
4. **Scribble**: a red circle, underline or arrow that draws around the one word or object to
   notice: `scribble-word` (`mark: circle | underline | arrow | box`).
5. **Tags on lines**: `callout` with a fetched photo and up to three labels that draw out to it,
   for "the parts of" a thing.
6. **Torn print**: `photo-print` for a person or place as a black-and-white torn print or a circle
   that irises open, with a typed name.
7. **The road pan**: the starter's `road` scene for "it spread", "years passed", "everywhere":
   one steady pan along a torn paper road, buildings rising, letter tiles on a roof, a car rolling
   in. Change its kicker, title, italic line and tiles.
8. **Red wipe**: `panel-wipe` once, at the turn: a red panel sweeps across, two big words land.
9. **Digit roll**: `digit-roll` for a year or a number that changes (300 becomes 381).
10. **Typed payoff**: `typewriter-line` for the last line, the key word underlined in red.

## Words

- Narration: quick and spoken, about 165 words per minute, short sentences.
- Statement (`say`): 2-5 words, the spoken key phrase, one or two words in `*stars*` (red).
  It builds word by word on the narration's beat.
- Title (`title` / `title2`): 1-3 words each; a section header, not a sentence. Optional.
- Kicker: 2-5 words in mono caps: a date and place, a step number, a chapter.
- Note: one sentence of context, under 12 words; it stays the whole scene.
- Captions: off in poster scenes (the statement is the caption); on, word by word, elsewhere.

## Colour

- Paper is light. Discs: coral with a small lime (the default), or a yellow splash for loud
  beats, or red once. Never more than two disc colours in a scene.
- Red is the only colour in words. Cut-outs are black and white; one coloured object at most.

## Pace per scene

| Scene | Length | What lands when |
| --- | --- | --- |
| Poster | 3-4 s | disc grows (0-0.45 s), cut-out (0.25 s), props (0.5-0.9 s), statement words on the beat, note early |
| Scribble | 2.5-3 s | word (0.1 s), mark draws (0.75 s), note (1.35 s) |
| Road pan | 4-5 s | buildings rise as they enter, tiles pop, car rolls in, title then italic line and underline |
| Red wipe | 2.5 s | panel (0-0.5 s), lead-in, two big words |
| Typed payoff | 3.5-4 s | letters at about 18 a second, underline after the key word, hold 1 s |

Sound: a soft paper pop for each piece that lands, a pencil scratch on scribbles, a typewriter tick
on typed text. Music 90-115 bpm, quiet under the voice.

## Example storyboard (30 s, 9:16)

Topic: why keyboards are not in alphabetical order.

| # | Time | Block | Words | Cut-out and set | 
| --- | --- | --- | --- | --- |
| 1 | 0-3.4 | cutout-poster | kicker "1873 · Sholes & Glidden"; say "Built for *1874.*"; note "Your keyboard was designed for a machine from 1874." | a fetched typewriter PNG (or `hero: keys`); coral disc; watch, roll |
| 2 | 3.4-7.2 | cutout-poster | kicker "The usual story"; title "Too fast" / "for metal"; say "The arms *jammed.*" | typebars photo (or `hero: tangle`); coral; warning, arrows, grid |
| 3 | 7.2-9.8 | scribble-word | "The real reason it is" / QWERTY, circle, note "on purpose" | |
| 4 | 9.8-13.8 | road | kicker "1878 · The first big seller"; "Sold. Taught." / "Bought everywhere"; tiles "TYPING" | |
| 5 | 13.8-17.4 | cutout-poster | kicker "1936"; title "A faster" / "layout"; say "Nobody *switched.*" | a fetched archival portrait, `cut: circle`; yellow splash; papers |
| 6 | 17.4-20 | panel-wipe | "So it" / "stuck" / "for good." | |
| 7 | 20-23.4 | digit-roll | "Still here after" / 150 / "years and counting" | |
| 8 | 23.4-27.2 | typewriter-line | "A fix for a machine nobody uses." (underline "nobody") | |
| 9 | 27.2-30 | cutout-poster | kicker "One last thing"; say "*Comment* your guess." | `hero: none`; coral; sparkle |

## Mistakes to avoid

- Dark, olive or mustard paper; colour photos; more than two disc colours.
- A poster with no cut-out and no drawn hero: the disc alone looks empty.
- Long statements: more than five words stop reading as a poster.
- Slides: bullet lists, centred paragraphs.
- Hard cuts on every word: build in place, slide, or pan instead.

## Before you render

- The hook's statement and kicker are on screen at frame 0.
- Every image used is public domain or licensed for reuse, and its source is noted.
- Each poster has one cut-out, one disc set, at most four props, one red word or two.
- 9:16: words stay in the band 288-1248 px down; the blocks handle the edges.
- The last scene holds 2 s.
