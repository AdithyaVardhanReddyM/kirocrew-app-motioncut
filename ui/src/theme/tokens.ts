/**
 * Motioncut design tokens: direction "D2 · Native+" (spec 00, design.md
 * "Visual direction"). The ONE place colours, sizes and motion live; parts and
 * screens only read the CSS variables this file writes. Values are copied from
 * the design lab (motioncut-design-lab/index.html, `[data-dir=native2]`).
 */

export type Mode = 'light' | 'dark'

/**
 * Light or dark from whatever the host reports. The host writes
 * `<html data-theme="{colorTheme}-{mode}" data-mode="{mode}">` (for example
 * `kiro-dark`), and its `useTheme().mode` passes `data-theme` through as is,
 * so `mode` is often `kiro-dark`, not `dark`. Plain `dark` and `light` still work.
 */
export function modeOf(raw: string | null | undefined): Mode {
  return /(^|-)dark$/.test((raw ?? '').trim().toLowerCase()) ? 'dark' : 'light'
}

/** Colour roles, per theme. D's host colours plus what D2 adds. */
export const COLORS: Record<Mode, Record<string, string>> = {
  light: {
    page: '#FFFFFF', surface: '#FFFFFF', sunk: '#F7F7F8',
    ink: '#19161D', 'ink-2': '#4A464F', 'ink-3': '#5E5966',
    line: '#E4E4E7', 'line-strong': '#D4D4D8',
    green: '#DDF2D9', yellow: '#FBF2C6', blue: '#DCEBF8', lilac: '#ECE3FF',
    'green-ink': '#00703A', 'yellow-ink': '#7A6700', 'blue-ink': '#1D4F78', 'lilac-ink': '#6A2FD6',
    accent: '#8E48FF', 'accent-hover': '#7A35E0', 'accent-ink': '#FFFFFF',
    'track-ink': '#19161D',
    'px-deep': '#5A22CC', 'px-mid': '#B592FF', 'px-pale': '#E6DAFF', 'px-faint': '#EEEBF3', 'px-bg': '#F4F0FC',
    'hero-a': '#8E48FF', 'hero-b': '#7432E6',
    hi: 'rgba(255,255,255,.9)', hair: 'rgba(25,22,29,.04)',
    'primary-drop': 'rgba(60,20,140,.18)', 'frame-shadow': 'rgba(0,0,0,.10)',
    'ready-opacity': '.9',
  },
  dark: {
    page: '#19161D', surface: '#211D25', sunk: '#28242E',
    ink: '#F2F1F4', 'ink-2': '#DCDADF', 'ink-3': '#938F9B',
    line: '#352F3D', 'line-strong': '#4A464F',
    green: '#1E3A2A', yellow: '#3F3820', blue: '#1D3247', lilac: '#33264D',
    'green-ink': '#A9E4BF', 'yellow-ink': '#EEDC98', 'blue-ink': '#B8D7F2', 'lilac-ink': '#D6BFFF',
    accent: '#9F63FF', 'accent-hover': '#8E48FF', 'accent-ink': '#FFFFFF',
    'track-ink': '#F2F1F4',
    'px-deep': '#3B148F', 'px-mid': '#7E52DB', 'px-pale': '#C7B1FF', 'px-faint': '#2C2733', 'px-bg': '#2A2232',
    'hero-a': '#6F33DB', 'hero-b': '#5524B5',
    hi: 'rgba(255,255,255,.05)', hair: 'rgba(0,0,0,.25)',
    'primary-drop': 'rgba(0,0,0,.3)', 'frame-shadow': 'rgba(0,0,0,.35)',
    'ready-opacity': '.18',
  },
}

/** Sizes, type, radius and motion. Same in both themes. */
export const SIZES: Record<string, string> = {
  'r-lg': '14px', 'r-md': '10px', 'r-sm': '8px',
  gap: '14px', pad: '16px',
  't-display': '30px', 't-h1': '22px', 't-h2': '15px', 't-body': '14px', 't-small': '13px', 't-micro': '12px',
  'w-display': '800', 'w-head': '700', 'w-body': '400',
  dur: '150ms',
  font: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
  'font-display': '"Urbanist", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
  'font-mono': 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
}

/** The dither pattern's numbers (CHOICES.md, "Pattern rules"). */
export const PIXELS = {
  fpsIntervalMs: 33,
  hero: { pitch: 10, square: 7, quietW: 760, quietH: 190, paleMax: 0.72, deepMax: 0.55 },
  prog: { pitch: 5, square: 3.5, edge: 0.07 },
  build: { pitch: 3, square: 2.3, cycle: 12, fill: 8, still: 0.6 },
  ready: { pitch: 6, square: 4 },
  mark: { pitch: 4, square: 3 },
  skel: { pitch: 6, square: 4 },
}

function block(vars: Record<string, string>): string {
  return Object.entries(vars).map(([k, v]) => `--${k}:${v};`).join('')
}

/** CSS custom properties for both themes, scoped to the app root. */
export function tokenCss(): string {
  return (
    `.mc{${block(SIZES)}--ring:color-mix(in srgb, var(--accent) 55%, transparent);}` +
    `.mc[data-theme=light]{${block(COLORS.light)}}` +
    `.mc[data-theme=dark]{${block(COLORS.dark)}}`
  )
}
