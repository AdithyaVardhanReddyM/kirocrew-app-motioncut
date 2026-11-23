# Motioncut: a Kiro Crew app for explainer and infographic videos

Name: **Motioncut** (app name `motioncut`, repo `kirocrew-app-motioncut`).

## Why

Kiro Crew apps give one job its own page, agents, skills and backend inside Kiro Crew. The App
Store lists about 35 of them (`kirodotdev/KiroCrewApps`, `catalog/official-registry.json`).
The ones closest to this idea all make documents:

- **PPTX Maker** makes slide decks.
- **html-studio** edits HTML slide decks.
- **design-critique** reviews designs.

No app makes video. This one lets a user describe an explainer, data story or product video in
chat and watch it get built. They can then fix it in a real editor view and render an MP4,
all on their own machine.

It runs on HyperFrames (`heygen-com/hyperframes`, Apache 2.0, v0.9.81). HyperFrames turns HTML
into deterministic video: Chrome steps the page frame by frame and FFmpeg encodes the frames.
Polly's Media Studio already drives HyperFrames from Python
(`backend/src/polly_backend/departments/engine/hyperframes.py`). That wrapper, the checks and
the editor ideas carry over.

## Decisions (2026-11-22 and 23)

| Question | Answer |
| --- | --- |
| Where the code lives | **Its own public repo.** Kiro Crew takes no new built-in apps (`docs/app-kit/README.md`), and a listing is a pull request to `kirodotdev/KiroCrewApps` naming the repo and a pinned ref. It does not live inside polly-app; this plan moves to the new repo once it exists. |
| HyperFrames paid features | **None used.** Style templates, `reverse-any-video`, cloud render, `media-use generate` and HeyGen transcription are Pro or billed. Everything here uses the free, local CLI and our own logic. |
| Style names | **Descriptive only.** No preset, label, sample or output names a real creator, channel or brand. A user may still say "like Vox" in chat; the agent picks the closest preset and never repeats the name. |
| Reference videos | **The user's own files only.** No downloading from YouTube or other sites. |
| FFmpeg | **The app brings a full FFmpeg.** The one Kiro Crew ships (`scripts/build-ffmpeg.sh`) is audio-decode only, so it cannot encode MP4. |
| Platforms | **macOS, Windows and Linux from day one**, built and tested together (see Cross-OS). `platform.os` lists all three. |
| Voice, music and sound | **Two providers, picked per job in Settings.** **Local** (free, offline: Kokoro voices, a bundled music library, the user's own files) and **ElevenLabs** (the user's own API key: voices with word timings, music, sound effects). Built so more providers can be added later. |
| How agents change files | **Only through the app's own tools** (`file_write`, `file_edit`). The agent's general file-writing tool is not used for projects. |
| Fonts | **Bundled open-licence fonts only** (OFL), credited in `NOTICE`, so a video looks the same on every OS. |

## What the user sees

The page follows the host theme through `useTheme()`. Design and check it in light first. No
status dots: state is a plain line, shown only when something needs attention.

### Setup card (first run)

Each item below is its own row with a button, a size and a progress line. Nothing installs
without a click. This is the same pattern PPTX Maker uses for its engine, icon packs and the
LibreOffice hint.

| Row | What it does |
| --- | --- |
| **Video engine** | Installs the pinned HyperFrames into the app's data folder (see How it works). Shows its version. |
| **FFmpeg** | Downloads a pinned static FFmpeg and ffprobe for this OS and chip, checked against a SHA-256 hash before use. If a working system FFmpeg is found (with libx264), offers to use it instead. |
| **Browser** | Uses Chrome or Chromium already on the machine. If none is found, **Install browser** runs `hyperframes browser ensure`, which fetches Chrome's headless shell for macOS, Windows or Linux. |
| **Node** | Read only. Says which Node 22+ Kiro Crew found, or what to install. |
| **Voice and music** (optional) | Links to Settings → Voice and music. Shows "Local voices" or "ElevenLabs connected". |
| **Local voices** (optional) | The local Kokoro voice model for `hyperframes tts`, for users without ElevenLabs. |
| **Captions** (optional) | The local Whisper or Parakeet model for `hyperframes transcribe`. Not needed for ElevenLabs narration, which returns its own word timings. |

