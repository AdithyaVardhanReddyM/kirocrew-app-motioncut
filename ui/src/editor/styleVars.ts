/**
 * The style's settings (the `--mc-*` variables in index.html) as the Style tab
 * shows them: a plain name, what each one changes, and the control that fits
 * its values. Pure data and helpers, no DOM, so vitest runs them in Node.
 *
 * Values the blocks read are the ones listed here (blocks/<name>/block.html):
 * enter modes in title-card, exits in big-number, caption looks in caption-track.
 */

import type { Variable } from '../model/types'

export type Group = 'Colours' | 'Chart colours' | 'Type' | 'Sizes' | 'Layout' | 'Motion' | 'Captions' | 'Other'

export type Control =
  | { kind: 'color' }
  | { kind: 'font' }
  | { kind: 'weight' }
  | { kind: 'choice'; options: { value: string; label: string }[] }
  | { kind: 'range'; min: number; max: number; step: number; unit?: string }
  | { kind: 'switch' }
  | { kind: 'text' }

export interface VarMeta {
  name: string
  hint: string
  group: Group
  control: Control
}

const opts = (...pairs: [string, string][]) => pairs.map(([value, label]) => ({ value, label }))
const range = (min: number, max: number, step: number, unit?: string): Control => ({ kind: 'range', min, max, step, unit })

const EASE_IN = opts(['power1.in', 'Gentle'], ['power2.in', 'Smooth'], ['power3.in', 'Strong'], ['power4.in', 'Sharp'],
  ['sine.in', 'Soft'], ['expo.in', 'Snappy'], ['back.in', 'Wind-up'], ['none', 'Linear'])
const EASE_OUT = opts(['power1.out', 'Gentle'], ['power2.out', 'Smooth'], ['power3.out', 'Strong'], ['power4.out', 'Sharp'],
  ['sine.out', 'Soft'], ['expo.out', 'Snappy'], ['back.out', 'Overshoot'], ['elastic.out', 'Bouncy'], ['none', 'Linear'])

