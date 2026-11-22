# Implementation Plan: 04-voice-music

## Overview

Needs `02-agents-mcp-jobs` and `03-editor` finished. Languages: Python (`backend/`), TypeScript (`ui/`).

## Tasks

- [~] 1. Read and confirm (done by hand without a key; the ElevenLabs and transcribe runs wait for the owner)
  - Read the Phase 0 spike findings; copy answers into `design.md` ("Confirmed")
  - With the owner's go-ahead and key: account, voices, TTS with timestamps, one music track, one sound effect
  - By hand: `hyperframes tts`, `transcribe --engine whisper` offline, model sizes
  - _Requirements: 2.3, 3.2, 3.3, 4.1, 5.3_

- [ ] 2. Settings and key
  - [x] 2.1 `settings.py` per-job provider choice
    - _Requirements: 1.1_
  - [x] 2.2 `secrets_store.py` and key routes; test key never in responses or logs
    - _Requirements: 2.1, 2.2_
  - [x] 2.3 Refuse key save below SDK level 10; health line; test
    - _Requirements: 2.4, 2.5_

- [ ] 3. Providers
  - [x] 3.1 `providers/base.py` protocols
    - _Requirements: 7.1_
  - [x] 3.2 `providers/local.py`: Kokoro speak, library pick, local sfx
    - _Requirements: 3.3, 5.1, 5.4_
  - [x] 3.3 `providers/elevenlabs.py`: speak with timestamps, compose, effect, account (not tested live)
    - _Requirements: 3.2, 5.3, 5.4, 1.2_
  - [x] 3.4 `cache.py` and retry-once
    - _Requirements: 6.1, 6.2_

- [ ] 4. Timings and captions
  - [x] 4.1 `timings.py` char to word; tests
    - _Requirements: 3.2_
  - [x] 4.2 Local transcribe for Kokoro audio; captions track (not run: needs whisper-cpp)
    - _Requirements: 4.1, 4.2_

- [ ] 5. Tools and jobs
  - [x] 5.1 Replace stubs: `voice_list`, `narrate`, `music_pick`, `music_make` (asks first), `sfx_make`
    - _Requirements: 3.1, 5.1, 5.3, 5.4, 6.3_
  - [x] 5.2 Per-scene narration; character count before a whole video
    - _Requirements: 3.4, 3.5_
  - [x] 5.3 Beats via `hyperframes beats` into project
    - _Requirements: 5.2_

- [ ] 6. Library
  - [~] 6.1 8 to 10 CC0 tracks and an sfx pack with `tags.json`; credits in `NOTICE` (sfx pack done, synthesized by `scripts/make_sfx.py`; music tracks later)
    - _Requirements: 5.1_
  - [x] 6.2 User music folder setting
    - _Requirements: 5.1_

- [ ] 7. Screen contract (screens built in spec 00). UI: after spec 00
  - [x] 7.1 (routes; screen UI: after spec 00) `VOICE_ROUTES` under `/settings/…`, owner gate, scrub, audit
    - _Requirements: 1.0, 1.1, 1.2, 1.3, 1.4_
  - [x] 7.2 (`GET /projects/{project_id}/audio`; timeline UI: after spec 00) Waveform and beat data routes for the timeline
    - _Requirements: 5.2_
  - [ ] 7.3 Setup row states for Local voices and Captions (later: needs the Python/uv check of task 1; UI: after spec 00)
    - _Requirements: 8.1_

- [ ] 8. Checks
  - [x] 8.1 `ruff check backend tests && mypy backend && python -m pytest`
  - [ ] 8.2 CI green
  - [ ] 8.3 Manual on this Mac: narrated video with captions and music with Local; ElevenLabs run after the owner's go-ahead; re-render costs nothing
    - _Requirements: 9.1, 6.1_
