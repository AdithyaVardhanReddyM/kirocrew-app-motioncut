# Moodboard playbook

How to make a video in this style. `style.md` holds the values; this file holds the craft.
Read both before writing a storyboard.

## When to use it

- Launches and manifestos for creative tools, models, brands and studios: "this is X", "made
  for Y", "taste is...".
- Anything whose proof is pictures: portfolios, collections, product ranges, a style or a look.
- Calm explainers that need one simple diagram (who sends what to whom).
- Wide (16:9) and tall (9:16) alike; every block re-lays itself out for the ratio.

Not for: app walkthroughs with real UI (use Product Walkthrough), chart-heavy reports (use Data
Story), stories with a cause and a twist (use Paper Trail).

## What you need from the user

Pictures carry this style. Ask once, in the interview, for 8-30 pictures (product shots,
artwork, photos, screenshots) and tell them how they will be used: as tiles round the words, as
cards in a fan, as chips inside a sentence, as a swarm at the end. Without pictures every tile
is an abstract art card from the palette; say so, and suggest they add some later. Never invent
a photo of a real person, and never draw a real logo.

## Story shape

| Beat | Share of the video | What it does |
| --- | --- | --- |
| Hook | first 3 s | One short line in the middle while pictures land around it. Something on screen at 0 s. |
| Claim | ~20% | What it is, one idea per line, built word by word. A ghost word names the theme. |
| Proof | ~40% | The pictures: a card fan, one picture changing looks, a ring, chips in a sentence. |
| How | ~15% | One diagram if there is a flow; otherwise a typed line. |
| Close | last 4-5 s | The swarm collapses into the mark; name and link held 2 s. |

Lengths: 30 s is 7-9 scenes, 60 s is 14-18. Scenes run 3-5 s; the pace comes from words and
tiles landing every 0.3-0.5 s inside a scene, not from cuts.

## Signature moves

Use 4-6 of these in a video. Each says how to build it.

1. **Scatter round a line**: a line of 3-6 words in the middle, 10-14 tiles landing round it in
   waves of three, drifting outward, flying off at the end. The opener and the default
   "here is the world" scene. Block: `tile-scatter`.
2. **Word build**: one sentence, one word per spoken word, grey then ink; the last word or two
   stay grey when they are the quiet part ("no one calls it *theirs*"). Block: `word-build`.
3. **Ghost word**: the theme word huge and faint, cropped at the top edge and mirrored at the
   bottom, the two copies drifting apart. One per video, on the claim. `word-build` `ghost`.
4. **Picture chips**: small pictures in brackets inside a sentence, where a noun would be
   ("You have (·)(·) the product"). `word-build` with `[]` in the line.
5. **Card fan**: tall cards on a turning arc, pictures changing in a ripple, a two-line title in
   the hollow. For "hundreds of...", range and volume. Block: `card-fan`.
6. **Ring**: tiles in a ring round a circle picture that swaps; for "it learns you", a person
   at the centre of their taste. `tile-scatter` with `layout: ring`.
7. **One picture, many looks**: a picture steps through looks with a thumbnail row and a list of
   names. For styles, options, settings, before and after. Block: `variant-strip`.
8. **Flow diagram**: two or three circle nodes, dashed links with dots running both ways, tags
   on the links, a frame that draws round it and a title. For money, data or work moving between
   parties. Block: `node-link`.
9. **Typed line with a selection**: a big serif line types behind a caret, then a selection
   sweeps over the key word. The payoff before the close. `word-build` with `mode: type`.
10. **Swarm to mark**: tiny tiles burst into a cloud, collapse to a point, the mark pops, the name
    and link land. The close. Block: `tile-swarm`.

## Camera

- Every scene pushes in slowly (1.03-1.05 over the scene, `sine.inOut`); never a fast move.
- Depth comes from the tiles, not the camera: near tiles larger and faster, far tiles smaller
  and slower.
- Big type may be cropped by the frame on purpose (a ghost word, a long typed line).

## Transitions

| Moment | Transition |
| --- | --- |
| Default | Cut, white to white: the last scene's tiles fly out, the next scene's land |
| The close | The swarm: tiles gather and collapse into the mark |
| Never | Wipes, spins, glitches, colour fields between scenes |

## Words

- Narration is calm and close: short sentences, about 150 words per minute.
- On screen, one sentence at a time, at most 8 words, and it is the narration word for word.
- Lines are sentence case with a full stop. No headlines in caps except a diagram title.
- Labels and tags: 1-3 words, Inter.
- Captions: off. The centred line is the caption.

## Pace per scene

| Scene type | Length | Layers |
| --- | --- | --- |
| Hook (scatter) | 3-4 s | 3 tiles at 0 s, the rest in waves by 1.2 s, words from 0 s |
| Claim (word build) | 3-4 s | one word every 0.4 s; ghost from 0 s |
| Fan | 3.5-4.5 s | fan swings in by 1 s; pictures change twice or three times |
| Looks | 4-5 s | one look per 0.8-1 s |
| Diagram | 4.5-6 s | node, tag, link, node, elbow tag, second link, frame, title |
| Close (swarm) | 5-6 s | burst by 1 s, collapse at end minus 3.4 s, name held 2 s |

Sound: a light bed under everything; a soft tick on typed letters; nothing on tiles.

## Example storyboard (30 s, 16:9)

Topic: launching a photo app's new style feature. The starter is a shorter version of this.

| # | Time | Scene | On screen | Narration | Moves |
| --- | --- | --- | --- | --- | --- |
| 1 | 0-3.6 | Hook | "It starts as a moodboard." with 12 of the user's photos round it | "It starts as a moodboard." | scatter |
| 2 | 3.6-7 | Claim | "You pin ( ) ( ) what you love." ghost "Taste" | "You pin what you love." | word build, chips, ghost |
| 3 | 7-11 | Proof | Card fan of 9 photos, "Hundreds of looks / one feeling" | "Hundreds of looks. One feeling." | card fan |
| 4 | 11-15.4 | Proof | One photo in Clay, Cartoon, Etching, Collage | "One picture, any style you like." | one picture, many looks |
| 5 | 15.4-20.4 | How | Board → Video, links "Pictures" and "Words", tag "Minutes" | "Your board becomes your video in minutes." | flow diagram |
| 6 | 20.4-23.8 | Payoff | "The better it gets", selection on "better" | "And the more you use it, the better it gets." | typed line |
| 7 | 23.8-30 | Close | Swarm, mark, name, link | "Moodboard. Pin it, play it." | swarm to mark |

## Mistakes to avoid

- Text over pictures, or tiles drifting under the line: keep the middle clear.
- A full frame of tiles with no air: 10-14 tiles is plenty at 16:9, fewer at 9:16.
- Paragraphs: one sentence at a time, built word by word.
- Colour on the type: ink and grey only; colour belongs to the pictures and the one accent.
- Cutting to a colour field: the canvas stays white.

## Before you render

- Something is on screen at 0 s (the first tiles and the first word).
- Every line on screen matches the narration word for word.
- The user's pictures are in `assets/` and listed in the block params; no invented people.
- The close holds the name and link at least 2 s.