Once the first three rows are done, the card collapses to a single line: "Ready · HyperFrames
0.9.81 · FFmpeg 7.1".

### Home (`/apps/motioncut`)

- **Start a video:** three buttons, each opening a chat with one of the app's agents through
  `useChatLauncher().openChat({ agent })`.
  - **Guided:** an interview first, then a brief, a storyboard and a style pick before any scene
    is built.
  - **Quick:** paste text, a URL or numbers and get a first cut straight away.
  - **Learn a style:** drop in a video and save its look as a style. See Styles.
- **Projects:** a grid of cards, each with a poster frame, title, length, aspect ratio, style
  and last render.
- **Styles:** a gallery of built-in and saved styles, each with a looping 5-second sample.
  Hovering plays the sample. **New style** opens the style-creator chat.

### Editor (a project)

The main view. Everything the agent does shows up here live, because the agent and the editor
read and write the same project folder.

- **Top bar:** title, an aspect-ratio switch (16:9, 9:16, 1:1, 4:5), the style chip,
  **Open chat**, and **Render**.
- **Preview:** a `<hyperframes-player>` web component (`@hyperframes/player`). It is React-free,
  so it fits the host's React 18. It plays, scrubs and steps frame by frame, and draws safe-area
  guides for the chosen ratio.
- **Scenes** (left): the storyboard as cards, each with its line of script, a still, and its
  length. Cards can be dragged to reorder. A card the agent is still building shows the step
  it's on ("Writing the chart", "Checking").
- **Inspector** (right): for the selected scene or element:
  - text
  - the style's colour and font variables (`data-composition-variables`), so the whole video can
    be re-branded in one place
  - timing: start, length and ease
- **Timeline** (bottom): one track per element, read from the composition's `data-start` and
  `data-duration` attributes. Shows cut marks, a beat grid when there is music, and the
  narration waveform. Hand edits (move, trim, split, delete) run `hyperframes timeline … --json`
  on the backend, so the file on disk stays the single source of truth.
- **Notes:** a Comment tool that lets the user click a spot in the preview to pin a note at that
  moment, and a Draw tool to circle something. Notes collect in a tray. **Send to agent** posts
  them all, each with its time, spot and a still, to the project's chat (`openChat({ slotKey })`).
  Notes stay open until the agent marks them done.
- **Render:** a queue with:
  - format: MP4, WebM, GIF, or PNG stills (stills are the infographic poster use)
  - quality: draft, standard or high
  - frame rate: 30 or 60
  - progress, Cancel, and Show in folder

  Each finished render keeps a short report: length, size, check findings and frozen stretches.

### In the chat (side-panel tab)

A **Video** tab (`contributes.panelTabs`) in the chat side panel. It reads
`useAppInfo().session` to find the project tied to that chat, and shows:

- the preview
- the scene list with build progress
- the note tray
- a Render button

This way the user watches the video take shape beside the conversation instead of switching
pages. The tab stops polling while hidden (`useAppInfo().active`).

## Agents

Declared in `app.json` `agents`, so they appear in Kiro Crew's agent picker like PPTX Maker's.

| Agent | Job |
| --- | --- |
| `motioncut-director` | Guided mode. Interviews the user (audience, length, ratio, tone, data), writes `brief.md` and `storyboard.md`, picks or suggests a style, then hands the scenes to the composer. Owns the notes loop. |
| `motioncut-quick` | Quick mode. Turns pasted text, a URL or a table into a storyboard and a first cut in one pass, then asks what to change. |
| `motioncut-composer` | Subagent only. Writes scene HTML to the style, runs `check`, looks at snapshots, fixes what they show, and reports back. Never talks to the user. |
| `motioncut-stylist` | Learn a style and New style. Reads a style analysis or a conversation and writes a style file, then proves it with a sample. |

Each agent has a short prompt plus the app's skill (`skills/motioncut/SKILL.md`) and its
references:

