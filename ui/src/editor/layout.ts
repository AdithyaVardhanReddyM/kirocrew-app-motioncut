/**
 * Pure helpers for the editor: timeline lanes from the rows HyperFrames reads off
 * `data-start` / `data-duration`, file-local edit times, scene lines from
 * index.html, and variable groups. No DOM, so vitest runs them in Node.
 */

import type { Host, Note, Ratio, Timeline, TlRow, Variable } from '../model/types'

export interface Lane {
  key: string
  name: string
  rows: TlRow[]
  /** Rows inside the selected scene, drawn lighter. */
  inner?: boolean
}

const NAMES: Record<string, string> = { graphics: 'Scenes', captions: 'Captions', audio: 'Audio', video: 'Video' }
const MAX_INNER = 10

/**
 * One lane per top-level track (scenes, captions, audio), then one lane per
 * timed element inside the selected scene (`file` is that scene's `src`).
 */
export function lanes(tl: Timeline | null, sceneSrc?: string): Lane[] {
  if (!tl) return []
  const rows = tl.tracks.flatMap((t) => t.rows)
  const top = new Map<string, Lane>()
  for (const r of rows.filter((r) => !r.nested)) {
    const key = `${r.trackKind}:${r.trackIndex}`
    if (!top.has(key)) top.set(key, { key, name: NAMES[r.trackKind] ?? cap(r.trackKind), rows: [] })
    top.get(key)!.rows.push(r)
  }
  const host = rows.find((r) => !r.nested && r.src === sceneSrc)
  const inner = sceneSrc
    ? rows.filter((r) => r.nested && r.file === sceneSrc).slice(0, MAX_INNER)
      .map((r) => ({ key: r.ref, name: innerName(r, host?.id), rows: [r], inner: true }))
    : []
  return [...top.values(), ...inner]
}

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : 'Track')

/** "intro-stage" inside scene "intro" reads "Stage"; a label the agent wrote is kept. */
export function innerName(r: TlRow, sceneId?: string): string {
  if (r.label) return r.label
  const id = sceneId && r.id.startsWith(`${sceneId}-`) && r.id.length > sceneId.length + 1 ? r.id.slice(sceneId.length + 1) : r.id
  return cap(id.replace(/[-_]+/g, ' ').trim())
}

/**
 * How far a drag may move a clip: never before 0 in the film, nor before 0 in its
 * own file (an element inside a scene that starts at 0 there cannot go earlier).
 */
export const moveDelta = (r: TlRow, dx: number) => Math.max(-Math.min(r.start, r.absStart), dx)

/** Open notes in the order the tray and the preview pins number them: by time. */
export const openNotes = (notes: Note[]) => notes.filter((n) => n.status === 'open').sort((a, b) => a.time - b.time)

const RATIO: Record<Ratio, number> = { '16:9': 16 / 9, '9:16': 9 / 16, '1:1': 1, '4:5': 4 / 5 }

/** A thumbnail box for the video's ratio whose long side is *side* px. */
export function thumbBox(ratio: Ratio, side: number): { width: number; height: number } {
  const a = RATIO[ratio] ?? 16 / 9
  return a >= 1 ? { width: side, height: Math.round(side / a) } : { width: Math.round(side * a), height: side }
}

/** A film time as the row's own file counts it (HyperFrames edits take file-local times). */
export const localTime = (row: TlRow, abs: number) => round(row.start + (abs - row.absStart))

export const round = (v: number) => Math.round(v * 100) / 100

export interface SceneInfo {
  id: string
  /** Overlay tracks (captions) are not scenes: they span the film. */
  overlay: boolean
  /** The scene's first words, from its `data-variable-values`. */
  line: string
}

const HOST = /<div\b[^>]*\bdata-composition-src="[^"]*"[^>]*>/g
const ATTR = /\b([a-z-]+)=("([^"]*)"|'([^']*)')/g
const LINE_KEYS = ['headline', 'title', 'quote', 'text', 'tagline', 'brand', 'kicker']

const unescape = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')

/** Scene lines and overlay marks from index.html's scene hosts. */
export function sceneInfo(indexHtml: string): Record<string, SceneInfo> {
  const out: Record<string, SceneInfo> = {}
  for (const tag of indexHtml.match(HOST) ?? []) {
    const attrs: Record<string, string> = {}
    for (const m of tag.matchAll(ATTR)) attrs[m[1]] = unescape(m[3] ?? m[4] ?? '')
    if (!attrs.id) continue
    let values: Record<string, unknown> = {}
    try {
      values = JSON.parse(attrs['data-variable-values'] || '{}')
    } catch { /* agent-written; a bad value just means no line */ }
    const key = LINE_KEYS.find((k) => typeof values[k] === 'string' && values[k])
    const first = Object.values(values).find((v) => typeof v === 'string' && v)
    out[attrs.id] = { id: attrs.id, overlay: 'data-track-kind' in attrs, line: String((key ? values[key] : first) ?? '') }
  }
  return out
}

/** The scenes a card shows: hosts in film order, overlays left out. */
export function sceneCards(hosts: Host[], info: Record<string, SceneInfo>): Host[] {
  return hosts.filter((h) => !info[h.id]?.overlay).sort((a, b) => a.start - b.start)
}

export type VarGroup = 'Colours' | 'Type' | 'Layout' | 'Motion' | 'Captions' | 'Other'

const GROUPS: [VarGroup, RegExp][] = [
  ['Type', /font|weight|case|tracking|size/],
  ['Layout', /margin|text-max|radius|stroke|shadow/],
  ['Motion', /enter|exit|ease|energy|stagger|shot|hold/],
  ['Captions', /caption|wpm/],
]

/** Variables grouped for the inspector, in the style's own order. */
export function groupVariables(vars: Variable[]): [VarGroup, Variable[]][] {
  const out = new Map<VarGroup, Variable[]>()
  for (const v of vars) {
    const g: VarGroup = v.type === 'color' ? 'Colours' : GROUPS.find(([, re]) => re.test(v.id))?.[0] ?? 'Other'
    out.set(g, [...(out.get(g) ?? []), v])
  }
  const order: VarGroup[] = ['Colours', 'Type', 'Layout', 'Motion', 'Captions', 'Other']
  return order.filter((g) => out.has(g)).map((g) => [g, out.get(g)!])
}

/** The video's own colour for `id`, for scene stills drawn in the video's palette. */
export const varColor = (vars: Variable[], id: string, fallback: string) => {
  const v = vars.find((x) => x.id === id && x.type === 'color')
  return typeof v?.default === 'string' ? v.default : fallback
}

/** "12.4 MB" */
export function bytes(n: number): string {
  if (!n) return '0 B'
  const u = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(u.length - 1, Math.floor(Math.log(n) / Math.log(1024)))
  return `${(n / 1024 ** i).toFixed(i ? 1 : 0)} ${u[i]}`
}
