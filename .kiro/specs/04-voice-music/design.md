# Design Document: 04-voice-music

## Overview

Tools in the sandbox only write job requests. The backend runner picks a provider per job from settings, checks the cache, calls the provider, and writes audio and timings into the project.

```
narrate / music_pick / music_make / sfx_make (tool server)
      └─▶ jobs/<id>.request.json ─▶ runner ─▶ cache hit? ─▶ copy into project
                                           └─▶ provider (local | elevenlabs) ─▶ cache ─▶ project
Settings page ─▶ routes ─▶ settings.json ; key ─▶ secrets/elevenlabs.json
```

Source: `docs/PLAN.md` ("Voice, music and sound", "Keys", "Jobs"), 2026-11-23.

**To confirm in implementation (task 1):** ElevenLabs endpoints and response shapes with a test key (account, voices, TTS with timestamps, music, sound effects); current music model name; `hyperframes tts` voice list (output and Python venv are settled by the spike); `transcribe --engine whisper` offline; model download sizes and URLs for the setup rows; `secrets/` masking. Take the Phase 0 spike's findings first.

## Confirmed

Backend built 2026-11-23 (`feat/voice-backend`). Checked by hand with HyperFrames 0.9.81 (spike engine):

| Fact | Finding |
| --- | --- |
| `tts` voices | `af_heart af_nova af_sky am_adam am_michael bf_emma bf_isabella bm_george ef_dora ff_siwis jf_alpha zf_xiaobei` (from `tts --help`) |
| `tts` input | text or a `.txt` path; the backend always passes a `.txt` file so text never reads as a flag |
| `transcribe` | `-d <dir>` writes `<dir>/transcript.json` as `[{id, text, start, end}]`; `--optional` exits 0 without whisper-cpp. **Not run** |
| `beats` | v0.9.81 also takes one audio file: `beats <file> --json` prints `{ok, bpm, beatTimes}` (run on a 120 bpm click: 11 beats, bpm 120). The backend writes it to `beats/<audio path>.json` itself |
| ElevenLabs music | `POST /v1/music`, `music_length_ms` 3000-600000, models `music_v1`, `music_v2`, `music_v2_5` (API reference, 2026-11-23). Uses `music_v2_5`, `force_instrumental` |
| ElevenLabs others | account `GET /v1/user/subscription` (`tier`, `character_count`, `character_limit`); voices `GET /v1/voices`; TTS `POST /v1/text-to-speech/{voice}/with-timestamps` (`audio_base64`, `alignment.characters` + start/end seconds); sfx `POST /v1/sound-generation` (`text`, `duration_seconds` 0.5-30). From the API reference, **not tested live** (no key) |
| Kokoro venv | `<app data>/kokoro/venv` (bin/python or Scripts/python.exe) with `kokoro-onnx soundfile`. Until the setup row exists, Local narration refuses with how to make it |
| Key save | on disk at App Kit level 10+; below it (`secrets_store.MASK_LEVEL`, this Mac reports 9) the key is kept in the backend's memory only, never written, and pasted again after a restart |

Not checked: a live ElevenLabs call, `transcribe`, Local narration inside the gateway sandbox, the masked folder from the tool server.

## Screen contract (for spec 00's Settings screen and the timeline)

All under `/api/apps/motioncut`, JSON. Owner-only routes call `ctx.require_owner`, scrub and audit. No answer ever carries the key.

| Route | Body | Answer |
| --- | --- | --- |
| `GET /settings/voice` | - | `{settings, choices: {narration, music, sfx}, elevenlabs: {hasKey, canSave, reason}, musicNote}` |
| `PUT /settings/voice` (owner) | any of `narration` (local/elevenlabs/off), `music` (library/elevenlabs/off), `sfx` (library/elevenlabs/off), `localVoice`, `elevenlabsVoice`, `speed` (0.7-1.2), `stability` (0-1), `musicFolder` (absolute path) | `{settings}`; 400 `{error, code: "bad_settings"}` |
| `GET /settings/voice/voices?provider=local\|elevenlabs` | - | `{provider, default, voices: [{id, name, preview}]}`; `preview` is an ElevenLabs URL or empty (Local has none yet) |
| `POST /settings/elevenlabs/key` (owner) | `{key}` | tests the key first, then saves: `{ok, plan, charsLeft}`; below level 10 it is held in memory only (`memoryOnly`, `note` in `GET /settings/voice`); 400 `bad_key` |
| `DELETE /settings/elevenlabs/key` (owner) | - | `{ok}` |
| `POST /settings/elevenlabs/test` (owner) | - | `{ok, plan, charsLeft}` with the saved key; 400 `test_failed` |
| `GET /projects/{project_id}/audio` | - | `{narration: [{file, scene, words, cues}], music: [{file, bpm, beatTimes}], sfx: [{file, bpm, beatTimes}]}` for the waveform and beat grid |

The screen shows `elevenlabs.reason` under the key field when `canSave` is false, and `musicNote` under Music.

## Job kinds and tools

Request-file kinds in `backend/voice_jobs.py` (`FILE_KINDS`, lane `quick`): `voices`, `narrate`, `music_pick`, `music_make`, `sfx_make`. The MCP tools of the same names (`voice_list` → `voices`) write a request and wait, so provider calls and the key stay in the backend.

| Tool | Writes |
| --- | --- |
| `narrate(project, scene, text, voice?)` | `audio/narration/<scene>.mp3\|wav`, `<scene>.words.json` `{words, cues, chars, provider, voice}` |
| `music_pick(project, mood, tempo?, length?)` | `audio/music/<name>`, `beats/audio/music/<name>.json` |
| `music_make(project, prompt, length?, confirmed)` | refuses unless `confirmed: true`; same files |
| `sfx_make(project, prompt, length?)` | `audio/sfx/<name>` |

Each answer carries an `<audio class="clip">` tag for the agent to mount. Editor hook: none needed; the timeline reads `GET /projects/{project_id}/audio`.

## Layout

| Path | Job |
| --- | --- |
| `backend/providers/base.py` | `Speaker`, `Composer`, `Effects` protocols |
| `backend/providers/local.py` | Kokoro via `hyperframes tts`; library pick; local sfx |
| `backend/providers/elevenlabs.py` | HTTPS calls; key read at call time only |
| `backend/cache.py` | Hash key, store under `<app data>/cache/audio/` |
| `backend/settings.py` | Per-job provider choice, default voice, sliders |
| `backend/secrets_store.py` | Write and read `secrets/elevenlabs.json`; never returns the key to a route |
| `backend/timings.py` | Character timings to word timings; captions track |
| `music/`, `sfx/`, `music/tags.json` | CC0 library; credits in `NOTICE` |
| `backend/routes.py` (`VOICE_ROUTES`) | `/settings/voice`, `/settings/elevenlabs/key`, `/settings/elevenlabs/test` |

## Key flow

`POST /api/apps/motioncut/settings/elevenlabs/key` (owner only) writes the file and returns only `{ok, plan, charsLeft}`. `GET` never returns the key. Logs redact any `xi-api-key` header.

## Testing

pytest: cache key stability, retry-once, timings conversion with fixture JSON, secrets never in any route response or log line, provider pick per job. HTTP is faked; one opt-in test uses a real key from the environment and is skipped in CI.