const META: Record<string, VarMeta> = {
  'mc-bg': { name: 'Background', hint: 'Behind every scene', group: 'Colours', control: { kind: 'color' } },
  'mc-surface': { name: 'Cards', hint: 'Cards, panels and tiles', group: 'Colours', control: { kind: 'color' } },
  'mc-text': { name: 'Text', hint: 'Headlines and body words', group: 'Colours', control: { kind: 'color' } },
  'mc-muted': { name: 'Soft text', hint: 'Labels and small print', group: 'Colours', control: { kind: 'color' } },
  'mc-line': { name: 'Lines', hint: 'Rules, borders, arrows', group: 'Colours', control: { kind: 'color' } },
  'mc-accent': { name: 'Accent', hint: 'The one colour that stands out', group: 'Colours', control: { kind: 'color' } },
  'mc-on-accent': { name: 'On accent', hint: 'Words on accent fills', group: 'Colours', control: { kind: 'color' } },
  'mc-highlight': { name: 'Highlight', hint: 'Marker behind key words', group: 'Colours', control: { kind: 'color' } },
  'mc-on-highlight': { name: 'On highlight', hint: 'Words on the marker', group: 'Colours', control: { kind: 'color' } },

  'mc-font-display': { name: 'Headline font', hint: 'Titles, big numbers', group: 'Type', control: { kind: 'font' } },
  'mc-weight-display': { name: 'Headline weight', hint: 'How bold titles are', group: 'Type', control: { kind: 'weight' } },
  'mc-font-body': { name: 'Body font', hint: 'Everything else', group: 'Type', control: { kind: 'font' } },
  'mc-weight-body': { name: 'Body weight', hint: 'How bold body words are', group: 'Type', control: { kind: 'weight' } },
  'mc-font-mono': { name: 'Typewriter font', hint: 'Typed-out lines and code', group: 'Type', control: { kind: 'font' } },
  'mc-weight-mono': { name: 'Typewriter weight', hint: '', group: 'Type', control: { kind: 'weight' } },
  'mc-font-hand': { name: 'Handwriting font', hint: 'Scribbled notes', group: 'Type', control: { kind: 'font' } },
  'mc-weight-hand': { name: 'Handwriting weight', hint: '', group: 'Type', control: { kind: 'weight' } },
  'mc-case': { name: 'Headline case', hint: 'Turn titles to capitals', group: 'Type',
    control: { kind: 'choice', options: opts(['none', 'As typed'], ['uppercase', 'UPPER'], ['lowercase', 'lower'], ['capitalize', 'Title']) } },
  'mc-tracking': { name: 'Headline spacing', hint: 'Space between letters', group: 'Type', control: range(-0.08, 0.2, 0.005, 'em') },

  'mc-size-display': { name: 'Hero', hint: 'Big numbers and one-word shots', group: 'Sizes', control: range(48, 320, 1, 'px') },
  'mc-size-title': { name: 'Title', hint: 'Scene titles', group: 'Sizes', control: range(24, 180, 1, 'px') },
  'mc-size-body': { name: 'Body', hint: 'Sentences and labels', group: 'Sizes', control: range(16, 90, 1, 'px') },
  'mc-size-caption': { name: 'Captions', hint: 'Subtitles over the video', group: 'Sizes', control: range(20, 100, 1, 'px') },
  'mc-size-figure': { name: 'Figures', hint: 'Counters and stats', group: 'Sizes', control: range(80, 480, 1, 'px') },

  'mc-margin': { name: 'Edge margin', hint: 'Space kept clear around the frame', group: 'Layout', control: range(0, 240, 2, 'px') },
  'mc-text-max': { name: 'Text width', hint: 'How wide a line can run', group: 'Layout', control: range(30, 100, 1, '%') },
  'mc-radius': { name: 'Corners', hint: 'Rounding of cards and tiles', group: 'Layout', control: range(0, 64, 1, 'px') },
  'mc-stroke': { name: 'Card border', hint: 'Outline around cards', group: 'Layout', control: range(0, 12, 1, 'px') },
  'mc-shadow': { name: 'Card shadow', hint: 'Depth under cards', group: 'Layout',
    control: { kind: 'choice', options: opts(['none', 'None'], ['0 4px 10px rgba(0, 0, 0, 0.12)', 'Light'],
      ['0 8px 18px rgba(20, 18, 18, 0.18)', 'Soft'], ['0 18px 40px rgba(0, 0, 0, 0.32)', 'Deep']) } },

  'mc-enter': { name: 'Entrance', hint: 'How words and cards come in', group: 'Motion',
    control: { kind: 'choice', options: opts(['rise', 'Rise'], ['pop', 'Pop'], ['slide', 'Slide'], ['fade', 'Fade'], ['scale', 'Zoom out'], ['wipe', 'Wipe'], ['blur', 'Blur in']) } },
  'mc-exit': { name: 'Exit', hint: 'How they leave', group: 'Motion',
    control: { kind: 'choice', options: opts(['fade', 'Fade'], ['drop', 'Drop'], ['slide', 'Slide'], ['none', 'Cut']) } },
  'mc-ease-out': { name: 'Arrival feel', hint: 'How moves settle into place', group: 'Motion', control: { kind: 'choice', options: EASE_OUT } },
  'mc-ease-in': { name: 'Exit feel', hint: 'How moves speed away', group: 'Motion', control: { kind: 'choice', options: EASE_IN } },
  'mc-energy': { name: 'Energy', hint: 'Calm and slow ↔ lively and quick', group: 'Motion', control: range(0, 1, 0.05) },
  'mc-stagger': { name: 'Stagger', hint: 'Gap between items arriving', group: 'Motion', control: range(0, 0.4, 0.01, 's') },
  'mc-shot-len': { name: 'Typical scene', hint: 'Used by the agent when it plans timing', group: 'Motion', control: range(1, 10, 0.1, 's') },
  'mc-hold': { name: 'Hold before a cut', hint: 'Rest after the last move', group: 'Motion', control: range(0, 3, 0.1, 's') },

  'mc-captions': { name: 'Captions', hint: 'Subtitles for narration', group: 'Captions', control: { kind: 'switch' } },
  'mc-caption-position': { name: 'Position', hint: '', group: 'Captions',
    control: { kind: 'choice', options: opts(['top', 'Top'], ['center', 'Middle'], ['bottom', 'Bottom']) } },
  'mc-caption-style': { name: 'Look', hint: '', group: 'Captions',
    control: { kind: 'choice', options: opts(['box', 'Boxed'], ['plain', 'Plain'], ['pop', 'Bold pop']) } },
  'mc-wpm': { name: 'Narration pace', hint: 'Words a minute, when there is no voice timing', group: 'Captions', control: range(100, 240, 5, 'wpm') },
}