- the HyperFrames format rules, as the app relies on them
- the style file format
- the block library
- the "check, look, fix" loop
- the pacing rules (words per minute, hold times)

## Agent tools

Kiro Crew's own `agentTools` are listed only for first-party apps today
(`manifest-reference.md`, `agentTools`). So the app ships its own MCP server, declared in each
agent file's `mcpServers` the way PPTX Maker declares `sdpm`. Tools that only touch the
project folder (reading, writing scenes, checks, snapshots, local renders) are auto-approved,
because every path is checked to stay inside the project. Tools that spend the user's
ElevenLabs plan (`music_make`, `sfx_make` with ElevenLabs on) ask first.

| Tool | What it does |
| --- | --- |
| `project_create(title, ratio, style)` | New project folder from the style's starter. |
| `project_read(project)` | Brief, storyboard, scenes, open notes, last check. |
| `style_list()` / `style_read(id)` | Styles available, and one style's full file. |
| `block_list()` / `block_add(project, block)` | The app's scene blocks; copies one in as editable source. |
| `file_write(project, path, text)` / `file_edit(project, path, old, new)` / `file_read(project, path)` | The only way agents change project files. Paths are checked to stay inside the project. Every write runs a quick lint and tells the editor to refresh, so the preview updates as the agent works. `file_edit` changes one passage instead of rewriting a whole scene. |
| `check(project)` | `hyperframes check --json` (lint, runtime, layout, contrast), returned as plain findings. |
| `snapshot(project, at)` | PNG stills at given seconds, returned as images the agent can look at. |
| `render_start(project, quality)` / `render_status(job)` | Starts a detached render; returns a job id; status reads the job file. |
| `notes_open(project)` / `note_done(project, id, reply)` | The notes loop. |
| `style_analyze(video)` / `style_save(draft)` | See Styles. |
| `voice_list()` | The voices of the provider chosen in Settings, with a short preview link each. |
| `narrate(project, scene, text, voice)` | Speech for one scene from the chosen provider, saved into the project's audio with word timings. |
| `music_pick(project, mood, tempo, length)` | A track from the bundled library or the user's own files. |
| `music_make(project, prompt, length)` | A new track from ElevenLabs. Asks first: it uses the user's plan. |
| `sfx_make(project, prompt, length)` | A sound effect from ElevenLabs, or one from the bundled set when ElevenLabs is off. |

Tools that do slow work (render, narrate, music, style analysis) never do it in the tool
server itself. They add a request to the project's job queue and wait for the result, up to the
tool's timeout. They hand back a job id if the wait runs out. See Jobs.

## Styles

### What a style is

A folder:

```
styles/<id>/
  style.md        the rules, in numbers
  tokens.json     machine-readable values the inspector edits and the composition reads as variables
  sample.mp4      5-second loop for the gallery (built-ins commit theirs; saved styles render one)
  thumb.png
  source.json     learned styles only: what was measured, from which file, when
```

`style.md` has fixed sections. Each value is marked **measured** or **chosen**:

- **Palette roles:** background, text, accent, highlight and chart series, as hex values.
- **Type:** display and body fonts, weights, sizes per ratio, case, tracking.
- **Layout:** grid, margins, safe areas, how much of the frame text may take.
- **Motion:**
  - typical shot length and its range
  - how text and objects enter and leave
  - transitions
  - eases by GSAP name
  - hold time before a cut
- **Graphics kit:** how charts, callouts, maps, icons, numbers and quotes are drawn.
- **Captions:** on or off, position, style.
- **Sound:** music tempo range, sound effects on hits, narration pace in words per minute.
- **Never:** the things that would break the look.

### Built-in presets (v1)

Each ships with its own sample and starter project. All are made from scratch by us.

