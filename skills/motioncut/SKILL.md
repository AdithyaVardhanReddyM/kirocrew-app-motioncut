---
name: motioncut
description: How Motioncut agents build explainer, data-story and product videos with HyperFrames through the app's own @motioncut MCP tools. Load for any Motioncut project.
---

# Motioncut

A Motioncut video is a HyperFrames project: plain HTML scenes animated with GSAP,
rendered to MP4 on the user's machine. Agents build it only through the
`@motioncut/*` tools. There is no general write or shell tool; never ask for one.

## Rules

1. **Every tool call shows the user an approval prompt.** Make few, whole calls:
   one `block_add` per scene, one `file_write` per file, `check` once per round.
   Never call a tool just to look around when `project_read` already answered.
2. **Paths are project-relative** (`compositions/intro.html`, `brief.md`). Paths that
   leave the project, and `project.json`, `jobs/`, `renders/`, `snapshots/`, are refused.
   `project_create` and `project_read` give the project's `folder`: when you tell the
   user where a file is, join that folder and the file name. Never guess a path.
3. **Local files only.** No `http(s)://` in `src`, `href`, `url()` or any block param.
   Fonts and scripts come from `assets/`. A web URL fails lint, `block_add` and the
   render. To use a logo, picture or font from the web, find the file's own link with
   `web_search` / `web_fetch`, then `asset_fetch(project, url, name)` saves it into
   `assets/` and answers with its path (`assets/acme-logo.svg`). Use that path: as a
   block's image param, or as `src` in a scene (paths resolve from the project root).
   An official SVG or PNG from the brand's own site or press kit beats a screenshot.
   A link the video only shows as words is written without `http(s)://` (`acme.com/start`).
   **The user's own files:** `project_read` lists `assets` (path, kind: image, video or
   audio) — pictures, clips and sounds the user added in the editor's Files panel.
   When the user names one ("use assets/team.jpg"), use that path as is; never
   re-download or rename it.
4. **Style through tokens.** Colours, fonts, sizes, radius and motion come from the
   `--mc-*` variables in `index.html`. Never hard-code a hex colour or a font in a scene.
5. **Blocks first.** Use `block_add` for a scene a block covers; write HTML only for
   what no block does. `block_list` gives each param's label (what it means), default,
   `maxLength`, `min`/`max`, `choices` and `asset: true` for image paths.
6. **Done means `check` is clean** and the snapshots look right.
7. **Long jobs answer with a job id.** When `check`, `snapshot`, `render_start` or a
   sound tool is still running, it returns `{job, state, next}`. Call
   `job_wait(project, job)` until it is done. Do not start the tool again; a second call
   would only join the job already running.

## The project

| File | Who writes it |
| --- | --- |
| `brief.md` | director / quick: audience, length, ratio, tone, data, a `Sound:` line (`narrated, quiet music` or `text only`), assets |
| `storyboard.md` | director / quick: one row per scene: id, block, start, duration, on-screen words, narration line |
| `index.html` | the root composition: `--mc-*` variables, backdrop, scene hosts, audio clips |
| `compositions/<scene>.html` | one scene each |
| `assets/` | `gsap.min.js`, fonts, images (`asset_fetch` saves here) |
| `audio/` | `narration/<scene>.wav|mp3` + `<scene>.words.json`, `music/`, `sfx/` |
| `notes.json` | the user's notes; read with `notes_open`, close with `note_done` |

`project_create` copies the style's starter. With `examples: false` it starts with no
scenes: use that when you build from a storyboard. Otherwise the starter's example
scenes are mounted; take out the ones you do not keep with one
`scene_remove(project, [ids])` (it unmounts them, deletes their files and shortens the
video). `block_add` may reuse the id of a leftover `compositions/<scene>.html` that is
not mounted; a mounted scene id is refused.

When you make a project, tell the user its title and id, and that it shows in
Motioncut's Home and in this chat's Video tab.

## Tools

| Step | Tool |
| --- | --- |
| Start | `style_list`, `style_read(style)`, `project_create(title, ratio, style, examples)`, `project_read(project)` |
| Plan | `file_write(project, "brief.md")`, `file_write(project, "storyboard.md")`, `web_search`, `web_fetch` |
| Assets | `project_read` → `assets` (files the user added); `asset_fetch(project, url, name)`: an image or font from the web into `assets/` |
| Build | `block_list`, `block_add(project, block, scene, start, duration, params)`, `scene_remove(project, scenes)`, `file_write`, `file_edit`, `file_read` |
| Gate | `check(project)`, `snapshot(project, at=[...])`, `job_wait(project, job)` |
| Ship | `render_start(project, quality)`, `render_status(project, job)` |
| Notes | `notes_open(project)`, `note_done(project, id, reply)` |
| Sound | `voice_list(project)`, `narrate(project, scene, text)`, `music_pick(project, mood, tempo, length)`, `music_make(project, prompt, length, confirmed)`, `sfx_make(project, prompt)` |

## Sound

Order: narration first, then music, then sound effects, then captions.

1. **Narrate one scene per call** with that scene's narration line. Before narrating a
   whole video, tell the user the total character count. A changed line re-voices that
   scene only.
2. Each answer has `duration` (the voice's real length), `words`
   (`audio/narration/<scene>.words.json`) and a `clip` tag `vo-<scene>` on track 8. When
   the scene is mounted, the clip already starts at the scene's start; when it is not
   yet, it says so in `note` and starts at 0: set its `data-start` to the scene's start.
   A scene must last at least the voice's `duration` plus the style's hold.
3. **Music after narration.** `music_pick` (or `music_make`, which spends ElevenLabs
   credits: ask the user, then pass `confirmed: true`) returns a `music-…` clip at 0 s
   for the whole video (pass `length` = the video's seconds when no scene is mounted
   yet). Its `data-volume` is 0.12 when narration exists or `brief.md` says
   `Sound: narrated`, else 0.9. If you narrate after picking music, set the music
   clip's `data-volume` to 0.12.
4. **Sound effects** (`sfx_make`) come back as an `sfx-…` clip at 0 s: set `data-start`
   to the moment it belongs to (a cut, a number landing). Use a few, not one per scene.
5. **Mount clips** in `index.html` with one `file_edit`: paste the tags inside the root
   `<div id="root">`, right after the last scene host. Re-voicing a scene: replace its old
   `<audio id="vo-<scene>" …>` tag with the new one.
6. **Captions** (when the brief or the style wants them): per narrated scene,
   `block_add(project, "caption-track", "cap-<scene>", <scene start>, <scene duration>,
   {"words": "audio/narration/<scene>.words.json"})`, then `file_edit` that host's
   `data-track-index="1"` to `"2"` so the captions play over the scene. Without word
   timings (`captions: none` in the narrate answer) pass the narration line as `text`. If
   `check` finds the captions overlapping the scene's words, set the caption scene's
   `position` param (`top`, `center` or `bottom`) to the side the scene leaves free.
   caption-track shows whenever you add it, whatever the style's `mc-captions`.
7. A tool that says a provider is Off: make the video without that sound and say so.

## References

- `references/hyperframes-format.md`: the composition rules the app relies on, audio clips, changing a scene's timing
- `references/style-format.md`: style files and the `--mc-*` variables
- `references/blocks.md`: the block library and how `block_add` mounts a scene
- `references/loop.md`: check, look, fix
- `references/pacing.md`: words per minute, hold times, scene lengths
- `references/style-learning.md`: reading `style_analyze` numbers into a style, and the token shapes (stylist)
