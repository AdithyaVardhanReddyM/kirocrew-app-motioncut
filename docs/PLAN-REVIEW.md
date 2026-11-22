# Motioncut plan review

Reviewer: kirocrew-worker, item it_d3a01107, 2026-11-23 ~01:05 IST.
Report only. Nothing was committed, pushed or changed outside this file.

Sources checked:

- Plan: `/Users/maduriadithyavardhanreddy/.kiro/crew/uploads/277ea1dadec64bcbbba726376d18c7fc_kiro-crew-motioncut.md`
- Reference app: `/Users/maduriadithyavardhanreddy/.kiro/crew/apps/pptx-maker` (v0.3.3, `PORTING.md`, `.github/workflows/ci.yml`, `backend/_host.py`, `agents/*.json`, `CHECKLIST.md`)
- App Kit docs, fetched live from `kirodotdev/KiroCrew` `docs/app-kit/` (`README.md`, `manifest-reference.md`, `api-reference.md`, `publishing-guide.md`). They are not on disk on this Mac.
- Gateway source on this Mac: `/Applications/KiroCrew.app/Contents/Resources/backend-dist/kirocrew-backend-arm64/lib/python3.12/site-packages/kiro_crew/` (below: `kiro_crew/`). It reports `APP_SDK_LEVEL = 9` (`kiro_crew/apps/app_sdk_level.py`).
- SDK typings: `kiro_crew/static/dist/vendor/kirocrew-app-sdk.d.ts`
- Target repo, read with `gh` at review time: `AdithyaVardhanReddyM/kirocrew-app-motioncut` was **empty**, **private**, and had 0 PRs.

Most serious first.

---

1. **Auto-approved project tools is a wrong premise. Every MCP call will prompt the user.**
   The plan (Agent tools) says the tools that only touch the project folder "are auto-approved". The docs say the opposite for a third-party app. `manifest-reference.md` § `agentTools`: "ship an MCP server of your own (`mcpServers`); the user approves each of its calls." `kiro_crew/platform/governance.py` `strip_ungoverned_auto_approve` drops `autoApprove` on app servers. Its docstring says an app's `<app>:<server>` entry is "never honoured", so the strict floor applies. pptx-maker declares no `autoApprove` in `agents/*.json`.
   The composer makes dozens of `file_write` / `check` / `snapshot` calls per video, so each scene build becomes a run of approval cards. Phase 0 lists "autoApprove behaves" as a check, but round 2's MCP and agents PR is planned as if it works.
   Fix: make this the first spike result. Have the round-2 spec assume prompts. Look at `permissions.workerAutoApprove` + `ctx.auto_approve` (`manifest-reference.md` ~line 1915; `kiro_crew/apps/worker_auto_approve.py`) as the supported route for the app's own worker slots. Read its limits before designing on it.

2. **The repo is private, which breaks four other plan items.**
   `gh repo view` returns `"visibility":"PRIVATE"`, and the branch-protection API answers "Upgrade to GitHub Pro or make this repository public".
   - The plan's "Decisions" table says "Its own public repo".
   - **"Merge once CI is green" is not enforced.** With no branch protection, a worker can merge a red PR, and nothing requires a review.
   - **CI spends money on a private repo.** GitHub bills private-repo minutes, with macOS at a 10x multiplier and Windows at 2x. A 5-runner matrix that installs Chrome + FFmpeg + HyperFrames and renders on every push will use the free minutes quickly. That is a spend decision (ask case b). The arm64 and Intel-mac runner choices also depend on visibility, so check GitHub's current runner list before writing `ci.yml`.
   - **The store needs a public repo.** The store fetches `app.json` and images from the repo (`publishing-guide.md` §2, "Store metadata is fetched from your repo"). A private repo cannot be listed or installed by others.
   Fix: the owner makes the repo public, or knowingly accepts the cost and the unenforced merges, before round 2. Then enable branch protection with required checks.

