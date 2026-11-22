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

_Empty until task 1._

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
