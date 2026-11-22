/**
 * Typed client for the app's own routes under `/api/apps/motioncut`. Every call
 * goes through the host's permission-scoped client (`useAppApi()`), which the
 * page root hands to `setTransport`.
 *
 * Fallback: a route that is not there yet (404, or no route table at all) answers
 * with the stand-in data from `fake.ts` and `demo: true`, so the screen still
 * renders and says it is showing sample data. Any other failure is thrown.
 * shortcut: the fallback per route goes once its spec (01, 02, 03, 05) merges.
 */

import type { AppApi } from '@kirocrew/app-sdk'
import { BUILTIN_STYLE_IDS, FAKE_PROJECT, FAKE_PROJECTS, FAKE_SETUP_BUSY, FAKE_STYLES } from './fake'
import type { Project, ProjectSummary, Ratio, RenderFormat, RenderQuality, SetupStatus, StyleSummary } from './types'

export const API_BASE = '/api/apps/motioncut'

export interface Answer<T> {
  data: T
  demo: boolean
}

type Transport = Pick<AppApi, 'raw'>

const sameOrigin: Transport = {
  async raw(path, init) {
    const r = await fetch(path, { credentials: 'same-origin', ...init })
    if (!r.ok) {
      const body = await r.text().catch(() => r.statusText)
      throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status, body })
    }
    return r
  },
}

let transport: Transport = sameOrigin
let fakeMode = false

export function setTransport(next: Transport | null): void {
  transport = next ?? sameOrigin
}

/** The local harness forces stand-in data for every call. */
export function useFakeData(on: boolean): void {
  fakeMode = on
}

/** True only in the local harness, where sample data is the point and needs no notice. */
export function isHarness(): boolean {
  return fakeMode
}

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
  }
}

function statusOf(err: unknown): number {
  return err && typeof err === 'object' && typeof (err as { status?: unknown }).status === 'number'
    ? (err as { status: number }).status
    : 0
}

/** The backend's own `error` text when it sent the JSON contract, else the status. */
function messageOf(err: unknown): string {
  const body = (err as { body?: unknown })?.body
  if (typeof body === 'string') {
    try {
      const parsed = JSON.parse(body)
      if (parsed && typeof parsed.error === 'string') return parsed.error
    } catch {
      /* not JSON */
    }
  }
  const s = statusOf(err)
  return s ? `The app answered ${s}.` : 'Kiro Crew could not be reached.'
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  try {
    const res = await transport.raw(`${API_BASE}${path}`, init)
    if (res.status === 204) return undefined as T
    return (await res.json()) as T
  } catch (err) {
    throw new ApiError(messageOf(err), statusOf(err))
  }
}

const missing = (err: unknown) => err instanceof ApiError && (err.status === 404 || err.status === 405)

async function withFallback<T>(path: string, fake: () => T): Promise<Answer<T>> {
  if (fakeMode) return { data: fake(), demo: true }
  try {
    return { data: await call<T>(path), demo: false }
  } catch (err) {
    if (missing(err)) return { data: fake(), demo: true }
    throw err
  }
}