3. **There is no Windows or Linux check of anything that runs inside Kiro Crew.**
   The plan's Build phases say every phase is done only after "a hand check on a real Mac and a real Windows PC", and phase 0 is "On a Mac and a Windows PC". The conductor's assumption is "only this Mac; Windows/Linux proven by CI only". pptx-maker's CI says in `ci.yml` / `CHECKLIST.md` that "CI never boots Kiro Crew". So CI cannot test any of these:
   - the trust grant
   - hook loading
   - `on_startup` / `on_shutdown`
   - MCP registration and the sandbox it runs in
   - `credentialMasks`
   - the app proxy serving the player
   - Node lookup
   - Chrome inside the sandbox
   - cancel through a Job Object

   Those are exactly the risky parts on Windows.
   Fix: change the acceptance bar to "CI green on 3 OS + hand check on this Mac". Record "Windows/Linux in-host behaviour unverified" as a known gap in README and `platform.os`, or find a Windows machine/VM before claiming `windows` in `platform.os`. (pptx-maker's `ci.yml` header treats `platform.os` as a "published capability label".)

4. **The store listing path is wrong: it is an issue, not a PR.**
   Plan phase 7 says "the two-field entry in `catalog/official-registry.json` … and a pull request". `publishing-guide.md` §10 says `kirodotdev/KiroCrewApps` "is public to read and not publicly writable … outside authors do not open the listing pull request themselves — there is no self-serve PR path". The path is an "App Store listing request" issue on `kirodotdev/KiroCrew` (template `app-store-listing.yml`), and a maintainer writes the entry.
   The live catalog rows also differ from the plan. They have `name`, `source`, `author`, `categories` and `note`; `categories` is an array (checked against the first of 35 rows).
   Fix: rewrite phase 7 and the round-3 "listing PR" item as "listing request issue + checklist §14".

5. **The plan's tags land the app in "Other".**
   The planned tags are `video`, `infographics`, `motion-graphics` and `explainer`. None of them is in the tag→category table (`publishing-guide.md` §3), so Discover files the app under **Other**. The plan wants `productivity`.
   Fix: add a mapped tag (for example `productivity` or `visualization`), or accept Other.

6. **On this Mac's Kiro Crew, the ElevenLabs key would be readable by agents.**
   The plan (Keys) says the masked `secrets/` folder is hidden "from the agents' file tools". `manifest-reference.md` (~line 2074) says: "A directory entry needs level 8 … **Below level 10 only the sandbox masks the files, not the agent's file tools.**" This gateway is level 9. Any agent's `read` tool can open `secrets/elevenlabs.json` here.
   Fix:
   - Set `minKiroCrewVersion` to the release that ships level 10, or refuse to save a key when `ctx.sdk_level < 10`.
   - Report it in `ctx.health`.
   - Add a test.
   - Never spell the path in any prompt or skill.

7. **Job ownership is inverted: phase 1 needs the job runner that round 2 builds in phase 2.**
   The plan says "engine installs" go through the one job runner, and that the runner is phase 2 (Agents, MCP tools … the job runner). The conductor runs phase 1 (engine + setup card) and phase 2 in parallel, so phase 1 either writes a second runner or waits.
   Also, the host already has a job seam. `ctx.job` (`JobSDK`, `kiro_crew/apps/context.py` line 88; `kiro_crew/apps/job_sdk.py`: "app-scoped durable runs for long, user-initiated foreground work", runners registered by kind) and `backend.hooks.on_startup` / `on_shutdown` (`kiro_crew/apps/manifest_sections.py` lines 487-488) cover starting and stopping the runner. The plan says "the in-gateway routes start it", which is not how hooks work.
   Fix: put the runner skeleton (`backend/jobs.py`, `on_startup`/`on_shutdown`, and a check of whether `ctx.job` fits page-started work) in the round-1 scaffold, or in phase 1 only, with phase 2 adding job kinds. Keep the file-based request queue only for MCP-started jobs, because the MCP server cannot call `ctx.job`.

8. **The round-2 PRs all edit the same files.**
   | File | Phase 1 engine | Phase 2 MCP/agents | UI shell | Styles+blocks |
   |---|---|---|---|---|
   | `app.json` (permissions, agents, backend.hooks, contributes, dependencies) | yes | yes | yes (ui, pages) | yes (skills/resources) |
   | `backend/routes.py` route table (`register_routes`) | setup routes | project/job routes | needs project routes | style/gallery routes |
   | `ui/src/*` + **committed** `ui/dist/index.mjs` | setup card | — | home + editor | gallery |
   | `tests/conftest.py`, fake host harness (pptx: `tests/fakehost.py`, `tests/harness.py`) | yes | yes | — | yes |
   | `.github/workflows/ci.yml` | adds render lane | adds MCP tests | UI lane | sample render |
   | `skills/motioncut/SKILL.md` + references | — | yes | — | yes (style/block refs) |

   `ui/dist/index.mjs` is the worst one. pptx-maker's CI fails when `git diff --exit-code -- dist` is not empty, so every UI PR that lands forces every other UI PR to rebase and rebuild. Two "setup card" UIs (phase 1 and the UI shell) will conflict in that bundle.
   Fix:
   - Give the setup card UI to the UI-shell worker. Phase 1 ships routes only.
   - Freeze `app.json`, the route table layout, the fake-host harness and the CI skeleton in the round-1 scaffold, with marked sections per surface.
   - Merge round-2 PRs one at a time (rebase + rebuild dist + CI).

9. **The styles + blocks PR depends on all three of its round-2 siblings.**
   It needs:
   - a working engine to render 12 `sample.mp4` + `thumb.png` (phase 1)
   - `style_list` / `style_read` / `block_list` / `block_add` tools and the composer skill (phase 2)
   - the gallery UI (UI shell)

   The plan's own order (phase 5) puts it after the editor.
   Fix: move it to round 3, or split it. Style files plus `tokens.json` schema and block HTML can be round 2 with no render. Samples come after phase 1 merges.

10. **Specs are written before the spike reports.**
    Round 1 writes the per-phase Kiro specs (A) in parallel with the spike (B). The spike writes its findings outside the repo (`/Users/maduriadithyavardhanreddy/Developer/motioncut-spike` exists), so the specs bake in unverified premises: items 1, 6, 11, 12 and 13 here.
    Fix: before round 2 starts, add a gate where A's specs are amended from B's findings file, and the findings are copied into the repo (e.g. `docs/spike-findings.md`) so round-2 workers can read them.

11. **The preview URL shape does not exist.**
    The plan writes `/apps/motioncut/api/projects/<id>/files/…`. App routes live under `/api/apps/motioncut/…` (`app.json` `permissions.api` in pptx-maker). The route registry's `{param}` matches **one segment and has no tail form** (`PORTING.md` "What changed": pptx-maker had to declare six routes `/preview/{deck_id}/{p1}` … `/{p6}`; `kiro_crew/apps/route_registry.py` line 90 "match anything except /"). Compositions load nested `compositions/*.html`, `assets/…` and `audio/…`.
    Also, `/api/apps/<name>/config` is taken by the gateway (`PORTING.md`), so settings must be `/settings`.
    The plan's fallback is `backend.webOrigin`, which "relays [requests] to the app's backend" (`kiro_crew/apps/app_web_origin.py`). That means a **spawned** backend process, not in-gateway hooks, which reverses the plan's decision to use hooks, the gateway downloader and Windows support.
    Fix: fixed-depth routes (or flatten project paths). Add a spike check that `<hyperframes-player>`'s own fetches carry the app's scoped auth, because the scoped client is `useAppApi().raw` and a web component's plain `fetch`/iframe does not use it.

12. **Child processes must go through the gateway sandbox, and Chrome in the strict sandbox is not tested.**
    pptx-maker runs "every engine and `uv` child … in the sandbox's `strict` mode with a scrubbed environment and resource limits" through `kiro_crew.sandbox.sandboxed_spawn_argv` / `run_limited` (`PORTING.md` "Host controls without a seam"; `backend/_host.py`). It refuses to spawn when that seam is missing. The plan's "minimal environment + own process group" leaves this out.
    Headless Chrome plus FFmpeg plus Node inside Seatbelt (macOS) or the Linux namespace sandbox is the riskiest part of the render path. Chrome's own sandbox, `/dev/shm`, and GPU/font cache paths often fail there.
    The plan also puts `check` and `snapshot` (which start Chrome) in the MCP server, which kiro-cli already runs sandboxed, while sending renders to the backend. That is two different sandboxes for the same engine.
    Fix:
    - Add "render + snapshot through `sandboxed_spawn_argv` strict" to the spike.
    - Copy pptx-maker's `_host.py` pattern (one lazy host-lookup module, fail closed, `tests/test_no_host_imports.py`).
    - Decide whether `check`/`snapshot` also go through the job runner.

13. **The plan is unclear on which work runs in the MCP server and which in the job runner.**
    The Agent tools section says tools for "checks, snapshots, local renders" are auto-approved and run directly, and a few lines later says "render … never do it in the tool server itself". Phase-2 workers will read it both ways.
    Fix: one table in the phase-2 spec listing each tool and where it runs: MCP process or job runner.

14. **Project folders outside app data may be unwritable from the MCP server.**
    The plan says Settings can move the projects folder "to a folder the user picks", and that agents write projects only through the MCP server's `file_write`. A sandboxed MCP server's write reach to an arbitrary user folder is not stated in the docs. The spike does not test it either.
    Fix: keep projects under `ctx.data_dir` for v1, or add it to the spike.

15. **"Agents change files only through the app's tools" cannot be enforced; it is a prompt rule.**
    The agent's general `write` tool can still write project files. `agentReadOnlyDirs` (`kiro_crew/apps/agent_readonly_dirs.py`) would fence them, but it fences "every agent … the OS sandbox, in every mode". The MCP server is sandboxed, so it would also lose write access.
    Fix: write it in the spec as prompt-level, and drop `write` from the agents' `tools` list. pptx-maker's composer lists only `read`, `glob` and `grep` besides `@sdpm/*` (`agents/pptx-maker-composer.json`).

16. **Each MCP tool must be listed in `permissions.mcpTools`.**
    pptx-maker lists all 20 `@sdpm/*` tools in `app.json` `permissions.mcpTools`, and each agent lists them in `tools`. `kiro_crew/apps/permissions.py` line 46 shows a review warning above 10 tools. The plan has about 22 tools and never mentions `mcpTools`, so each new tool needs edits in `app.json` and four agent files (another overlap for item 8).
    The composer is a subagent. pptx-maker needed `toolsSettings.subagent.availableAgents` and a prompt section naming the composer (`PORTING.md` "The slide composer" row: a live run otherwise "could not start the slide builder").

17. **Use `createChat`, not `openChat({ agent })`, to start a project's chat.**
    The plan has the editor and the panel tab find "the project tied to that chat", and Home opens chats with `openChat({ agent })`. That call opens a draft whose session "is created when the user sends the first message" (`PORTING.md` gap 5), so the app has no key to store in `project.json`.
    `api-reference.md` (~line 154) shows `createChat({ slotKey, agent, title })` and then `openChat({ slotKey })`, which gives a known key. `useAppInfo().session` exists on panel tabs only (`kirocrew-app-sdk.d.ts` ~line 448: "ABSENT on a routed `ui.pages` page"), so the plan's panel-tab design is right. The editor page needs the slotKey from `project.json`.

18. **Kiro Crew has no public seam for finding Node.**
    The plan says "Node is found through Kiro Crew's own lookup (nvm, fnm, Volta…)". No `ctx` seam offers it (`kiro_crew/apps/context.py` fields: `cron`, `events`, `storage`, `spawn`, `job`, `crewmate`, `auto_approve`, `health`, `scrub`, `audit`, `lifecycle`, `http_app`, `embed`). It would be one more private `_host_attr` lookup, which can break on a gateway update. Add it to the spike, with the fallback stated.

19. **Owner gate, scrub and audit are missing from the plan.**
    pptx-maker gates every mutating route with `ctx.require_owner`, redacts every served text with `ctx.scrub`, and audits with `ctx.audit` (`PORTING.md` "What changed"). The key-save, Test and render routes need the owner gate at least. The trust grant (`publishing-guide.md` §9) also needs a README line and a clear first-run state when trust is missing (`app_execution_denied`).

20. **What CI will not review.** Each of these needs a named owner or a hand step:
    - The internal-content scan. pptx-maker's lane calls `kirodotdev/KiroCrew/.github/workflows/internal-content-scan.yml` with KiroCrewCaptain org secrets, and "without them the scan fails". Copying `ci.yml` as is makes CI red forever on this repo, so drop or replace that job.
    - README media. `capture/capture.py` needs a running Kiro Crew and a live model (`CHECKLIST.md` §3). The CI check only tests structure.
    - Licences and provenance: CC0 for every music and sfx file, OFL for every font, Apache-2.0 credit for HyperFrames blocks in `NOTICE`, and GPL FFmpeg fetched at runtime (no redistribution, but the hash pins need owner sign-off).
    - The "no real creator/brand names" rule across 12 presets, prompts and samples. A test can grep for a deny-list, but people must review it.
    - ElevenLabs behaviour. It needs the user's key and spends credits (ask cases a and b), so the spike's "one narration and one music track from a test key" needs the owner's go-ahead. CI should use a recorded fake.
    - Real approval and sandbox UX in a live chat (items 1 and 12).
    - The light-theme visual check and accessibility of the chosen design (C).
    - Cross-OS frame comparison. Pixel diffs across OS font rasterisers and Chrome builds will flake, so use a tolerance metric (SSIM/PSNR threshold), not an exact hash.

21. **Repo size will grow with every update.**
    The repo would hold 12 committed samples (6-10 MB), 8-10 CC0 tracks, sfx, fonts and the HyperFrames lockfile. Install is a full clone copy (`publishing-guide.md` §9), and git history keeps every replaced binary.
    Fix: keep samples ≤720p/≤600 KB each and replace them rarely, or render them on first run (the plan's open question). Do not use Git LFS: a plain clone copy may not fetch it, so check before you rely on it.

22. **Smaller premise checks:**
    - "PPTX Maker uses [a setup card] for its engine, icon packs and the LibreOffice hint." This is true (`PORTING.md` IconPacksNote; `test_soffice_hint.py`).
    - "`ui.entry` `dist/index.mjs` … `dist/panel.mjs`" is correct. Panel `entry` resolves under `ui/` (`manifest-reference.md` panelTabs). Panel tab `icon` must be from the fixed list, so use `Layers` or `Sparkles`. There is no video glyph.
    - `requirements.txt` with `mcp`: the gateway `pip install --target`s it into `data/.kirocrew-deps/`, and a bare `python` + relative `mcp/server.py` is resolved for you (`manifest-reference.md` "How a stdio `command` is resolved"). This is fine. Do not add a `.venv`.
    - "No `setup.onInstall` because it runs through `/bin/bash`" is correct (`kiro_crew/apps/lifecycle_scripts.py` line 98).
    - Polly's wrapper exists at `/Users/maduriadithyavardhanreddy/Developer/polly-app/backend/src/polly_backend/departments/engine/hyperframes.py`.
    - `KiroCrewCaptain/kirocrew-app-template` exists and is public.
    - Tailwind class strings render in pptx-maker only because the dashboard stylesheet still carries them (`PORTING.md` gap 8). The chosen design must ship its own CSS in the bundle.

---

Not checked: HyperFrames v0.9.81 CLI flags, the `measure`/`beats`/`tts` sign-in claims, ElevenLabs endpoints and the `music_v2` id (left to the spike); `getting-started.md`, `migration-guide.md`, the full `app-kit-platform.md`; whether `workerAutoApprove` covers app MCP servers.