| Name | The look |
| --- | --- |
| Paper Collage | Torn-paper cutouts, archive photos, highlighter strokes, map zooms, typewriter captions |
| Moodboard | A white canvas you pin pictures and words to: small serif lines that build word by word, picture tiles that scatter, fan, ring and swarm round them, ghost words, one lime accent (replaced Desk Notes, built from reference clips, 2026-11-23) |
| Product Walkthrough | SaaS promo: glass app cards on a blue glow, two-tone headlines that sharpen in, a typed search bar, a cursor that dives in, a logo spark (rebuilt from reference clips, 2026-11-23) |
| Flat Science | Bright flat shapes, rounded vector characters, everything drawn, playful motion |
| Ledger | Finance explainer: deep navy, numbers counting up, line charts drawing in, ticker strips |
| Clay World | Soft 3D: one scene the camera moves through, matte materials, gentle light |
| Paper Trail | A story cut from paper: paper fields, black-and-white cut-outs, label tags, hand-drawn circles, a drifting camera (replaced Kinetic Type, 2026-11-23) |
| Whiteboard | Hand-drawn line reveals, marker colours, sketch arrows |
| Newsroom | Lower thirds, headline cards, red accent bars, quick wipes |
| Data Story | Numbers as the hero: one big figure or chart per beat on flat lilac, yellow or black fields, values counting as charts grow, letters rolling in (rebuilt from reference clips, 2026-11-23) |
| Film Archive | Grain, light leaks, sepia stills, slow pan and zoom across stills, serif titles |
| Neon Terminal | Developer look: dark ground, mono type, code typing out, glowing accents |

### Learn a style from a video

This is our own pipeline, built on HyperFrames' free local `measure` commands and FFmpeg. No
Pro feature is involved.

1. **Add a video.** The user drops in a file they have the right to use. It is copied into the
   app's data folder.
2. **Measure.** The backend measures without any model in the loop and writes `analysis.json`
   plus a contact sheet. The pieces:

   | Source | What it gives |
   | --- | --- |
   | `ffprobe` | Size, frame rate, length. |
   | `hyperframes measure cuts` | Hard cuts, which give the shot-length distribution. |
   | `hyperframes measure events --map` | Appears, disappears, holds and flashes. |
   | `hyperframes measure look` | Brightness, contrast, saturation, warmth, how much is black and white. |
   | FFmpeg `palettegen` over frames at each cut | The 6 to 8 colours that matter, ranked by area. |
   | `hyperframes measure ink` | Text size and line count where text appears. |
   | `hyperframes measure curve` | How elements move, matched to the closest GSAP ease. |
   | `hyperframes beats` + FFmpeg `ebur128` | Music tempo and loudness. |
   | Local `hyperframes transcribe --engine whisper` | Narration pace in words per minute, and whether captions are on screen. |

3. **Write.** The stylist agent reads `analysis.json` and looks at the frames. It writes a draft
   `style.md` and `tokens.json`, marking what was measured and what it judged, and proposes a
   descriptive name.
4. **Prove.** It builds a 6 to 8 second sample in the new style on neutral content, renders it,
   and shows it next to frames from the original (`snapshot --against`).
5. **Tune and save.** The user changes things in chat or in the token editor (colours, fonts,
   pace slider, motion slider) and saves. The original video can be deleted at that point. The
   style keeps only the numbers and a few small reference stills.

The style takes the original's look, never its content. No footage, faces, voices, logos or
show names are carried over.

### Make your own

The style-creator chat (the stylist agent) works from words and reference images. Users can also
edit styles directly:

- **Token editor:** colour pickers, font pickers (from bundled open fonts), sliders for pace,
  motion energy and corner radius, and an ease picker.
- **Live preview:** a sample that re-renders in the player on every change. No full render
  needed.
- **Duplicate and tweak:** start from any built-in.

## Blocks

A library of our own scene blocks, parameterised by the style's tokens:

- title card, section card
- stat counter, big number
- charts: bar (with a race variant), line, donut, area
- comparison, timeline, process steps, icon grid
- map with pins
- quote card, lower third
- caption track, logo outro

The composer prefers blocks over writing from scratch, which keeps output consistent and fast.
HyperFrames' own registry blocks (Apache 2.0) can be added with `hyperframes add` where one
fits, with credit in `NOTICE`.

## Voice, music and sound

### Settings → Voice and music

Each job has its own provider choice, so a user can mix them (ElevenLabs voice with library
music, for example):

