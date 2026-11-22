# Motioncut

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.png">
  <img alt="Motioncut: videos made in chat, fixed by hand" src="assets/hero-light.png">
</picture>

A Kiro Crew app for explainer, data story and product videos. You describe a
video in chat, watch it get built, fix it by hand, and render an MP4 on your own
machine. It runs on [HyperFrames](https://github.com/heygen-com/hyperframes)
(Apache 2.0).

**Status: early, not tested end to end yet.** The backend, the agents and the
first screens are built. Some screens are still being built, and the app has not
been installed and run as a whole inside Kiro Crew. See
[What is not tested yet](#what-is-not-tested-yet) before you install it.

## What it is

Once the app is on, you get:

- A **Motioncut** page in the sidebar: a setup card, your projects, the
  built-in styles, and an editor for each video.
- Four agents: **Motioncut Director** (Guided: interviews you, writes a brief
  and a storyboard), **Motioncut Quick** (a first cut from text, a link or
  numbers), **Motioncut Composer** (builds scenes for the other two) and
  **Motioncut Stylist** (learns a style from a video you give it).
- A **Video** tab in the chat side panel: the chat's video preview, its
  scenes, Render and Send notes.
- **Voice and music** settings (Local voices or your own ElevenLabs key) and
  **Learn a style** (drop a video, tune the draft, save it).

**Get started:** install Motioncut from the App Store, trust it, turn it on,
then open the Motioncut page and finish the setup card.

## The problem it solves

You want a short explainer or a chart that moves, but video tools take hours to
learn. Chat tools give you a file you cannot fix. Motioncut builds the video
from your words as plain HTML scenes. You can see each scene, change its text and
timing, leave notes for the agent, and render again.

## Top 3 use cases

### 1. Show how a product feature works

Tell the Director what the feature does and who it is for. It asks a few
questions, writes a storyboard, and builds the scenes in the **Product
Walkthrough** style.

![Home: start a video, your projects and the built-in styles](assets/screenshots/home-light.png)

### 2. Turn a few numbers into a data story

Paste the numbers into a Quick chat, for example a quarter's revenue. Quick
picks the **Data Story** style and builds a first cut with charts that count up.

![The editor: scenes, live preview, inspector and timeline](assets/screenshots/editor-light.png)

![Settings: voice and music, with your own ElevenLabs key](assets/screenshots/settings-light.png)

### 3. Copy the look of a video you like

Give the Stylist a short video. It measures the colours, type and pacing, shows
its draft beside your video, and saves it as your own style.

![Learn a style: your video beside the draft style, with the token editor](assets/screenshots/learn-light.png)

## Watch it

<!-- TODO(recording): a walkthrough GIF and MP4, made after owner testing. -->

No recording yet.

## Install

1. In Kiro Crew, open **App Store** and find **Motioncut**.
   (Not listed yet: the listing is requested after owner testing.)
2. Click **Install**.
3. When Kiro Crew asks, **trust** the app. Motioncut has a Python backend, so it
   cannot run until it is trusted. Without trust you see `app_execution_denied`
   and none of its agents or pages work. You can also allow it in
   **Settings → Security → Third-party apps**.
4. Turn the app on.

## First run

Open the **Motioncut** page. The setup card checks four things and offers to fix
each one:

| Row | What it does |
| --- | --- |
| HyperFrames | Installs the pinned engine with `npm ci` into the app's data folder |
| FFmpeg | Uses an FFmpeg already on your machine, or downloads a pinned build |
| Browser | Uses Chrome or Chromium already installed, else fetches one |
| Sample | Renders a 3 second test video |

Node.js must already be installed. When every row is green, the page shows
**Ready**.

## How to use it

1. On the Motioncut page, click **Guided** or **Quick**.
2. Describe your video in the chat that opens.
3. Watch the scenes appear in the project's editor.
4. Change text, timing or scene order in the editor, or leave a note on a scene.
5. Click **Send to agent** so the agent fixes your notes.
6. Click **Render** and pick a quality. The MP4 shows in the render queue.

The editor screens are still being wired to the backend, so steps 3 to 6 may not
work yet in this version.

Every Motioncut tool call in chat asks for your approval. Kiro Crew does this for
every app's tools.

## Voice and music (optional)

Narration, captions, music and sound effects use ElevenLabs with your own key.
The Settings screen for the key is still being built. Without a key, videos have
no voice and no generated music; a few bundled sound effects still work.

## Settings & data

| What | Where |
| --- | --- |
| Projects, renders, notes | `~/.kiro/crew/apps/motioncut/data/projects/` |
| Your saved styles | `~/.kiro/crew/apps/motioncut/data/styles/` |
| Engine, FFmpeg, runs | `~/.kiro/crew/apps/motioncut/data/engine/`, `bin/`, `runs/` |
| ElevenLabs key | `~/.kiro/crew/apps/motioncut/data/secrets/elevenlabs.json` (masked from agents) |

**What leaves your machine:**

- During setup: downloads from the npm registry, and FFmpeg from GitHub
  (Windows, Linux) or osxexperts.net (macOS). Each FFmpeg file is checked against
  a pinned SHA-256.
- Only when you add an ElevenLabs key: the narration text and sound prompts go to
  `api.elevenlabs.io`.
- Nothing else. Videos are built and rendered on your machine.

**Disable and uninstall:** turning the app off stops it and keeps your data.
Uninstall keeps the `data/` folder by default, so projects survive a reinstall.
Delete that folder to remove everything.

## What is not tested yet

- **The whole app inside Kiro Crew.** No one has installed it from a clone,
  trusted it and made a video end to end. The screens were checked only in a
  local test page with sample data; the screenshots above come from that page.
- **The Video side-panel tab inside a live chat.** Built and checked only in
  the local test page.
- **Settings and Learn a style against the real backend.** Each screen follows
  its route contract, but was not run against a live install.
- **Windows and Linux.** Declared in `app.json`, but only macOS was checked, and
  only from a worker session.
- **Rendering in CI.** CI runs lint, types and unit tests only. No video is
  rendered there.
- **ElevenLabs.** The calls are covered by fake responses only, not the live API.
- **The chat link.** The Video tab finds a project by the chat's
  `useAppInfo().session.sessionKey`, and Home stores the `createChat` key. That
  these are the same value is not checked in a live host.
- macOS FFmpeg URLs carry no version. When osxexperts.net ships a new build, the
  pinned SHA-256 stops matching and the FFmpeg row fails until a new app version.
  **Use system FFmpeg** is offered first when one is found.

## Troubleshooting / FAQ

- **The page says `app_execution_denied`.** The app is not trusted. Trust it when
  you turn it on, or allow it in **Settings → Security → Third-party apps**.
- **A setup row stays red.** Click its fix button again. For FFmpeg, install
  FFmpeg yourself and pick **Use system FFmpeg**.
- **Chat keeps asking to approve tools.** That is expected. Kiro Crew asks for
  every app tool call.

## Development

```
pip install -r tests/requirements.txt
ruff check backend tests && mypy backend && python -m pytest
cd ui && npm ci && npm run typecheck && npm test && npm run build
```

`ui/dist/` is committed on purpose: Kiro Crew installs apps by plain clone with
no build step. `tests/test_readiness.py` checks the KiroCrewApps readiness rules
R1 to R5 and the store fields. Store art is made by
`assets/icon-source/make_store_art.py` (needs Pillow). Specs live in
`.kiro/specs/` and the plan in `docs/PLAN.md`.

## License

Apache-2.0. See `LICENSE` and `NOTICE`.
