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
3. **Local files only.** No `http(s)://` in `src`, `href` or `url()`. Fonts and scripts
   come from `assets/`. A web URL fails lint and the render.
4. **Style through tokens.** Colours, fonts, sizes, radius and motion come from the
   `--mc-*` variables in `index.html`. Never hard-code a hex colour or a font in a scene.
5. **Blocks first.** Use `block_add` for a scene a block covers; write HTML only for
   what no block does.
6. **Done means `check` is clean** and the snapshots look right.

## The project

| File | Who writes it |
| --- | --- |
| `brief.md` | director / quick: audience, length, ratio, tone, data, narrated or text only |
| `storyboard.md` | director / quick: one row per scene: id, block, start, duration, on-screen words |
| `index.html` | the root composition: `--mc-*` variables, backdrop, scene hosts |
| `compositions/<scene>.html` | one scene each |
| `assets/` | `gsap.min.js`, fonts, images |
| `notes.json` | the user's notes; read with `notes_open`, close with `note_done` |

`project_create` copies the style's starter, which already has example scenes
mounted. Replace them: change their params with `file_edit` on `index.html`, or add
new scenes with `block_add` and remove the hosts you do not need.

## Tools

| Step | Tool |
| --- | --- |
| Start | `style_list`, `style_read(style)`, `project_create(title, ratio, style)` |
| Plan | `file_write(project, "brief.md")`, `file_write(project, "storyboard.md")` |
| Build | `block_list`, `block_add(project, block, scene, start, duration, params)`, `file_write`, `file_edit`, `file_read` |
| Gate | `check(project)`, `snapshot(project, at=[...])` |
| Ship | `render_start(project, quality)`, `render_status(project, job)` |
| Notes | `notes_open(project)`, `note_done(project, id, reply)` |
| Sound | `voice_list(project)`, `narrate(project, scene, text)`, `music_pick(project, mood)`, `music_make(project, prompt, confirmed)`, `sfx_make(project, prompt)` |

Sound rules:

- Narrate one scene per call. A changed line re-voices that scene only.
- Before narrating a whole video, tell the user the total character count.
- `narrate` writes `audio/narration/<scene>.words.json`; feed its words to captions.
- `music_make` spends ElevenLabs credits: ask the user, then pass `confirmed: true`.
- Each sound tool returns an `<audio>` clip tag; mount it in `index.html` with `file_edit`.
- A tool that says a provider is Off: make the video without that sound.

Style learning tools answer "Not set up yet" in this version.

## References

- `references/hyperframes-format.md`: the composition rules the app relies on
- `references/style-format.md`: style files and the `--mc-*` variables
- `references/blocks.md`: the block library and how `block_add` mounts a scene
- `references/loop.md`: check, look, fix
- `references/pacing.md`: words per minute, hold times, scene lengths
- `references/style-learning.md`: reading `style_analyze` numbers into a style (stylist)
