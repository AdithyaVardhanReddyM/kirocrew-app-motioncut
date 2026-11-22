# Implementation Plan: 01-engine-setup

## Overview

Needs the Phase 0 spike item's findings. The setup card screen is built in `00-ui-design-system` (task 8); this spec ships routes and states. Languages: Python (`backend/`), TypeScript (`ui/`), YAML (CI).

## Tasks

- [x] 1. Read and confirm
  - Spike findings are in `design.md` ("Confirmed") and `docs/spike-findings.md`
  - By hand, only what is still open: strict-mode `sandboxed_spawn_argv`, a live bare-app install (hooks, `on_startup`), Edge
  - Read PPTX Maker's `backend/routes` and setup rows for the pattern
  - _Requirements: 1.4, 3.2, 4.2, 5.3, 5.4, 6.4_

- [x] 2. Backend skeleton
  - [x] 2.1 `paths.py`; `GET setup/status` in `ENGINE_ROUTES` (manifest is already frozen)
    - _Requirements: 1.3, 1.6, 8.1_
  - [x] 2.2 Install job kinds in `jobs.KINDS`; owner gate, scrub, audit on mutating routes
    - _Requirements: 1.4, 1.5_

- [x] 3. Processes
  - [x] 3.1 `procs.py`: spawn via `_host` sandbox seam (refuse if missing); own group; cancel = killpg + Chrome `--user-data-dir` backstop; Windows Job Object
    - _Requirements: 6.4, 6.5_
  - [x] 3.2 Safe replace (temp + rename) and delete with retry and busy-file message
    - _Requirements: 8.2_

- [x] 4. Engine row
  - [x] 4.1 `engine/package.json` and lockfile pinning HyperFrames (committed from the spike)
    - _Requirements: 3.1, 3.3_
  - [x] 4.2 `setup/engine.py`: `npm ci --ignore-scripts`, `PUPPETEER_SKIP_DOWNLOAD=1`, version read back
    - _Requirements: 3.1, 3.2_

- [x] 5. FFmpeg row
  - [x] 5.1 `engine_pins.py` from the spike's pins (macOS: ffmpeg + ffprobe zips; others: one archive); test every entry has URL and 64-hex hash
    - _Requirements: 4.2_
  - [x] 5.2 Download via `asset_downloader`, checked unpack, tests for bad members
    - _Requirements: 4.1, 4.3, 4.5_
  - [x] 5.3 System FFmpeg probe for libx264; "use system" route
    - _Requirements: 4.4_

- [x] 6. Browser and Node rows
  - [x] 6.1 `setup/browser.py` per-OS search, `browser ensure` fallback
    - _Requirements: 5.1, 5.2, 5.3_
  - [x] 6.2 `setup/node.py` own lookup and version check
    - _Requirements: 5.4_

- [x] 7. Runner
  - [x] 7.1 `hf_runner.py`: node + entry, minimal env with private HOME/XDG/TMPDIR, `--refuse-outside-files`; env test proves no gateway keys
    - _Requirements: 6.1, 6.2, 6.3_
  - [x] 7.1a Chrome-sandbox fallback: retry with `HYPERFRAMES_CHROME_SANDBOX=0` on the sandbox error; refuse web URLs
    - _Requirements: 6.2a_
  - [x] 7.2 Progress parse and one-line refusals, with fixture outputs
    - _Requirements: 6.5_

- [x] 8. Setup card contract
  - [x] 8.1 Document `setup/status` row shape in `design.md` for spec 00
    - _Requirements: 2.0, 2.1, 2.2, 2.3, 2.4_

- [x] 9. Sample and test render
  - [x] 9.1 `samples/hello/` 3 s composition, bundled font, local files only
    - _Requirements: 7.1, 7.2_
  - [x] 9.2 `POST setup/test-render` (the card's "Render a test" button is spec 00's)
    - _Requirements: 7.1_

- [ ] 10. Checks
  - [x] 10.1 `ruff check backend tests && mypy backend && python -m pytest`
  - [ ] 10.2 CI green (ubuntu-latest)
  - [x] 10.3 Manual on this Mac: fresh install, all rows, test render, cancel mid-render leaves no Chrome or FFmpeg process (macOS FFmpeg pins moved to osxexperts.net; see design.md "As built")
    - _Requirements: 8.4, 6.5_
