# Motioncut phase 0 spike: findings (macOS arm64)

Run 2026-11-23 00:51-01:10 IST on an Apple M5 Mac (macOS, arm64), inside a Kiro Crew
worker session (so every command below ran inside Kiro Crew's Seatbelt sandbox).
Kiro Crew installed at `/Applications/KiroCrew.app`. Scope was cut by the owner mid-run
("build first"): only build-critical facts were checked; the rest is NOT TESTED.

Short paths used below:

- `K` = `/Applications/KiroCrew.app/Contents/Resources/backend-dist/kirocrew-backend-arm64/lib/python3.12/site-packages/kiro_crew`
- `hf` = `node engine/node_modules/hyperframes/bin/hyperframes.mjs` with the env in `run-env.sh`
  (telemetry and update checks off, pinned FFmpeg/ffprobe, system Chrome, private HOME,
  XDG and TMPDIR under `.appdata/`, PATH = node only, so Homebrew FFmpeg cannot be found).

Spike files: `engine/package.json` + `engine/package-lock.json` (commit-ready),
`run-env.sh`, `sample/` (3 s composition), `cancel_test.py`, `player-test/index.html`.
`.gitignore` keeps `node_modules/`, `.appdata/`, `out/` and media out of git.

## Results

| # | Check | Result | Command | Evidence |
| --- | --- | --- | --- | --- |
| 1 | Node 22+ found | PASS | `node -v` | v25.2.0 at `/opt/homebrew/bin/node`. HyperFrames 0.9.81 declares `engines.node >=22`. |
| 2 | HyperFrames 0.9.81 installs via `npm ci` | PASS | `PUPPETEER_SKIP_DOWNLOAD=1 npm ci --ignore-scripts` in `engine/` | 4.5 s, 0 vulnerabilities, `hyperframes` 0.9.81 + `@hyperframes/player` 0.9.81. Lockfile has 168 resolved packages and all 26 `@esbuild/*` platform packages, so one lockfile serves every OS. sha256(package-lock.json) = `836c1df9a514a6f7f0fae947715fd7fc4e91307c2af23ab6cae2ab95f495b9af`. |
| 3 | 3 s sample renders to MP4 (static FFmpeg + system Chrome) | PASS, with a flag | `HYPERFRAMES_CHROME_SANDBOX=0 hf render sample -o out/sample.mp4 --format mp4 --refuse-outside-files` | ffprobe: h264 High, 1280x720, yuv420p, 30 fps, 90 frames, 3.000 s, 48 KB. `hf doctor` shows FFmpeg 9.1 from `/tmp/mc-ff/bin`. **Without** `HYPERFRAMES_CHROME_SANDBOX=0` it FAILS: "Chrome exited while opening a render page"; plain headless Chrome logs "Failed to initialize sandbox" then "GPU process isn't usable". Chrome's own sandbox cannot start inside Kiro Crew's Seatbelt sandbox. |
| 4 | Cancel by process group stops all children | PASS | `python3 cancel_test.py` (30 s render, `start_new_session=True`, `killpg` TERM then KILL) | Before: group had `node` + `ffmpeg`; 26 Chrome processes using the run's profile were NOT in the group (puppeteer starts Chrome detached). After: 0 in group, 0 Chrome with that profile, 0 ffmpeg. Chrome exits because its CDP pipe closes, not because of `killpg`. Note: `ps` is refused in the sandbox; `pgrep -g` works. |
| 5 | `check --json` | PASS, no sign-in | `hf check sample --json` | exit 0, `ok: true`, sections lint/runtime/layout/motion/contrast/craft/audio/snapshots. `hf auth status`: "Not signed in to HeyGen". |
| 6 | `snapshot` | PASS, no sign-in | `hf snapshot sample --at 0.5,1.5,2.5 --no-end -o out/snap --json` | 3 PNGs + `contact-sheet.jpg`; the 1.5 s frame shows title, bar and dot correctly. |
| 7 | `timeline --json` | PASS, no sign-in | `hf timeline sample --json` | `timeline.duration: 3`, tracks with per-clip `start/end/file/trackIndex`. |
| 8 | `measure cuts`, `events`, `look` (+ `probe`) | PASS, no sign-in | `hf measure <cuts\|events\|look\|probe> out/sample.mp4 --json` | All exit 0 with `ok: true`. look: luma 235.2, contrast 28.1. events: 90 frames, 1 hold of 2.73 s. No plan or sign-in text in any output. |
| 9 | `beats` | PASS, no sign-in | `hf beats out/beatsproj --json` (project with a 120 bpm click `<audio>`) | `{"ok":true,"file":"beats/assets/music.wav.json","count":12,"bpm":120}`. Needs an `<audio>` clip in the project, not a bare file. |
| 10 | `tts` (local Kokoro) | PASS, no sign-in, needs Python | `HYPERFRAMES_PYTHON=.appdata/venv/bin/python hf tts "<text>" -o out/cmd/speech.wav --json` | exit 0, 3.16 s WAV, 96 s first run (includes model download into the private HOME cache). Needs Python 3.10+ with `kokoro-onnx` + `soundfile` (venv: kokoro-onnx 0.6.1, onnxruntime 1.32.0). Model URL from GitHub `thewh1teagle/kokoro-onnx` releases. |
| 11 | `transcribe --engine whisper` | NOT TESTED | - | Cut for time. `hf doctor`: whisper-cpp not found; `--runtime-install` (default on) would install it. |
| 12 | `@hyperframes/player` loads a composition from a URL | PASS (local static server) | `python3 -m http.server 8731`, headless Chrome on `player-test/index.html` with `<hyperframes-player src="/sample/index.html">` | `ready` event `{"duration":3,"compositionWidth":1280,"compositionHeight":720}`, `duration=3`, seek to 1.5 accepted. Server log: the player fetched `sample/index.html` and the nested `sample/assets/gsap.min.js` (both 200). Through the Kiro Crew app proxy: NOT TESTED. |
| 13 | FFmpeg pins for six targets | PASS (chosen; macOS hashes checked locally) | see FFmpeg pins | macOS arm64 build: notarized Developer ID (Martin Riedl, KU3N25YGLU), `spctl` accepted, links only system frameworks, `--enable-gpl --enable-libx264`. Published `.sha256` files match local `shasum -a 256`. BtbN hashes are GitHub's asset `digest` field, not re-downloaded. |
| 14 | App-kit: `backend.hooks.routes` | CONFIRMED in code | read | `K/apps/manifest.py:377` "only `backend.hooks.routes` is registered in-gateway under `/api/apps/<app>/`". pptx-maker `app.json`: `"backend":{"hooks":{"routes":"backend.routes:register_routes"}}`, `permissions.api` `["/api/apps/pptx-maker","/api/apps/pptx-maker/*"]`. Live route on a bare app: NOT TESTED. |
| 15 | App-kit: stdio `mcpServers` in agent files | CONFIRMED in code | read | `~/.kiro/crew/apps/pptx-maker/agents/pptx-maker-composer.json:4-10`: `mcpServers.sdpm.command "{UV_BIN}"` with `{APP_DATA}`, `{HOST_PATH}`, `{PATH_SEP}` placeholders; tools listed as `@sdpm/<tool>` in `tools`. Manifest-level `mcpServers`: `K/apps/manifest.py:483`; stdio = no `url`: `K/apps/manifest.py:1445`. |
| 16 | App-kit: `autoApprove` on an app's MCP tools | FAIL (it is stripped) | read | `K/platform/governance.py:488` `strip_ungoverned_auto_approve`: only the owner's own hand-written `autoApprove` is honoured; "an app's `<app>:<server>` entry ... is never honoured". `K/apps/bridges_agents.py:1200` materializes app agents with `honour_owner_written=False`. So app MCP tools go through the approval gate. pptx-maker ships no `autoApprove`; it lists tools in `permissions.mcpTools` (`K/apps/permissions.py:74-79`: a tool is allowed if it is in that list; >10 tools triggers a "review carefully" warning, line 46). |
| 17 | Review #1: `permissions.workerAutoApprove` + `ctx.auto_approve` cover the app's own MCP tools? | PARTIAL (code read) | read | `K/apps/worker_auto_approve.py:14-36`: an app declaring `permissions.workerAutoApprove: true` (owner-approved grant family) can hold a scoped grant on **its own worker slots** (`slot._app == app`) that skips the approval PROMPT for that session's tool calls, capped at 24 h, refused when policy denies yolo; `POLICY ∩ PROFILE` still runs. It is session-wide, not per MCP tool, so it covers the app's MCP tools only when they run in a session the app owns (its own worker slot). A chat the user opens via `useChatLauncher` is not the app's slot: NOT covered. Live run: NOT TESTED. |
| 18 | App-kit: `credentialMasks` | CONFIRMED in code | read | Field `K/apps/manifest.py:535`, signed into the body at `:892-896`; module `K/apps/credential_masks.py`. Hidden-from-MCP / readable-by-backend behaviour: NOT TESTED. |
| 19 | App-kit: `contributes.panelTabs` | CONFIRMED in code | read | `K/apps/manifest.py:633-636` validates each `contributes.panelTabs[].entry`; `K/apps/manifest_contributes.py`. pptx-maker does not use it. |
| 20 | App-kit: `useTheme` / `useChatLauncher` / `useAppInfo` | CONFIRMED in SDK types | read | `K/static/dist/vendor/kirocrew-app-sdk.d.ts:52` `useTheme(): AppTheme`, `:54` `useAppInfo(): AppInfo`, `:130` `useChatLauncher()`. pptx-maker uses `useChatLauncher` (`ui/src/PptxMakerPage.tsx:24,337`). |
| 21 | `manifest-reference.md` on this machine | NOT FOUND | `find / -name manifest-reference.md` | Only an unrelated Claude plugin file. Facts above cite the installed Kiro Crew source instead. |
| 22 | Review #11: player loads nested files through fixed-depth app routes, with scoped auth | NOT TESTED | - | Locally the player fetches the entry and then nested relative files itself (row 12), so the route must serve any depth (`files/{path:path}`), not fixed depth. Whether its plain fetches/iframe carry the app proxy's auth: not checked. Fallback in plan: `backend.webOrigin` (`K/apps/app_web_origin.py`). |
| 23 | Review #12: render + snapshot via `kiro_crew.sandbox_spawn.sandboxed_spawn_argv` strict mode | NOT TESTED directly; strong signal | - | Signature `K/sandbox_spawn.py:600` (`mode`, `extra_writable_dirs`, `extra_visible_dirs`, ...). This whole spike ran inside Kiro Crew's Seatbelt sandbox: Node, FFmpeg and Chrome all worked, but Chrome only with `HYPERFRAMES_CHROME_SANDBOX=0` (row 3). Strict mode itself not run. |
| 24 | Review #14: sandboxed MCP server writes outside app data dir | NOT TESTED | - | Not run. (This worker's sandbox could write to `~/Developer/motioncut-spike` and `/tmp`; that is the worker tier, not an MCP server.) |
| 25 | Review #18: ctx seam to find Node | NOT FOUND (code read) | `grep` in `K/apps/context.py`, `K/apps/seams.py` | No ctx field for Node. Kiro Crew's own lookup is private: `K/apps/backend.py:215` `_find_node_binary()` = nvm (`_resolve_nvm_path`) then `shutil.which("node")`. Fallback: the app does its own lookup (env override, nvm/fnm/Volta/nvm-windows dirs, then PATH) and checks `node -v` >= 22. |
| 26 | Bare app install: hooks route, job-runner thread, MCP start, credentialMasks hiding, player through proxy | NOT TESTED | - | Needs the owner's trust grant at enable; skipped per brief. |
| 27 | Windows and Linux | NOT TESTED | - | This Mac only. |
| 28 | ElevenLabs | NOT TESTED | - | Skipped by owner: needs their key and credits. |

## CLI flags Motioncut will call (verified on 0.9.81)

| Use | Command |
| --- | --- |
| Gate | `hyperframes check <dir> --json` |
| Lint | `hyperframes lint <dir>` |
| Stills | `hyperframes snapshot <dir> --at 0.5,1.5 --no-end -o <out> --json` |
| Timeline | `hyperframes timeline <dir> --json` |
| Render | `hyperframes render <dir> -o <out>.mp4 --format mp4 --refuse-outside-files` (also `-f/--fps`, `-q draft\|looks\|delivery`, `-w/--workers`; progress lines `@hf-progress {"code":...,"pct":N}`) |
| Measure | `hyperframes measure probe\|cuts\|events\|look <video> --json` |
| Beats | `hyperframes beats <dir> --json` |
| Voice | `hyperframes tts "<text>" -o <out>.wav -v af_heart --json` (or `--text-file`) |
| Captions | `hyperframes transcribe <media> --engine whisper --to srt -o <out> --no-runtime-install` (not run) |
| Health | `hyperframes doctor` |

Env for every run: `HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1 HYPERFRAMES_NO_UPDATE_CHECK=1
HYPERFRAMES_SKIP_SKILLS=1 HYPERFRAMES_FFMPEG_PATH HYPERFRAMES_FFPROBE_PATH
HYPERFRAMES_BROWSER_PATH HYPERFRAMES_PYTHON HYPERFRAMES_CHROME_SANDBOX=0` (last one only
where Chrome's sandbox cannot start), plus private `HOME`, `XDG_CONFIG_HOME`,
`XDG_CACHE_HOME` and `TMPDIR`. With those, all caches (Kokoro model, frames) stayed under
`.appdata/`.

## FFmpeg pins (candidates; never commit binaries)

All GPL with libx264. macOS from Martin Riedl's build server (signed, notarized, one zip per
tool). Linux and Windows from BtbN's **month-end** autobuild, which BtbN keeps long term
(daily tags are pruned after about 2 weeks; month-end tags back to 2024-12 still exist).
The BtbN URLs redirect to `github.com/FFmpeg-Builds/FFmpeg-Builds`.

| Target | URL | SHA-256 |
| --- | --- | --- |
| macOS arm64 ffmpeg 9.1 | https://ffmpeg.martin-riedl.de/download/macos/arm64/1795207104_9.1/ffmpeg.zip | `1f66e9a690a7f1c9e60b012379f8869c11818d1797f45b21dbb2f2564ba61ae1` |
| macOS arm64 ffprobe 9.1 | https://ffmpeg.martin-riedl.de/download/macos/arm64/1795207104_9.1/ffprobe.zip | `6ef2df5f575042923a28537ab37adf936f28bf3e7b85de23a1447ed447ec1dbd` |
| macOS x64 ffmpeg 9.1 | https://ffmpeg.martin-riedl.de/download/macos/amd64/1795212433_9.1/ffmpeg.zip | `35b3d82cccc2c1d644d49d15f5e57eb913a08ef68f798042c90eecec62c51f1e` |
| macOS x64 ffprobe 9.1 | https://ffmpeg.martin-riedl.de/download/macos/amd64/1795212433_9.1/ffprobe.zip | `41ca7b7cba7992e33f1da3f1bf54db8ec103a4d387b1bfac3162062e8b1074ad` |
| Linux x64 (8.1) | https://github.com/BtbN/FFmpeg-Builds/releases/download/autobuild-2026-10-31-12-59/ffmpeg-n8.1.3-27-g8dca1586f4-linux64-gpl-8.1.tar.xz | `41e9c565594c390622cf968d82fa4135d9e9a11d06c1515644288cbc844e3380` |
| Linux arm64 (8.1) | https://github.com/BtbN/FFmpeg-Builds/releases/download/autobuild-2026-10-31-12-59/ffmpeg-n8.1.3-27-g8dca1586f4-linuxarm64-gpl-8.1.tar.xz | `a08c0ee6e1c4e02139344b303002dcc7c37cf125d639f1fbd15dabee40fcb525` |
| Windows x64 (8.1) | https://github.com/BtbN/FFmpeg-Builds/releases/download/autobuild-2026-10-31-12-59/ffmpeg-n8.1.3-27-g8dca1586f4-win64-gpl-8.1.zip | `401dffcf14c301082e1fc03b0bc876b92ea676bfc521fc56e80a1537d137034f` |
| Windows arm64 (8.1) | https://github.com/BtbN/FFmpeg-Builds/releases/download/autobuild-2026-10-31-12-59/ffmpeg-n8.1.3-27-g8dca1586f4-winarm64-gpl-8.1.zip | `40029da82e02abf0d12491e23666e710b7a8943d13501594cf38e6135b95efba` |

The same BtbN tag also has 9.0 builds (`ffmpeg-n9.0.2-39-g7adfbe40dc-<target>-gpl-9.0.*`):
linux64 `73e29a56974ae5a651133a04584c7483b21afe941e17dc91d79814a758b608d3`,
linuxarm64 `6cad88ae5bcec356cfc5d7979a036cc4007128201928a0cf243df3db483276cc`,
win64 `693f3e224bc184b40524a62ca47526cfebaf2504414021b92fe75f677ad868b9`,
winarm64 `8b3c394762f26716ccef03ac1b7ac76430759080e1255aa9bc01d74db590bcb5`.
Martin Riedl notes Intel macOS release builds stop in January 2027.

## What changes in the plan

1. **FFmpeg version is 8.1/9.x, not 7.1.** Setup card text "FFmpeg 7.1" changes. `hf doctor`
   warns "loudness numbers are only comparable on 8.0.1", so loudness checks should compare
   against our own reference values, not HyperFrames' fixtures.
2. **Two FFmpeg sources, and two archives on macOS.** `engine_pins.py` needs separate
   `ffmpeg` and `ffprobe` entries for macOS (Martin Riedl), and one archive per target for
   Linux/Windows (BtbN, both tools inside `bin/`). Pin BtbN month-end tags only.
3. **Chrome's sandbox under Kiro Crew's sandbox.** Inside Seatbelt, Chrome cannot start its
   own sandbox. Any render run in a Kiro Crew sandbox needs `HYPERFRAMES_CHROME_SANDBOX=0`.
   The in-gateway job runner should try with Chrome's sandbox first, then fall back, and
   compositions must stay local-only (`--refuse-outside-files`, no web URLs) since Chrome
   runs unsandboxed there.
4. **Cancel: kill the group, then Chrome.** Puppeteer starts Chrome in its own process
   group. Chrome died with its pipe here, but the job runner should also kill any process
   whose `--user-data-dir` is under the job's private TMPDIR, as a backstop. On Windows the
   Job Object plan still holds.
5. **`autoApprove` on app MCP tools does not work.** Kiro Crew strips it from app agent files.
   Plan for approval prompts on app tools in user chats. Unattended runs need
   `permissions.workerAutoApprove: true` plus `ctx.auto_approve` on the app's own worker
   slots; list every tool in `permissions.mcpTools` (more than 10 shows a "review carefully"
   warning, so keep the tool set small or accept the warning).
6. **No Node seam.** The app ships its own Node lookup (mirroring `_find_node_binary`: nvm,
   then PATH, plus fnm/Volta/nvm-windows) with a `node -v >= 22` check.
7. **Local TTS needs Python.** `tts` needs `HYPERFRAMES_PYTHON` pointing at a venv with
   `kokoro-onnx` and `soundfile`. The setup card needs a "Local voice" row that creates that
   venv in app data (Kiro Crew's runtime Python or uv), and the first run downloads the model.
8. **Player file route must allow any depth.** The player fetches nested files relative to
   the entry, so `/apps/motioncut/api/projects/<id>/files/{path:path}` is needed. Auth
   through the proxy is still open.
9. **Private HOME/XDG/TMPDIR per run.** They keep HyperFrames' caches and auth out of the
   user's home; add them to the minimal environment list.
10. **`beats` works on a project, not a file.** The music must be an `<audio>` clip in the
    composition; it writes `beats/<audio>.json`.
11. **`manifest-reference.md` is not on this machine.** Facts here cite the installed
    `kiro_crew` source; re-check against the doc once found.

Not checked: transcribe, live bare-app install (needs owner trust grant), app proxy auth,
strict-mode `sandboxed_spawn_argv`, MCP writes outside app data, Windows, Linux, ElevenLabs.
BtbN hashes come from GitHub's asset digests, not a local download.