function post<T>(path: string, body?: unknown): Promise<T> {
  return call<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

/** A write that is a no-op in demo mode (the route is not there yet). */
async function act<T>(demo: boolean, path: string, body?: unknown): Promise<T | undefined> {
  if (demo || fakeMode) return undefined
  return post<T>(path, body)
}

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T

// ── spec 01: setup ─────────────────────────────────────────────────────────

export let fakeSetup: SetupStatus = FAKE_SETUP_BUSY
export function setFakeSetup(next: SetupStatus): void {
  fakeSetup = next
}

export const setup = {
  status: () => withFallback<SetupStatus>('/setup/status', () => clone(fakeSetup)),
  install: (demo: boolean, row: string) => act(demo, `/setup/${encodeURIComponent(row)}/install`),
  cancel: (demo: boolean, row: string) => act(demo, `/setup/${encodeURIComponent(row)}/cancel`),
  useSystemFfmpeg: (demo: boolean) => act(demo, '/setup/ffmpeg/use-system'),
}

// ── spec 02: projects ──────────────────────────────────────────────────────

export let fakeProjects: ProjectSummary[] = FAKE_PROJECTS
export function setFakeProjects(next: ProjectSummary[]): void {
  fakeProjects = next
}

/** Spec 02's project card (`backend/projects.py` `card`). */
interface WireCard {
  id: string
  title?: string
  ratio?: string
  style?: string
  duration?: number
  lastRender?: { format?: string; quality?: string; at?: string } | string | null
}

/** Spec 02's `GET projects/{id}` (`backend/projects.py` `read`). */
interface WireProject {
  project?: { id?: string; title?: string; ratio?: string; style?: string; chat?: { slotKey?: string } | null }
  duration?: number
  scenes?: { id?: string; start?: number; duration?: number }[]
  openNotes?: { id?: string; text?: string; at?: number; scene?: string; x?: number; y?: number }[]
}

const RATIOS: Ratio[] = ['16:9', '9:16', '1:1', '4:5']
const asRatio = (r: unknown): Ratio => (RATIOS.includes(r as Ratio) ? (r as Ratio) : '16:9')
const styleName = (id: string) => id.split(/[-_]/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')

function renderLine(r: WireCard['lastRender']): string {
  if (!r) return 'Not rendered yet'
  if (typeof r === 'string') return r
  return ['Rendered', [r.format?.toUpperCase(), r.quality].filter(Boolean).join(' ')].filter(Boolean).join(' · ')
}

export function fromCard(c: WireCard): ProjectSummary {
  // shortcut: no poster until spec 03's files route serves poster.png.
  return { id: c.id, title: c.title || c.id, length: c.duration ?? 0, ratio: asRatio(c.ratio), style: styleName(c.style ?? ''), lastRender: renderLine(c.lastRender) }
}

/** Fill the editor shape from spec 02's read; spec 03 adds variables, tracks and renders. */
export function fromWire(id: string, w: WireProject): Project {
  const meta = w.project ?? {}
  const hosts = (w.scenes ?? []).filter((h) => h.id)
  const scenes = hosts.map((h) => ({ id: h.id!, text: h.id!, length: h.duration ?? 0, state: 'ready' as const }))
  return {
    id,
    title: meta.title || id,
    ratio: asRatio(meta.ratio),
    style: { id: meta.style ?? '', name: styleName(meta.style ?? '') || 'No style', swatch: 'transparent' },
    slotKey: meta.chat?.slotKey || undefined,
    length: w.duration ?? 0,
    scenes,
    variables: [],
    tracks: scenes.length
      ? [{ name: 'Scenes', kind: 'clips', clips: hosts.map((h, i) => ({ id: `c-${h.id}`, start: h.start ?? 0, end: (h.start ?? 0) + (h.duration ?? 0), label: `${i + 1} ${h.id}`, tone: 'n' as const, scene: h.id })) }]
      : [],
    cuts: hosts.slice(1).map((h) => h.start ?? 0),
    notes: (w.openNotes ?? []).filter((n) => n.id && n.text).map((n) => ({ id: n.id!, text: n.text!, at: n.at ?? 0, scene: n.scene ?? '', x: n.x ?? 50, y: n.y ?? 50 })),
    renders: [],
    saved: true,
  }
}

export const projects = {
  list: async (): Promise<Answer<ProjectSummary[]>> => {
    const a = await withFallback<{ projects: WireCard[] } | ProjectSummary[]>('/projects', () => clone(fakeProjects))
    return a.demo ? (a as Answer<ProjectSummary[]>) : { demo: false, data: ((a.data as { projects?: WireCard[] }).projects ?? []).map(fromCard) }
  },
  get: async (id: string): Promise<Answer<Project>> => {
    const a = await withFallback<WireProject | Project>(`/projects/${encodeURIComponent(id)}`, () => ({ ...clone(FAKE_PROJECT), id }))
    return a.demo ? (a as Answer<Project>) : { demo: false, data: fromWire(id, a.data as WireProject) }
  },
}

// ── spec 03: editor ────────────────────────────────────────────────────────

export const editor = {
  render: (demo: boolean, id: string, body: { format: RenderFormat; quality: RenderQuality; fps: number }) =>
    act(demo, `/projects/${encodeURIComponent(id)}/render`, body),
  cancelRender: (demo: boolean, id: string, job: string) =>
    act(demo, `/projects/${encodeURIComponent(id)}/render`, { cancel: job }),
  notes: (demo: boolean, id: string, body: unknown) => act(demo, `/projects/${encodeURIComponent(id)}/notes`, body),
  variables: (demo: boolean, id: string, body: unknown) => act(demo, `/projects/${encodeURIComponent(id)}/variables`, body),
  timeline: (demo: boolean, id: string, body: unknown) => act(demo, `/projects/${encodeURIComponent(id)}/timeline`, body),
}

// ── spec 05: styles ────────────────────────────────────────────────────────

/** Built-ins are cut to the four shipped styles; learned styles all show. */
export function shownStyles(list: StyleSummary[]): StyleSummary[] {
  const order = BUILTIN_STYLE_IDS as readonly string[]
  const built = list.filter((s) => s.builtIn && order.includes(s.id)).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
  return [...built, ...list.filter((s) => !s.builtIn)]
}

export const styles = {
  list: async () => {
    const a = await withFallback<StyleSummary[]>('/styles', () => clone(FAKE_STYLES))
    return { ...a, data: shownStyles(a.data) }
  },
}
