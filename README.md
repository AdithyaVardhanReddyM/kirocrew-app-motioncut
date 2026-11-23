# Motioncut

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.png">
  <img alt="Motioncut: videos made in chat, fixed by hand" src="assets/hero-light.png">
</picture>

A Kiro Crew app for explainer, data story and product videos. You describe a
video in chat, watch it get built, fix it by hand, and render an MP4 on your own
machine. It runs on [HyperFrames](https://github.com/heygen-com/hyperframes)
(Apache 2.0).

**Status: early, not tested end to end yet.** Every screen is built and talks
to the app's backend, and the backend and agents have unit tests. But no one has
installed the app in Kiro Crew and made a video from start to finish yet. Read
[What is not tested yet](#what-is-not-tested-yet) before you install it.

## What it is

When you turn the app on, you get:

- A **Motioncut** page in the sidebar, with a setup card, your projects, the
  built-in styles, and an editor for each video.
- Four agents:
  - **Motioncut Director** (Guided) interviews you, then writes a brief and a
    storyboard.
  - **Motioncut Quick** makes a first cut from text, a link or numbers.
  - **Motioncut Composer** builds the scenes for the other two.
  - **Motioncut Stylist** learns a style from a video you give it.
- A **Video** tab in the chat side panel. It shows the chat's video, its scenes,
  **Render MP4** and **Send notes**.
- A **Voice and music** page for narration, music and sound effects.

**Get started:** install Motioncut from the App Store, trust it, turn it on,
then open the Motioncut page and finish the setup card.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/home-dark.png">
  <img alt="The Motioncut page: a Ready line, Start a video with Guided, Quick and Learn a style, and four project cards" src="assets/screenshots/home-light.png">
</picture>

## The problem it solves

You want a short explainer or a moving chart, but video tools take hours to
learn, and chat tools give you a file you can't fix. Motioncut builds the video
from your words as plain web scenes. You can see each scene, change its words
and timing, leave notes for the agent, and render again.

## Top 3 use cases

### 1. Show how a product feature works

Click **Guided** and tell the Director what the feature does and who it's for.
It asks a few questions, writes a storyboard, and builds the scenes, for example
in the **Product Walkthrough** style. Then fix anything by hand in the editor.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/editor-dark.png">
  <img alt="The editor: scenes on the left, the video in the middle with a note pin, the picked scene's words and timing on the right, and the timeline below" src="assets/screenshots/editor-light.png">
</picture>

### 2. Turn a few numbers into a data story

Click **Quick** and paste in some numbers, like a quarter's revenue. Quick
picks the **Data Story** style and builds a first cut with charts that count
up. You can follow it in the chat's **Video** tab without leaving the chat.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/panel-dark.png">
  <img alt="The Video tab beside a chat: the video, its four scenes, Render MP4 and Send 2 notes" src="assets/screenshots/panel-light.png" width="320">
</picture>

### 3. Copy the look of a video you like

Click **Learn a style** and choose a short video. Motioncut measures its
colours, cuts and tempo and turns them into a draft style. You see it next to
your video, change what you like, and save it as your own style.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/learn-dark.png">
  <img alt="Learn a style: your video with its measured shots and colours, the draft style playing beside it, and controls for colours, font, shot length, energy and ease" src="assets/screenshots/learn-light.png">
</picture>

## Watch it

There's no walkthrough recording yet. It will be made from a real install once
the app has been tested end to end.

## Install

1. In Kiro Crew, open **App Store** and find **Motioncut**. It isn't listed
   yet; the listing will be requested after owner testing.
2. Click **Install**.
3. When Kiro Crew asks, **trust** the app. Motioncut has a Python backend, so
   it can't run until you trust it. Without trust you'll see
   `app_execution_denied`, and none of its agents or pages work. You can also
   allow it later in **Settings → Security → Third-party apps**.
4. Turn the app on.

## First run

Open the **Motioncut** page. The **Set up Motioncut** card checks what video
rendering needs and offers to fix each item:

| Row | What it does |
| --- | --- |
| Video engine | Installs the pinned HyperFrames engine (about 60 MB) into the app's data folder |
| FFmpeg | Uses an FFmpeg already on your computer (**Use system FFmpeg**), or downloads a pinned build |
| Browser | Uses Chrome or Chromium if you have it. Otherwise **Install browser** fetches one |
| Node | Checks that Node.js is installed. You install Node yourself |

Below those are three optional rows: **Voice and music** (it points you to
Settings), and **Local voices** and **Captions**, which both say *Coming soon*.
Once the four main rows are done, the card folds into a **Ready** line that
shows the engine and FFmpeg versions.

## How to use it

1. On the Motioncut page, under **Start a video**, click **Guided** or
   **Quick**. A chat opens on that agent.
2. Describe your video in the chat and approve the tool calls the agent asks
   for.
3. Open the **Video** tab in the chat side panel to watch the scenes appear. If
   the tab says *No video in this chat yet* and lists recent videos, click
   **Show here** next to the one this chat is building. Kiro Crew doesn't yet
   let the app tie a new chat to its project by itself.
4. To fix things by hand, open the project from the Motioncut page. In the
   editor:
   - **Scenes** lists the scenes. **Files** holds your pictures, clips and
     sounds; drop files there and click **Use in video**.
   - Click something in the video to pick it. The **Element** tab shows its
     words and timing, and **Ask the agent** sends a question about exactly
     that part. The **Style** tab changes colours, fonts and motion for the
     whole video.
   - The **Timeline** lets you trim, **Split**, **Delete** and **Undo**.
   - Use the comment and draw tools to leave a note on the video, then click
     **Send notes** so the agent fixes them.
5. Click **Render**. Pick a format (MP4, WebM, GIF or PNG), a quality (Draft,
   Standard or High) and a frame rate. The render queue shows its progress and
   checks, plus **Download** and **Show in folder** when it's done.

Kiro Crew asks you to approve every tool call any app makes, so Motioncut's
calls ask too.

## Voice and music (optional)

Click **Voice and music** at the top of the Motioncut page.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/screenshots/settings-dark.png">
  <img alt="Voice and music settings: narration voice, default voice and speed, music and sound effect sources, your music folder, and the ElevenLabs key" src="assets/screenshots/settings-light.png">
</picture>

- **ElevenLabs** does narration, music and sound effects with your own key and
  plan. Paste the key under **ElevenLabs** and click **Check and save**.
- **Narration starts Off**, so new videos use on-screen text and music only. To
  add a voice, paste your ElevenLabs key and pick **ElevenLabs** under **Voice
  from**.
- **Local voices** run on your computer, but the app doesn't install them yet
  (the setup card and Settings both say *Coming soon*).
- **Library** sound effects work offline: eight short sounds come with the app.
  The music library has no tracks yet. Add your own under **Your music folder**,
  or use ElevenLabs.
- **Captions** that follow the spoken words are coming soon.

On Kiro Crew versions that can't hide key files from agents yet, Motioncut keeps
the key in memory only and never writes it to disk. If that applies to you, you
need to paste the key again after Kiro Crew restarts. Settings tells you when
this is the case.

## Settings & data

| What | Where |
| --- | --- |
| Projects, renders, notes | `~/.kiro/crew/apps/motioncut/data/projects/` |
| Your saved styles | `~/.kiro/crew/apps/motioncut/data/styles/` |
| Engine, FFmpeg, runs | `~/.kiro/crew/apps/motioncut/data/engine/`, `bin/`, `runs/` |
| ElevenLabs key | In memory only on current Kiro Crew. On newer versions it's saved to `~/.kiro/crew/apps/motioncut/data/secrets/elevenlabs.json`, which is hidden from agents |

**What leaves your computer:**

- During setup, downloads come from the npm registry. FFmpeg comes from GitHub
  (Windows, Linux) or osxexperts.net (macOS), and each FFmpeg file is checked
  against a pinned SHA-256.
- Only if you add an ElevenLabs key: your narration text and sound prompts go to
  `api.elevenlabs.io`.
- Nothing else. Videos are built and rendered on your computer.

**Turn off and uninstall:** turning the app off stops it and keeps your data.
Uninstalling also keeps the `data/` folder by default, so your projects are
still there if you reinstall. Delete that folder to remove everything.

## What is not tested yet

- **The whole app inside Kiro Crew.** No one has installed it from a clone,
  trusted it and made a video from start to finish. The screenshots above come
  from a local test page that runs the real screens on sample data, and the
  editor and Video tab previews in them play a real HyperFrames video.
- **The Video tab in a live chat**, including **Show here**.
- **Settings and Learn a style against a live install.** Each screen follows
  its backend route contract and the routes have tests, but nothing has run
  together yet.
- **Windows and Linux.** They're listed in `app.json`, but only macOS has been
  tried.
- **Rendering in CI.** CI runs lint, type checks and unit tests only, and
  doesn't render a video.
- **ElevenLabs.** The calls are tested against fake responses only, not the
  live service.
- **macOS FFmpeg updates.** The macOS FFmpeg URLs carry no version number. If
  osxexperts.net ships a new build, the pinned SHA-256 stops matching and the
  FFmpeg row fails until a new app version comes out. When a system FFmpeg is
  found, **Use system FFmpeg** is offered first.

## Troubleshooting / FAQ

- **The page says `app_execution_denied`.** You haven't trusted the app yet.
  Trust it when you turn it on, or allow it in **Settings → Security →
  Third-party apps**.
- **A setup row stays red.** Click its button again. For FFmpeg, you can install
  FFmpeg yourself and pick **Use system FFmpeg**.
- **The Video tab says there's no video in this chat.** Click **Show here** next
  to the project this chat is building.
- **The ElevenLabs key is gone after a restart.** Your Kiro Crew keeps the key in
  memory only. Paste it again in **Voice and music**.
- **The chat keeps asking me to approve tools.** That's expected. Kiro Crew asks
  about every tool call an app makes.

## Development

```
pip install -r tests/requirements.txt
ruff check backend tests && mypy backend && python -m pytest
cd ui && npm ci && npm run typecheck && npm test && npm run build
```

`ui/dist/` is committed on purpose: Kiro Crew installs apps by plain clone with
no build step. `tests/test_readiness.py` checks the KiroCrewApps readiness rules
R1 to R5 and the store fields.

`npm run dev` in `ui/` serves the local test page at `http://localhost:5178/`.
It runs the real screens against a fake host and sample data (`?s=home`,
`editor`, `settings`, `learn`, `panel`, with `&t=dark` for dark mode). The
editor preview plays a real HyperFrames player, so set `MC_ENGINE` to an
installed engine folder. The README screenshots come from this page at
1440×900 (the Video tab at 420×760).

Store art is made by `assets/icon-source/make_store_art.py` (needs Pillow).
Specs live in `.kiro/specs/` and the plan in `docs/PLAN.md`.

## License

Apache-2.0. See `LICENSE` and `NOTICE`.