| Job | Choices |
| --- | --- |
| **Narration** | Local voices (Kokoro, free, offline) · ElevenLabs · Off (text and captions only) |
| **Music** | Library (bundled + the user's own) · ElevenLabs · Off |
| **Sound effects** | Library · ElevenLabs · Off |

Under the choices:

- **ElevenLabs key.**
  - A password field with **Test**. Test calls the account endpoint and shows the plan name and
    the characters left this month.
  - The key is stored only on the user's machine, in the app's masked `secrets/` folder (see
    Keys). It is never shown again, never sent to an agent, and never written into a project.
- **Default voice.** A list of the account's voices (or the Kokoro voices) with a play button
  each, plus speed and stability sliders for ElevenLabs.
- **Plan note.** A plain line under the music choice: "What you may do with generated music
  depends on your ElevenLabs plan." ElevenLabs' music terms limit commercial use on free and some
  self-serve tiers. The app shows the line and leaves the judgement to the user.

The director agent asks "narrated or text-only?" in the interview. With narration off, a video
is music, on-screen text and captions only.

### ElevenLabs, when connected

- **Narration:** text-to-speech **with timestamps**
  (`POST /v1/text-to-speech/{voice_id}/with-timestamps`). The character timings give exact word
  times, so captions and on-screen word highlights line up with no transcription step. Each
  scene is one request, so changing one line re-voices one scene, not the whole video.
- **Music:** a track generated from a prompt the director writes from the style's sound rules
  (tempo, mood, length), using the current music model (`music_v2`). It always asks before
  generating.
- **Sound effects:** short hits, whooshes and pops from the sound-effects model, generated once
  per prompt.
- **Cost care:**
  - Before narrating a whole video, the agent states the character count.
  - Every result is cached by a hash of (provider, voice, settings, text). Re-rendering or
    undoing never pays twice.
  - Failed requests are not retried more than once.
- **Where the calls run:** only in the app's backend, through Kiro Crew's verified download
  path for files and plain HTTPS for the API. The tool server and agents never see the key.

### Local, always available

- **Voices:** Kokoro through `hyperframes tts` (free, offline, about 50 voices). This is an
  optional download in the setup card.
- **Music library:**
  - 8–10 royalty-free CC0 tracks in the repo, tagged by mood, tempo and length, plus a small
    CC0 sound-effects pack.
  - Users can drop in their own music folder.
  - `hyperframes beats` marks the beats so cuts can land on them.
- **Captions** for local voices come from local Whisper or Parakeet through
  `hyperframes transcribe --engine whisper`.

### Adding providers later

The backend has one small interface per job (`speak(text, voice) → audio + word times`,
`compose(prompt, length) → audio`, `effect(prompt, length) → audio`). ElevenLabs and Local are
the first two. OpenAI or Cartesia voices, or another music service, would be a new file plus a
row in Settings, with no change to agents or the editor.

## How it works

### Repo layout

```
motioncut/
  app.json
  assets/            icon.png (512, opaque), hero light/dark, detail heroes, screenshot
  agents/            director, quick, composer, stylist (JSON)
  skills/motioncut/   SKILL.md + references/
  prompts/
  styles/            the 12 built-ins
  blocks/
  music/  sfx/       the CC0 library, with a tags file
  fonts/             bundled OFL fonts
  engine/            package.json + package-lock.json pinning hyperframes and its tree
  backend/           Python: routes (in-gateway hooks), engine wrapper, setup, analysis,
                     job runner, providers/ (local, elevenlabs), per-OS process helpers
  mcp/server.py      the agents' MCP server (Python, stdio)
  requirements.txt   mcp, and nothing heavy
  ui/                src/, and committed dist/index.mjs + dist/panel.mjs
  tests/
  README.md  LICENSE (Apache-2.0)  NOTICE (HyperFrames and font credits)
```

Kiro Crew installs an app by plain clone and copies the files, with no build step. So
`ui/dist/` is committed and must never be in `.gitignore` (KiroCrewApps readiness rule R1).

### Manifest highlights

- `ui.entry` `dist/index.mjs`, one page at `/apps/motioncut`, plus
  `contributes.panelTabs` with a `Video` tab (`dist/panel.mjs`).
- `backend.hooks.routes` for the page's API, like PPTX Maker. This runs inside the gateway, so
  it can use the gateway's verified downloader, and it works on Windows. Anything slow runs off
  the event loop.
- `permissions`:
  - `api`: only the app's own routes
  - `storage: true`
  - `network: true`, for the setup downloads and ElevenLabs only
- `credentialMasks`: `["secrets/"]`. The ElevenLabs key lives in that folder, hidden from every
  agent shell, tool server and other app.
- `dependencies.optionalCommands`: `ffmpeg`, `ffprobe`, `node`.
- `platform.os`: `macos`, `windows`, `linux`.
- No `setup.onInstall`, `onEnable` or other lifecycle scripts. Kiro Crew runs those through
  `/bin/bash`, which native Windows does not have, so all setup happens in the app's own routes
  behind the setup card's buttons.
- Store fields: `iconPath`, the hero images, `screenshots`, `highlights`, `useCases`, `tags`
  (`video`, `infographics`, `motion-graphics`, `explainer`), `minKiroCrewVersion`.

### Engine install

- **HyperFrames:** `npm ci` from the committed `engine/package-lock.json` into
  `<app data>/engine/`. The lockfile's integrity hashes check every package. It runs with
  `--ignore-scripts` and `PUPPETEER_SKIP_DOWNLOAD=1`, so the browser is handled separately
  by the Browser row. Updating HyperFrames is a lockfile change in a new app version.
- **FFmpeg and ffprobe:** a static build per platform, fetched through the gateway's
  `asset_downloader.download_to(path, url, sha256=…)`, unpacked into `<app data>/bin/`. URLs and
  hashes are pinned in `backend/engine_pins.py`.
  - Candidates to confirm in phase 0: BtbN/FFmpeg-Builds GitHub releases (Linux and Windows) and
    a signed macOS build for arm64 and x64.
  - Needs a GPL build for libx264. It is downloaded at runtime, never committed.
- **Every HyperFrames run** gets a minimal environment, carried over from Polly's wrapper:
  - telemetry and update checks off: `HYPERFRAMES_NO_TELEMETRY=1`, `DO_NOT_TRACK=1`,
    `HYPERFRAMES_NO_UPDATE_CHECK=1`
  - tools pointed at the app's copies: `HYPERFRAMES_FFMPEG_PATH`, `HYPERFRAMES_FFPROBE_PATH`,
    `HYPERFRAMES_BROWSER_PATH`
  - its own config and cache folders under app data
  - no keys from the gateway's environment
  - renders use `--refuse-outside-files`
  - its own process group, so Cancel stops everything it started

### Projects on disk

```
<projects folder>/<project-id>/
  project.json      title, ratio, style id, chat key, status
  brief.md  storyboard.md
  index.html  compositions/*.html  assets/  audio/
  notes.json
  jobs/<id>.json    render progress, written by the render process
  renders/<n>.mp4 + <n>.report.json
```

The projects folder defaults to `<app data>/projects`. Settings can move it to a folder the user
picks, like PPTX Maker's output directory.

The page (through the backend routes) and the agents (through the MCP server) never talk to each
other directly. Both read and write the same project files.

### Jobs

All slow work runs in **one job runner inside the app's backend** (the in-gateway routes start
it when the app is enabled and stop it on disable). This covers render, narrate, music, sound
effects, style analysis and engine installs. One place runs them for two reasons:

