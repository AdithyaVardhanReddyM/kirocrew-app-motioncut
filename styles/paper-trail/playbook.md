# Paper Trail playbook

How to make a video in this style. `style.md` holds the values; this file holds the craft.
Read both before writing a storyboard.

## When to use it

- A story with a cause and a twist: history, "how X happened", a rivalry, a discovery, money
  stories, "the real reason why".
- Explainers that need a feeling of evidence: dates, places, documents, numbers.
- Shorts (9:16) and wide videos (16:9) alike.

Not for: product demos (use Product Walkthrough), chart-heavy reports (use Data Story), calm
picture-led launches and manifestos (use Moodboard).

## What you need from the user

Nothing is required. Ask once, in the interview, whether they have photos for the story
(people, places, objects) and tell them how they will be treated: black and white, grain, a
torn-edge print or a circle crop. Without photos, build every scene from paper fields, collage
shapes, type, labels, scribbles and simple drawn objects. Never invent a photo of a real
person, and never draw a real logo.

## Story shape

| Beat | Share of the video | What it does |
| --- | --- | --- |
| Hook | first 2 s | A claim, a number or a date that makes the viewer ask "why?" On screen at frame 0. |
| Setup | ~25% | Who, where, when. One fact per scene, each with its own object. |
| Turn | ~10% | The surprise: "But...", "He noticed something strange", "Then the whole country...". Change the paper colour here. |
| Build | ~45% | The chain of cause and effect, one link per scene. Numbers roll, labels point. |
| Payoff | last 3-5 s | The verdict or the open question, in big type, held 2 s. |

Lengths: 30 s is 9-11 scenes, 60 s is 16-20 scenes. Scenes are short (2-4 s); the pace comes
from layers landing inside each scene, not from long holds.

## Signature moves

Use 4-6 of these in a video; never all in one scene. Each says how to build it.

1. **Paper field cut**: a hard cut to a new flat paper colour on a key word. The cheapest,
   strongest transition. Rotate mustard, yellow-green, cream, red and ink; never the same
   colour twice in a row.
2. **Pop-up collage**: cut-out objects and shapes spring up from a ground line or in from the
   frame edge with `back.out` overshoot, staggered 0.1-0.2 s. Use for "place" and "time"
   scenes (a city, a desk, a lab). The starter's `hook` scene is one: a paper-cut city, a sun
   disc, a car, the year and a tag. Keep it for openers and change its words.
3. **Label tag with leader line**: a thin ink line draws from the object (0.3 s), then a yellow
   tag wipes in from the left and its text appears (0.3 s). Names, dates and parts. Block:
   `callout` (up to three tags around a word card or a user photo).
4. **Scribble**: a hand-drawn circle, underline or arrow draws on in 0.4-0.6 s around the one
   thing to notice. One scribble per scene. Block: `scribble-word`.
5. **Digit roll**: a year or number builds one digit at a time (0.15 s apart), or old digits
   get covered by red paper chips with new ones. Block: `digit-roll`.
6. **Typewriter line**: a statement typed letter by letter at about 18 characters per second,
   with an underline that draws as it types. For quotes and the payoff. Block:
   `typewriter-line`.
7. **Colour panel wipe**: a red panel sweeps across on a slight diagonal (0.5 s,
   `power2.inOut`) and becomes the next scene's background. Use once or twice per video, at
   the turn. Block: `panel-wipe`.
8. **Photo print**: a user photo as a black-and-white print with a torn edge, a circle crop
   that grows from a point (iris), or a cream cut-out border, dropped in with a slight
   rotation (-4 to 4 degrees). Block: `photo-print`.
9. **Word stack**: a small lead-in word, then one or two big payoff words in different colours,
   each landing on its spoken word ("He noticed / Something / Strange"). `panel-wipe` lands one
   after its wipe; without a wipe, set its `from` and `panel` to the same paper.
10. **Map pin**: for places, pins drop onto a simple paper map and a label points to them.
    Block: `map-pins`.

## Camera

- Every scene drifts: scale from 1.0 to 1.06-1.10 over the scene with `sine.inOut`, plus a
  small pan toward the subject. Never a fully still frame.
