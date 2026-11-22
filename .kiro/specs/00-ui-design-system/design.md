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

## Visual direction

**TBD.** The design-lab item fills this section: palette roles, type scale, spacing scale, radius, elevation, motion. It works on a separate dummy page and does not change the app. Until then `tokens.ts` holds neutral values mapped to host theme values.

## Testing

Vitest for parts. One test per part for keyboard use and accessible name. One test that switches the mocked theme and checks a part re-renders with the new colours.
