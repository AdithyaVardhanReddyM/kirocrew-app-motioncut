# Design Document: 00-ui-design-system

## Overview

One small part library inside `ui/src/`, shared by the page bundle and the panel bundle. Parts read the host theme through `useTheme()` and take spacing and sizes from `ui/src/theme/tokens.ts`. Feature screens use parts only, so a later change of visual direction touches two folders. This spec owns all screens (`ui/src/pages/`, `ui/src/editor/`, `ui/src/panel/`) and the committed `ui/dist/`.

```
host (React 18, useTheme) ─▶ ui/src/theme/useMcTheme.ts ─▶ tokens.ts ─▶ ui/src/parts/*
                                                                         │
                                  ui/src/pages/* (index.mjs) ◀───────────┤
                                  ui/src/panel/* (panel.mjs) ◀───────────┘
```

Source: `docs/PLAN.md`, 2026-11-23.

**To confirm in implementation (task 1):** how the host exposes `useTheme()` and `useAppInfo()` to an app bundle (import path or injected module), which theme values it returns, how React is shared (external import map or global), and how PPTX Maker's `ui/vite.config.ts` marks React as external. Write the findings into this file. Settled by the spike: `useTheme(): AppTheme`, `useAppInfo(): AppInfo` and `useChatLauncher()` exist in `kirocrew-app-sdk.d.ts`; PPTX Maker uses `useChatLauncher`.

## Layout

| Path | Job |
| --- | --- |
| `ui/package.json`, `ui/vite.config.ts` | Vite library build, two entries, React external |
| `ui/src/theme/useMcTheme.ts` | Wraps the host's `useTheme()`; returns named colours |
| `ui/src/theme/tokens.ts` | Spacing, sizes, radius, type scale, motion durations |
| `ui/src/parts/` | Button, SetupRow, Card, Field, PasswordField, Slider, Select, Tabs, EmptyState, StatusLine, Progress, Dialog, Menu |
| `ui/src/dev/Parts.tsx` | Dev-only page with every part in light and dark; not in `dist/` |
| `ui/tests/` | Vitest + Testing Library: keyboard, focus, names, theme switch |

## Rules the parts enforce

- `StatusLine` renders nothing when there is nothing to say. It has no dot, no colour-only meaning; tone comes from words.
- Fonts: the host's sans-serif stack. `font-style: italic` is banned in the UI's CSS (a lint test greps for it).
- Colour: from `useMcTheme()` only. A test fails on a hex value in `ui/src/parts/` or `ui/src/pages/`.
- Each interactive part forwards `ref`, takes `aria-label` when it has no text, and shows a focus ring.

## Visual direction: D2 · Native+ (chosen)

Picked by the owner on 2026-11-23 from the design lab (`motioncut-design-lab/index.html?d=native2`, `CHOICES.md` "D2 · Native+", shots `shots/native2-*`). D2 is D · Native (the Kiro Crew host theme, light purple accent, white panels with 1 px borders) plus polish and one Kiro Crew motif: the ordered-dither pixel grid from the Kiro Crew hero banner. Every value below lives in `ui/src/theme/tokens.ts`; `ui/src/theme/app.css` reads only the variables it writes.

| Token | Light | Dark |
| --- | --- | --- |
| Page / surface / sunk | `#FFFFFF` / `#FFFFFF` / `#F7F7F8` | `#19161D` / `#211D25` / `#28242E` |
| Ink / muted / faint | `#19161D` / `#4A464F` / `#5E5966` | `#F2F1F4` / `#DCDADF` / `#938F9B` |
| Line / line strong | `#E4E4E7` / `#D4D4D8` | `#352F3D` / `#4A464F` |
| Green / yellow / blue / lilac (clips, chips) | `#DDF2D9` / `#FBF2C6` / `#DCEBF8` / `#ECE3FF` | `#1E3A2A` / `#3F3820` / `#1D3247` / `#33264D` |
| Accent / accent hover | `#8E48FF` / `#7A35E0` | `#9F63FF` |
| Hero gradient | `#8E48FF` → `#7432E6` | `#6F33DB` → `#5524B5` |
| Pixels: deep / mid / pale / faint / build cover | `#5A22CC` / `#B592FF` / `#E6DAFF` / `#EEEBF3` / `#F4F0FC` | `#3B148F` / `#7E52DB` / `#C7B1FF` / `#2C2733` / `#2A2232` |
| Inner highlight / drop line | `rgba(255,255,255,.9)` / `rgba(25,22,29,.04)` | `rgba(255,255,255,.05)` / `rgba(0,0,0,.25)` |
| Focus ring | 2 px surface gap, then 2 px accent at 55% | same |
| Type | display 30 / h1 22 / h2 15 / body 14 / small 13 / micro 12 px. Titles Urbanist 800 (bundled, OFL); body the system UI font 400. Page title -0.025em, headings -0.015em, numbers tabular, timecodes slashed zero | same |
| Radius / spacing | 14 / 10 / 8 px; gap 14, panel padding 16 px | same |
| Borders and shadows | 1 px borders; panels, cards and buttons add `inset 0 1px 0 hi` and `0 1px 0 hair`; no blur shadows | same |
| Motion | 150 ms ease on colour, border and transform; cards lift 1 px on hover; buttons drop 0.5 px when pressed | same |