- Put layers at two or three depths: the paper field moves least, cut-outs more, labels and
  scribbles stay pinned to what they point at.
- For a reveal, push in fast (0.4 s, `power3.out`) to the detail, then keep drifting.

## Transitions

| Moment | Transition |
| --- | --- |
| Default, between facts | Hard cut on the spoken word, new paper colour |
| The turn | Colour panel wipe |
| Into a detail | Iris: a circle grows from the detail, or a fast push-in |
| Passing time or place | An object slides across the frame and the scene changes behind it |
| Never | Cross-fades, spins, glitch effects |

## Words

- Narration is quick and spoken: short sentences, about 165 words per minute.
- On screen, at most 6 words at once besides labels. The narration carries the detail; the
  screen carries the key word.
- Headlines: one or two words in display type, coloured by meaning (ink for the subject, red
  for the conflict, an orange or sage for the result).
- Labels: 1-3 words, Inter 700, on a yellow tag.
- Captions: on, word by word, dark box at the bottom. Turn them off in a scene whose headline
  shows the same words.

## Pace per scene

| Scene type | Length | Layers |
| --- | --- | --- |
| Hook | 2-3 s | field + object + big word, all on screen by 0.6 s |
| Fact | 2.5-3.5 s | field, object (0 s), label (0.6 s), scribble (1.2 s) |
| Number | 2-3 s | digit roll, then a label naming the unit |
| Turn | 3-4 s | panel wipe, then a word stack |
| Payoff | 4-5 s | typewriter line or word stack, held 2 s |

Sound: a soft paper pop on each layer, a pencil scratch on scribbles, a typewriter tick on
typed text. Music 90-115 bpm, quiet under the voice.

## Example storyboard (30 s, 16:9)

Topic: why keyboards are not in alphabetical order.

| # | Time | Scene | On screen | Narration | Moves |
| --- | --- | --- | --- | --- | --- |
| 1 | 0-2.5 | Hook | Mustard field; a drawn keyboard row pops up; "QWERTY" big; scribble circle | "Your keyboard is scrambled on purpose." | pop-up collage, scribble |
| 2 | 2.5-5 | Setup | Cream field; year "1873" digit roll; label "first typewriters" | "In 1873, the first typewriters had a problem." | digit roll, label tag |
| 3 | 5-8 | Setup | Yellow-green field; two drawn type bars crossing; label "jam" | "Type too fast, and the metal arms jammed." | pop-up collage, label tag |
| 4 | 8-10.5 | Turn | Red panel wipe; word stack "So they / slowed / you down?" | "So did they slow you down?" | panel wipe, word stack |
| 5 | 10.5-13.5 | Build | Ink field; letter pairs "T H" split apart; arrow scribble | "Not quite. They split the pairs we type most..." | pop-up collage, scribble |
| 6 | 13.5-16.5 | Build | Mustard field; drawn arms swing freely; label "no jams" | "...so the arms stopped crashing." | pop-up collage, label tag |
| 7 | 16.5-19.5 | Build | Cream field; "150" digit roll; label "years later" | "Typewriters are gone. The layout stayed." | digit roll, label tag |
| 8 | 19.5-23 | Build | Yellow-green field; a drawn laptop; scribble underline under the top row | "Even on the screen in your hand." | pop-up collage, scribble |
| 9 | 23-27 | Payoff | Mustard field; typewriter line "A fix for a machine nobody uses." | "A fix for a machine nobody uses anymore." | typewriter line |
| 10 | 27-30 | Close | Red field; "QWERTY" stamp lands | "Still on every keyboard." | pop-up collage |

## Mistakes to avoid

- Long holds on one layout: if nothing lands for 1.5 s, add a label, a scribble or a push-in.
- Slides: bullet lists, centred paragraphs, more than 6 words of display type.
- Colour soup: more than two saturated colours besides the photo.
- Fake evidence: invented quotes, documents or photos of real people.
- Same paper colour twice in a row.

## Before you render

- The hook's word or number is on screen at 0 s.
- Every scene has a drift and at least one layer landing after the cut.
- Each scene uses one scribble at most and one or two labels at most.
- No colour photos; no logos the user did not supply.
- The last scene holds 2 s.