- **Keys.** Kiro Crew runs MCP servers in its sandbox, and the sandbox hides the masked
  `secrets/` folder. Only the backend can read the ElevenLabs key.
- **Processes.** Starting, cancelling and cleaning up child processes needs per-OS code. It is
  written once (see Cross-OS).

How a job flows:

1. The page or an agent tool writes `jobs/<id>.request.json` in the project.
2. The runner picks it up, runs it, and writes progress and the result to `jobs/<id>.json`.
3. Cancel is a `jobs/<id>.cancel` file, which the runner watches.
4. At most one render runs at a time per machine; other jobs queue behind it.

The page polls job files only while it is visible.

### Keys

- The ElevenLabs key is written by the backend to `<app data>/secrets/elevenlabs.json`. That
  directory is listed in `credentialMasks`, so Kiro Crew hides it from every sandboxed process
  and from the agents' file tools.
- Only the backend reads it, when a narrate, music or sound-effects job runs.
- Kiro Crew has no defined way for an app to read Settings → Secrets (`manifest-reference.md`,
  "How an app may receive a vault secret is not defined"), so the app keeps its own. If Kiro Crew
  adds one, the app switches to it.

### Cross-OS

One codebase, the same behaviour on macOS (arm64, x64), Windows (x64, arm64) and Linux (x64,
arm64). HyperFrames itself supports all three and has recent Windows fixes in its changelog.