Details: the selected scene gets a lilac wash, a 30% accent border and 3 px pixel-corner accents; the active tab has a dotted pixel underline (3 px on, 2 px off); empty state is a still pixel film-frame mark, title, one line, one primary button; loading is a skeleton with faint still pixels, no shimmer.

### Pattern rules (dither pixels)

A 4×4 Bayer ordered dither on a square grid (`ui/src/px/pixels.ts`, ported from the lab). Cells are squares with a gap; no circles, blur or glow.

| Where | Grid (pitch / square) | Moves? |
| --- | --- | --- |
| Home hero "Start a video" | 10 / 7 px | Yes: two slow sine waves; the title corner (620 × 190 px) fades to zero |
| Setup row while installing | 5 / 3.5 px | Yes, only near the progress edge |
| Scene card while the agent builds it | 3 / 2.3 px | Yes: fills bottom-up over 8 s, dissolves in over 1 s, holds 3 s |
| Render queue bar | 5 / 3.5 px | No |
| Ready line | 6 / 4 px, right 40% | No |
| Empty-state mark, skeleton posters | 4 / 3 px, 6 / 4 px | No |

- **One at a time:** the engine animates only the most visible canvas marked `anim`; every other canvas draws one still frame. Hidden tabs pause.
- **Never on** the timeline, inspector, preview, notes tray, behind text, or any dense UI.
- **Speed:** about 30 px/s for the hero wave, capped at about 30 fps.
- **Reduced motion:** under `prefers-reduced-motion: reduce` no loop runs; the hero draws t = 0 and a build card draws 60%.
- **Colour:** host accent shades only; no pink, no rainbow.

## Confirmed (task 1, 2026-11-23)

- Host modules reach the bundle as bare imports the dashboard's import map resolves (`react`, `react-dom`, `react/jsx-runtime`, `@kirocrew/app-sdk`); `ui/vite.config.ts` marks them external, like PPTX Maker. Each bundle is built on its own so `index.mjs` and `panel.mjs` are single files with no shared chunk.
- `useTheme()` returns `{ mode: 'dark' | 'light', accent, colorTheme }`; the root writes `mode` as `data-theme` and the CSS switches token sets. `useAppApi().raw` is the transport.
- `createChat` is not in this host's `kirocrew-app-sdk.d.ts` (only `useChatLauncher().openChat`). The page reads it off a namespace import and falls back to `openChat({ agent })` when it is missing (`ui/src/host.ts`).
- The app's CSS and the Urbanist font are imported `?inline` and injected once under a `.mc` root, so nothing depends on the dashboard's Tailwind.
- Screens call spec 01's `setup/*` routes and the spec 02/03/05 route shapes; a missing route (404) falls back to stand-in data (`ui/src/model/fake.ts`) with a status line saying so.
- Local harness: `cd ui && npm run dev` serves the page in a mock host frame (`?s=home|editor|setup|parts|panel&t=light|dark`).

## Testing

Light for now (owner, 2026-11-23: build first). `ui/tests/guards.test.ts` checks no hex colour in `parts/`, `pages/`, `editor/`, no italic or serif, and the four-built-in style filter. Per-part keyboard tests and the theme-switch test come later.
