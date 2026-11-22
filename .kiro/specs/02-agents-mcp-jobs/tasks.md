# Implementation Plan: 02-agents-mcp-jobs

## Overview

Needs `01-engine-setup` finished. Languages: Python (`backend/`, `mcp/`), TypeScript (`ui/`), Markdown (prompts, skill).

## Tasks

- [ ] 1. Read and confirm
  - Read the Phase 0 spike findings; copy answers into `design.md` ("Confirmed")
  - Read PPTX Maker's agent JSON files and how it starts `sdpm`
  - Settled: approval prompt per call, `workerAutoApprove` covers own slots only (see `docs/spike-findings.md`)
  - By hand, still open: stdio server starts live; `secrets/` hidden from the server; `createChat({ slotKey })`; project writes from the tool server; root `requirements.txt`
  - _Requirements: 2.1, 2.5, 3.6, 4.3_

- [ ] 2. Paths and projects
  - [ ] 2.1 `safe_path.py` with containment tests (incl. Windows drive, UNC, symlink)
    - _Requirements: 2.4_
  - [ ] 2.2 `projects.py`: create from `styles/plain/`, read, list
    - _Requirements: 4.1_

- [ ] 3. Job runner
  - [ ] 3.1 `jobs.py` request-file watcher, state file, atomic writes (hooks already in scaffold)
    - _Requirements: 3.1, 3.2_
  - [ ] 3.2 Cancel file watch; one-render lock; queue
    - _Requirements: 3.2, 3.3_
  - [ ] 3.3 Restart sweep marks running jobs failed
    - _Requirements: 3.5_
  - [ ] 3.4 Render job through `hf_runner` with render report
    - _Requirements: 5.3_

- [ ] 4. Tool server
  - [ ] 4.1 `mcp/server.py` skeleton, `requirements.txt`, stdio test
    - _Requirements: 2.1_
  - [ ] 4.2 Project and file tools; lint after write; refresh signal
    - _Requirements: 2.2, 2.6_
  - [ ] 4.3 `check` and `snapshot` as runner jobs the tool waits on
    - _Requirements: 2.7, 5b_
  - [ ] 4.4 `render_start` and `render_status` via request files and wait
    - _Requirements: 3.4_
  - [ ] 4.5 `notes_open`, `note_done`, `style_list`, `style_read`, `block_list`, `block_add`
    - _Requirements: 2.2_
  - [ ] 4.6 Stubs for voice, music, sound and style-learning tools
    - _Requirements: 2.3_

- [ ] 5. Agents
  - [ ] 5.1 Fill the four frozen agent files: prompt, resources, subagent settings; no `autoApprove`
    - _Requirements: 1.1, 1.8, 2.5_
  - [ ] 5.2 Prompts and `SKILL.md` with references
    - _Requirements: 1.2_
  - [ ] 5.3 Director interview and brief/storyboard; Quick one-pass
    - _Requirements: 1.3, 1.4_
  - [ ] 5.4 Composer loop and report back
    - _Requirements: 1.5, 5.1, 5.2_
  - [ ] 5.5 Keep `tests/test_scaffold.py` green (mcpTools match, no write tool)
    - _Requirements: 1.7, 5a_

- [ ] 6. Home contract
  - [ ] 6.1 Project routes in `PROJECT_ROUTES`, owner gate, slotKey stored in `project.json`
    - _Requirements: 4.3, 4.5_
  - [ ] 6.2 Document routes for spec 00's Home screen
    - _Requirements: 4.4_

- [ ] 7. Checks
  - [ ] 7.1 `ruff check backend tests && mypy backend && python -m pytest`
  - [ ] 7.2 CI green
  - [ ] 7.3 Manual on this Mac: one Guided and one Quick video render; cancel a render; restart the gateway mid-render
    - _Requirements: 6.1, 3.5_
