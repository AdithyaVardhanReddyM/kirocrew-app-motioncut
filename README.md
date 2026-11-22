# Motioncut

A Kiro Crew app for explainer and infographic videos. Describe a video in chat,
watch it get built, fix it in an editor view, and render an MP4 on your own machine.
It runs on [HyperFrames](https://github.com/heygen-com/hyperframes) (Apache 2.0).

**Status: not built yet.** This repo holds the plan, the specs and a frozen scaffold.
No feature code. Do not install it yet: the manifest names screens and agents that
later specs build.

- Plan: `docs/PLAN.md`
- Specs, one per build phase: `.kiro/specs/README.md`

Known gaps:

- Only macOS is checked by hand inside Kiro Crew. Windows and Linux are declared in
  `platform.os` but their in-host behaviour is unverified: the FFmpeg archives, the
  browser search, Node lookup folders, and cancel (`taskkill /T /F`) on Windows.
- macOS FFmpeg download: the pinned host (ffmpeg.martin-riedl.de) refuses the
  gateway downloader's default User-Agent (HTTP 403). Until that is fixed, use
  **Use system FFmpeg** on the setup card (needs an FFmpeg with libx264).
- The engine setup was checked on this Mac from a worker session, where the
  gateway sandbox runs at the outer `standard` tier; a live bare-app install
  (strict tier, `on_startup`, trust grant) is not checked yet.

## Trust note

Kiro Crew asks for a trust grant before this app's code runs. Grant it only if you
trust this repository.

## Development

The build follows the specs in `.kiro/specs/`. Checks, as CI runs them:

```
pip install -r tests/requirements.txt
ruff check backend tests && mypy backend && python -m pytest
```

## License

Apache-2.0. See `LICENSE` and `NOTICE`.
