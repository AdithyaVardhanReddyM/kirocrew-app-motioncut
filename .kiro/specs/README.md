# Motioncut specs

One spec per build phase of `docs/PLAN.md`, plus the UI spec. Each folder has `requirements.md`, `design.md`, `tasks.md` and `.config.kiro`. Fixes from `PLAN-REVIEW.md` (2026-11-23) are folded in. Anything the Phase 0 spike must confirm is marked **verify in task 1**; task 1 of each spec copies the spike's findings into its `design.md`.

| # | Spec | What it builds | Needs |
| --- | --- | --- | --- |
| 00 | [ui-design-system](00-ui-design-system/) | Shared parts, theme, own CSS, and **every screen** (the one UI spec). Visual direction TBD (design lab) | scaffold |
| 01 | [engine-setup](01-engine-setup/) | Pins, HyperFrames/FFmpeg/browser install, sandboxed runner, 3 s sample | spike |
| 02 | [agents-mcp-jobs](02-agents-mcp-jobs/) | Four agents, MCP tool server, job kinds, projects, Guided and Quick, check-look-fix loop | 01 |
| 03 | [editor](03-editor/) | Preview serving, scenes, variables, timeline edits, notes, render queue and reports | 02 |
| 04 | [voice-music](04-voice-music/) | Settings → Voice and music, ElevenLabs key, narration, captions, music, sound, cache | 02, 03 |
| 05 | [styles-blocks](05-styles-blocks/) | Part A: style format, tokens schema, 12 presets, blocks. Part B: samples, apply | A: scaffold. B: 01, 02, 03 |
| 06 | [learn-style](06-learn-style/) | Measure pipeline, stylist flow, side-by-side, token editor | 05 |
| 07 | [panel-store](07-panel-store/) | Video panel tab data, README and media, readiness, tag, listing request issue | 00 to 06 |

## Who owns which shared file

The scaffold froze these files with one marked section per spec. A PR edits only its own section.

| Shared file | Sections |
| --- | --- |
| `app.json` | Frozen keys, checked by `tests/test_scaffold.py`. New MCP tools go in `permissions.mcpTools` and the agents' `tools` together (02, 04, 06). Store fields arrive in 07 |
| `backend/routes.py` | `ENGINE_ROUTES` (01), `PROJECT_ROUTES` (02), `EDITOR_ROUTES` (03), `VOICE_ROUTES` (04), `STYLE_ROUTES` (05), `LEARN_ROUTES` (06) |
| `backend/jobs.py` | `KINDS`: each spec adds its own job kinds |
| `tests/fakehost.py` | One fakes section per spec |
| `.github/workflows/ci.yml` | One ubuntu-latest job; specs add steps under their marker |
| `ui/` and `ui/dist/` | 00 only |

## Rules every spec follows

- Routes live under `/api/apps/motioncut/…`. A `{param}` is one segment. Settings use `/settings` (`/config` is the gateway's).
- Mutating routes call `ctx.require_owner`, scrub served text with `ctx.scrub`, and audit with `ctx.audit`.
- App MCP tools prompt the user on every call. The gateway strips `autoApprove`; `workerAutoApprove` covers only the app's own worker slots.
- Renders inside Kiro Crew's sandbox need `HYPERFRAMES_CHROME_SANDBOX=0` as a fallback; compositions stay local-only.
- No Node seam: the app ships its own Node lookup.
- Spike facts: `docs/spike-findings.md`. Review: `docs/PLAN-REVIEW.md`.
- Engine children run through the gateway sandbox via `backend/_host.py`.
- CI is one light ubuntu-latest job: lint, typecheck, unit tests. No render in CI for now.