| Area | How |
| --- | --- |
| Paths | `pathlib` everywhere. No shell strings, no `/` joins, no `~`. Unicode and spaces in folder names tested. |
| Running Node | Spawn `node` (`node.exe`) with the HyperFrames JS entry from `<app data>/engine`, never `npx` or `.cmd` shims, which behave differently on Windows. Node is found through Kiro Crew's own lookup (nvm, fnm, Volta, nvm-windows, standalone installs). |
| FFmpeg | Six pinned builds (macOS arm64/x64, Windows x64/arm64, Linux x64/arm64), each with its own URL and SHA-256 in `engine_pins.py`. Unpacked with checked archive members. |
| Browser | Looks for Chrome or Chromium in each OS's usual places, then falls back to `hyperframes browser ensure`. Microsoft Edge is tried on Windows only if phase 0 shows HyperFrames renders correctly with it. |
| Cancel | macOS and Linux: new session plus `killpg`. Windows: new process group plus a Job Object, or `taskkill /T /F` as the fallback, so Chrome and FFmpeg children always stop. |
| Files in use | Windows will not delete or replace a file another program has open, such as a render in the player. Renders write to a temporary name and rename. Deletes retry briefly, then tell the user which file is busy. |
| Fonts and text | Every font is bundled and loaded with `@font-face`, never taken from the system, so a frame looks identical on every OS. |
| Line endings | `.gitattributes` keeps HTML, JSON and Markdown as LF so hashes and diffs match across OSes. |
| CI | GitHub Actions on Windows x64, macOS arm64, an Intel macOS runner (while GitHub still offers one), Linux x64 and Linux arm64. Each runs the unit tests plus one real install-and-render of a 3-second sample, and compares its frames against a stored reference. |

### Preview serving

`<hyperframes-player>` loads the composition from a URL. The backend serves each project's files
read-only under `/apps/motioncut/api/projects/<id>/files/…`. Phase 0 confirms this works
through the gateway's app proxy, auth cookies included. The fallback is `backend.webOrigin`,
which gives the app its own origin for framed pages.

### What carries over from Polly

- The HyperFrames wrapper: progress parsing, refusals with a plain reason, and cancel by process
  group.
- The render checks: frozen stretches via FFmpeg `freezedetect`, and silent or clipped audio.
- Editor ideas: notes pinned to a moment and a spot and sent together, the per-element timeline,
  and the render report.

These are copied and adapted into the new repo, not shared code.

## Build phases

Every phase is finished only when it works on macOS, Windows and Linux: CI green on all
runners, and a hand check on a real Mac and a real Windows PC.

0. **Spike (a few days).** On a Mac and a Windows PC, each running Kiro Crew with a local
   install of a bare app, confirm:
   - a hooks route answers, and a job-runner thread starts and stops with the app
   - an agent file's stdio MCP server starts, and `autoApprove` behaves
   - a `credentialMasks` folder is hidden from the MCP server but readable by the backend
   - the player loads a composition through the app proxy
   - Node 22+ is found
   - FFmpeg URLs and hashes are chosen for all six targets
   - a sample renders from `<app data>/engine` with the pinned FFmpeg and the system browser, and
     cancel stops every child process on both OSes
   - `measure`, `beats`, `tts` and `transcribe --engine whisper` need no sign-in
   - one ElevenLabs narration with timestamps and one music track come back from a test key
   - Linux is covered by CI from here on
