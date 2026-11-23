# Check, look, fix

The composer runs this loop for every batch of scenes before it reports back.

1. **Write.** `block_add` or `file_write` the scenes. Read the `lint` lines each write
   returns and fix any `error:` at once.
2. **Check.** `check(project)`. It returns `check: clean` or one line per finding:
   `severity: [section/code] message (selector, in file, at time)`. If it answers with a
   job id instead (still running), call `job_wait(project, job)`; never start `check` again.
3. **Look.** `snapshot(project, at=[...])` at the middle of each new scene and just
   after each entrance (start + 0.6 s). Up to 8 times per call (a job id back means
   `job_wait`). Look at every still: text cut off or overlapping, empty frames,
   unreadable contrast, wrong colours, a scene that shows the starter's example words, a
   logo or picture that did not load, captions that do not match the voice.
4. **Fix.** One `file_edit` per problem, smallest passage that fixes it. Contrast
   findings name a suggested colour: prefer switching to a token
   (`var(--mc-text)` on `var(--mc-bg)`) over a new hex value.
5. **Repeat** from step 2 until `check` is clean and the stills look right.

**Fix limit:** at most 3 rounds of check per batch. Past that, stop and report what
is still wrong. Warnings may stay if fixing them would break the style; say which.

Never render inside the loop. Render once, at the end, when check is clean.

## Report back (composer → director or quick)

```
Built: <scene ids>, <total seconds> s
Sound: <n> clips mounted, captions on <scene ids> | no sound
Check: clean | <n> errors, <n> warnings left
Left unfixed: <one line each, with the reason>
Stills looked at: <times>
```
