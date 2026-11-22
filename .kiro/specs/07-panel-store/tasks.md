# Implementation Plan: 07-panel-store

## Overview

Needs specs 00 to 06 finished. Languages: TypeScript (panel tab, via spec 00), Python (readiness tests, capture), Markdown.

## Tasks

- [ ] 1. Read and confirm
  - Read `publishing-guide.md` §3, §9, §10, §14 and the `app-store-listing.yml` template on `kirodotdev/KiroCrew`
  - Confirm `useAppInfo().session` on a panel tab
  - Write findings into `design.md`
  - _Requirements: 1.2, 3.1, 5.1_

- [ ] 2. Panel tab
  - [ ] 2.1 `GET projects/by-chat/{slot_key}` in the 02 route section
    - _Requirements: 1.2_
  - [ ] 2.2 Hand the tab screen to spec 00 (VideoTab); check hidden stops polling
    - _Requirements: 1.3, 1.4, 1.5_

- [ ] 3. Media
  - [ ] 3.1 Icon and heroes in light and dark
    - _Requirements: 2.4_
  - [ ] 3.2 `capture/` adapted; screenshots for 3 use cases; recording
    - _Requirements: 2.1_

- [ ] 4. README
  - [ ] 4.1 Rewrite to the template standard; trust note; data and network lines
    - _Requirements: 2.1, 2.2, 2.3_
  - [ ] 4.2 `CHECKLIST.md` adapted and every box ticked by a person
    - _Requirements: 2.1_

- [ ] 5. Manifest store fields
  - [ ] 5.1 Add store fields; add them to `FROZEN_KEYS` in `tests/test_scaffold.py`
    - _Requirements: 2.4, 3.1_

- [ ] 6. Readiness
  - [ ] 6.1 `tests/test_readiness.py`: R1-R5, referenced files exist
    - _Requirements: 4.1, 4.2_
  - [ ] 6.2 Fresh clone into a temp folder; install in Kiro Crew; run it
    - _Requirements: 4.1_
  - [ ] 6.3 Bump `version`; tag `v0.1.0`
    - _Requirements: 4.3_

- [ ] 7. Listing
  - [ ] 7.1 Open the "App Store listing request" issue on `kirodotdev/KiroCrew` with repo, ref, one category
    - _Requirements: 5.1, 5.2, 5.3_

- [ ] 8. Checks
  - [ ] 8.1 `python -m pytest` and `cd ui && npm test && npm run build`
  - [ ] 8.2 CI green
  - [ ] 8.3 Manual: panel tab beside a live chat on this Mac, light then dark
    - _Requirements: 6.1_
