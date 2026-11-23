/**
 * Token editor state (spec 06). Each control turns into a partial `tokens.json`
 * patch. Patches queue while the debounce waits, so they merge the same way the
 * backend merges them: objects merge, lists replace.
 */

import type { StyleTokens, TokenPatch } from '../model/types'

export interface FontChoice {
  family: string
  file: string
  weights: string
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/** Merge `b` into `a`: objects merge key by key, anything else (lists too) replaces. */
export function merge<T extends Record<string, unknown>>(a: T, b: TokenPatch): T {
  const out: Record<string, unknown> = { ...a }
  for (const [k, v] of Object.entries(b)) out[k] = isObj(v) && isObj(out[k]) ? merge(out[k] as Record<string, unknown>, v) : v
  return out as T
}

/** The colour roles the editor shows, in order. */
export const COLOR_ROLES = [
  { key: 'bg', label: 'Background' },
  { key: 'surface', label: 'Cards' },
  { key: 'text', label: 'Text' },
  { key: 'accent', label: 'Accent' },
  { key: 'highlight', label: 'Highlight' },
] as const

export type Slider = 'pace' | 'energy' | 'radius'

/**
 * Slider ranges. Shot length is guidance: the agents plan new videos' scenes around it,
 * while the sample's scenes keep their own timing, so its hint says so.
 */
export const SLIDERS: Record<Slider, { label: string; min: number; max: number; step: number; read: (t: StyleTokens) => number; unit: string; hint?: string }> = {
  pace: { label: 'Shot length for new videos', min: 0.5, max: 12, step: 0.1, unit: 's', read: (t) => t.motion?.shot_len ?? 4,
    hint: 'Videos made in this style plan their scenes around it. The sample keeps its timing.' },
  energy: { label: 'Energy', min: 0, max: 1, step: 0.05, unit: '', read: (t) => t.motion?.energy ?? 0.5 },
  radius: { label: 'Corner radius', min: 0, max: 80, step: 1, unit: 'px', read: (t) => t.shape?.radius ?? 12 },
}

const HEX = /^#[0-9a-fA-F]{6}$/

export function colorPatch(role: string, hex: string): TokenPatch {
  if (!HEX.test(hex)) throw new Error(`${hex} is not a colour`)
  return { palette: { [role]: hex.toLowerCase() } }
}

export function sliderPatch(s: Slider, value: number): TokenPatch {
  const { min, max } = SLIDERS[s]
  const v = Math.round(Math.max(min, Math.min(max, value)) * 100) / 100
  if (s === 'pace') return { motion: { shot_len: v } }
  if (s === 'energy') return { motion: { energy: v } }
  return { shape: { radius: v } }
}

export const easePatch = (ease: string): TokenPatch => ({ motion: { ease_out: ease } })

/**
 * One font for titles and body. `fonts` is left out: the backend adds the chosen font's
 * file and keeps the typewriter and hand faces (type.mono, type.hand) and theirs.
 */
export function fontPatch(font: FontChoice): TokenPatch {
  return { type: { display: { family: font.family }, body: { family: font.family } } }
}

/** Debounced writer: queue patches, flush one merged PUT after `wait` ms of quiet. */
export function patchQueue(write: (p: TokenPatch) => void, wait = 200) {
  let pending: TokenPatch | null = null
  let timer: ReturnType<typeof setTimeout> | null = null
  const flush = () => {
    timer = null
    const p = pending
    pending = null
    if (p) write(p)
  }
  return {
    push(p: TokenPatch) {
      pending = pending ? merge(pending, p) : p
      if (timer) clearTimeout(timer)
      timer = setTimeout(flush, wait)
    },
    flush() {
      if (timer) clearTimeout(timer)
      flush()
    },
  }
}

/** The measured palette as plain hex strings. */
export function swatches(palette: unknown): string[] {
  if (!Array.isArray(palette)) return []
  return palette.map((p) => (typeof p === 'string' ? p : isObj(p) && typeof p.hex === 'string' ? p.hex : '')).filter((h) => HEX.test(h))
}