const SERIES = /^mc-series-(\d+)$/

/** The name, hint, group and control for a variable; unknown ones fall back on their type. */
export function metaOf(v: Variable): VarMeta {
  const known = META[v.id]
  if (known) return known
  const n = SERIES.exec(v.id)
  if (n) return { name: `Series ${n[1]}`, hint: '', group: 'Chart colours', control: { kind: 'color' } }
  const name = v.label.replace(/^Colour: /, '') || v.id
  if (v.type === 'color') return { name, hint: '', group: 'Colours', control: { kind: 'color' } }
  if (v.type === 'boolean') return { name, hint: '', group: 'Other', control: { kind: 'switch' } }
  if (v.type === 'number') {
    const x = Math.abs(Number(v.default)) || 1
    return { name, hint: '', group: 'Other', control: range(0, Math.max(1, x * 3), x < 2 ? 0.01 : 1) }
  }
  return { name, hint: '', group: 'Other', control: { kind: 'text' } }
}

const ORDER: Group[] = ['Colours', 'Chart colours', 'Type', 'Sizes', 'Layout', 'Motion', 'Captions', 'Other']

/** Variables by group, in the tab's order; each group keeps the style's own order. */
export function styleGroups(vars: Variable[]): [Group, Variable[]][] {
  const out = new Map<Group, Variable[]>()
  for (const v of vars) {
    const g = metaOf(v).group
    out.set(g, [...(out.get(g) ?? []), v])
  }
  return ORDER.filter((g) => out.has(g)).map((g) => [g, out.get(g)!])
}

/**
 * Motion and caption settings are read by the scenes' scripts when the video
 * loads, so they need a reload. Everything else is CSS and shows at once.
 */
export const needsReload = (id: string) => metaOf({ id, type: 'string', label: '', default: '' }).group === 'Motion'
  || metaOf({ id, type: 'string', label: '', default: '' }).group === 'Captions'

/** What the runtime writes into the CSS variable (HyperFrames strips these characters too). */
export const cssValue = (v: Variable['default']) => String(v).replace(/[;{}<>\r\n]/g, '')

/** Font families the project loads (`@font-face` in index.html), in file order. */
export function fontFamilies(indexHtml: string): string[] {
  const out: string[] = []
  for (const m of indexHtml.matchAll(/@font-face\s*{[^}]*font-family:\s*["']?([^"';}]+)["']?/g)) {
    const f = m[1].trim()
    if (f && !out.includes(f)) out.push(f)
  }
  return out
}

/** `"Inter", sans-serif` → `Inter`. */
export const firstFamily = (stack: string) => stack.split(',')[0].trim().replace(/^["']|["']$/g, '')

/** A font stack with *family* first, keeping the old stack's fallbacks. */
export function withFamily(stack: string, family: string): string {
  const rest = stack.split(',').slice(1).map((s) => s.trim()).filter(Boolean)
  return [`"${family}"`, ...(rest.length ? rest : ['system-ui'])].join(', ')
}