1. **Engine and setup card.** The rows, the downloads, the "Ready" line, the CI matrix, and a
   hard-coded sample project that renders on every OS.
2. **Agents, MCP tools, Guided and Quick.** Projects home and project creation, the job runner,
   and the check → snapshot → fix loop.
3. **Editor.** Preview, scenes, inspector with variables, timeline with hand edits, notes and
   Send to agent, the render queue and reports.
4. **Voice, music and sound.** Settings → Voice and music, the ElevenLabs key and Test, narration
   with word timings and captions, the music library and beats, ElevenLabs music and sound
   effects, local Kokoro voices, and the cache.
5. **Styles and blocks.** The 12 built-ins with samples, the gallery, applying a style, and the
   block library.
6. **Learn a style and make your own.** Analysis, the stylist flow, the sample comparison, the
   token editor.
7. **Side-panel tab, store readiness, listing.**
   - README to the `KiroCrewCaptain/kirocrew-app-template` standard: what it is, 3 use cases with
     screenshots, a screen recording, how to use, trust note.
   - Icon and heroes.
   - KiroCrewApps readiness rules R1–R5 checked against a fresh clone.
   - A version tag.
   - Then the two-field entry in `catalog/official-registry.json` with one category (likely
     `productivity`), and a pull request.

## Checked (2026-11-22 and 23, from the repos and docs)

- **The app catalog (`KiroCrewApps`) holds data only.** App code lives in each app's own repo;
  an entry is `name` + `source {type: git, url, ref}` + one category. A git entry may also name a
  `subdir`. Display copy is taken from the app's `app.json` at publish time.
- **Kiro Crew needs a trust grant before any non-built-in app's code runs.** The App Store asks
  for it at enable. The README must tell users.
- **Kiro Crew's FFmpeg can't render video.** The bundled FFmpeg (`scripts/build-ffmpeg.sh`)
  enables audio demuxers and decoders only.
- **The dashboard runs React 18.** `@hyperframes/studio` needs React 19 and a studio server, so
  the full HyperFrames editor is not embedded. `@hyperframes/player` (a web component) and
  `@hyperframes/sdk` (headless) have no React dependency.
- **HyperFrames needs Node 22 or newer.**
  - It finds FFmpeg via `HYPERFRAMES_FFMPEG_PATH`, then PATH, then well-known folders.
  - `render` supports mp4, mov, webm, gif and PNG sequences.
  - `tts` is local Kokoro-82M.
  - `transcribe` defaults to local Parakeet or Whisper. Its `heygen` engine is billed and is
    never used here.
- **HyperFrames' `measure` subcommands showed no plan check in the source.** These are cuts,
  events, look, ink, curve, frames and probe. Phase 0 confirms it on a machine that is not signed
  in.

- **Apps cannot read Kiro Crew's Settings → Secrets.** `manifest-reference.md` says no path
  hands an app a vault secret. `credentialMasks` hides files in an app's data folder from every
  sandboxed process, MCP servers included, while the app's own backend still reads them.
- **ElevenLabs** has text-to-speech with character timestamps
  (`/v1/text-to-speech/{voice_id}/with-timestamps`), a music model (`music_v2`) and a
  sound-effects model. Music commercial-use rights depend on the user's plan.
- **HyperFrames on Windows:** its browser manager handles Windows Chrome paths and headless-shell
  downloads for win64, and its changelog has recent Windows render fixes.

## Open questions

- **Sample clips in the repo.** Commit the twelve 5-second samples at 720p (about 6 to 10 MB in
  total) so the gallery works before the engine is installed, or render them on first run.
  Committing is the current lean.

## Settled (2026-11-23)

- **Name:** Motioncut.
- **Windows:** from day one, with macOS and Linux (see Cross-OS).
- **Narration and music:** in v1, with Local and ElevenLabs providers (see Voice, music and
  sound).
- **Agent file changes:** only through the app's own `file_write` and `file_edit` tools.
- **Fonts:** bundled OFL fonts only.
- **Music without ElevenLabs:** a bundled CC0 library plus the user's own files.
