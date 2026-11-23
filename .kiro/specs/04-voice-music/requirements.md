# Requirements Document

## Introduction

Build phase 4 of `docs/PLAN.md`: voice, music and sound. Settings → Voice and music, the ElevenLabs key and Test, narration with word timings and captions, the music library and beats, ElevenLabs music and sound effects, local Kokoro voices, and the cache. Builds on `02-agents-mcp-jobs` (job runner, tool stubs) and `03-editor` (timeline waveform and beat slots).

The Settings screen is built by `00-ui-design-system`. Corrected by `PLAN-REVIEW.md` (#6, #11, #19). ElevenLabs and local-model facts are marked **(verify in task 1)**.

**Out of scope:** providers other than Local and ElevenLabs (the interface allows them later); music made by learned styles (06).

**Terms.**
- Provider: Local or ElevenLabs, chosen per job (narration, music, sound effects).
- Local: Kokoro voices via `hyperframes tts`, the bundled CC0 music and sound library, the user's own files, and local Whisper or Parakeet captions.
- Word timings: start and end time of each spoken word.
- Cache: results keyed by a hash of (provider, voice, settings, text or prompt).

## Requirements

### 1. Settings → Voice and music

0. Routes SHALL live in `VOICE_ROUTES` under `/api/apps/motioncut/settings/…` (`/config` is taken by the gateway). Key save, Test and every mutating route SHALL call `ctx.require_owner`, scrub and audit.

1. Settings SHALL offer per job: Narration (Local voices · ElevenLabs · Off), Music (Library · ElevenLabs · Off), Sound effects (Library · ElevenLabs · Off).
2. The ElevenLabs key SHALL be a password field with **Test**. Test SHALL call the account endpoint and show the plan name and characters left.
3. Default voice SHALL list the provider's voices with a play button, plus speed and stability sliders for ElevenLabs.
4. A plain line under Music SHALL say: "What you may do with generated music depends on your ElevenLabs plan."

### 2. Key safety

1. The key SHALL be written only by the backend to `<app data>/secrets/elevenlabs.json`, under the `credentialMasks` folder.
2. The key SHALL never be shown again, sent to an agent, written into a project, or logged.
3. Only the backend SHALL read it, when a narrate, music or sound job runs. **(verify in task 1: masked folder hidden from the tool server, readable by the backend)**
4. Below App Kit level 10, `credentialMasks` hides files from the sandbox but not from agents' file tools. WHEN `ctx.sdk_level < 10`, THEN the app SHALL keep the key in the backend's memory only, never write it to disk, and tell the owner to paste it again after a restart. **(verify in task 1: this Mac reports level 9)**
5. No prompt or skill SHALL spell the key file's path.

### 3. Narration

1. `narrate(project, scene, text, voice)` SHALL make speech for one scene from the chosen provider, saved in the project's `audio/` with word timings.
2. ElevenLabs narration SHALL use text-to-speech with timestamps (`POST /v1/text-to-speech/{voice_id}/with-timestamps`) and turn character timings into word timings. **(verify in task 1: response shape with a test key)**
3. Local narration SHALL use `hyperframes tts` with Kokoro, then local transcribe for word timings. `tts` needs no sign-in, but needs `HYPERFRAMES_PYTHON` pointing at a Python 3.10+ venv with `kokoro-onnx` and `soundfile` (spike: kokoro-onnx 0.6.1; first run 96 s with the model download).
4. Changing one line SHALL re-voice one scene only.
5. Before narrating a whole video, the agent SHALL state the character count.
6. With narration Off, a video SHALL be music, on-screen text and captions only.

### 4. Captions

1. Captions SHALL come from word timings: ElevenLabs' own, or local `hyperframes transcribe --engine whisper`. **(verify in task 1: works offline once the model is in)**
2. The `heygen` transcribe engine SHALL never be used.

### 5. Music and sound

1. `music_pick(project, mood, tempo, length)` SHALL pick from the bundled library (8 to 10 CC0 tracks with a tags file) or the user's own music folder.
2. `hyperframes beats <dir> --json` SHALL mark beats; it works on a project, not a bare file, so the music SHALL be an `<audio>` clip in the composition; it writes `beats/<audio>.json`. The timeline SHALL show the beat grid.
3. `music_make(project, prompt, length)` SHALL make a track with the current ElevenLabs music model and SHALL ask first. **(verify in task 1: model name `music_v2`)**
4. `sfx_make(project, prompt, length)` SHALL use ElevenLabs sound effects when on, or the bundled CC0 set when off.

### 6. Cost care

1. Every result SHALL be cached by its hash. Re-render or undo SHALL never pay twice.
2. A failed request SHALL be retried at most once.
3. Calls SHALL run only in the backend's job runner.

### 7. Providers

1. The backend SHALL have one small interface per job: `speak(text, voice) → audio + word times`, `compose(prompt, length) → audio`, `effect(prompt, length) → audio`.
2. Local and ElevenLabs SHALL be the first two, in `backend/providers/`.

### 8. Setup rows

1. The setup card's Local voices row SHALL, on click, create the Kokoro venv in app data (with Kiro Crew's runtime Python or uv) and download the model, with size and progress. **(verify in task 1: which Python or uv the app may use)**
2. The Captions row SHALL install whisper-cpp and its model on click. `transcribe` SHALL run with `--no-runtime-install` afterwards. **(verify in task 1: transcribe was not run by the spike)**

### 9. Done

1. The phase SHALL be done when CI is green and a narrated video with captions and music renders on this Mac with Local. The ElevenLabs run needs the owner's key and spends credits, so it SHALL wait for the owner's go-ahead. CI SHALL use a recorded fake.
