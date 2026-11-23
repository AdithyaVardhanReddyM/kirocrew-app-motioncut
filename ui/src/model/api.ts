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
import { BUILTIN_STYLE_IDS, FAKE_PROJECTS, FAKE_SETUP_BUSY, FAKE_STYLES } from './fake'
import type {
  DraftView, Host, Job, KeyCheck, Note, ProjectFile, ProjectFiles, ProjectRead, SceneFields, ProjectSummary, Ratio, RenderFormat, RenderQuality, RenderReport, SetupStatus, StyleSummary,
  StyleTokens, Timeline, TokenPatch, Variable, Voice, VoiceSettings, VoiceSettingsRead,
} from './types'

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
  poster?: string | null
  updatedAt?: string
  chat?: { slotKey?: string } | null
}

const RATIOS: Ratio[] = ['16:9', '9:16', '1:1', '4:5']
const asRatio = (r: unknown): Ratio => (RATIOS.includes(r as Ratio) ? (r as Ratio) : '16:9')
const styleName = (id: string) => id.split(/[-_]/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')

function renderLine(r: WireCard['lastRender']): string {
  if (!r) return 'Not rendered yet'
  if (typeof r === 'string') return r
  return ['Rendered', [r.format?.toUpperCase(), r.quality].filter(Boolean).join(' ')].filter(Boolean).join(' · ')
}

/** The project's own still (written by its first snapshot), else its style's thumbnail. */
function posterOf(c: WireCard): string | undefined {
  if (c.poster) return `${fileUrl(c.id, c.poster)}?v=${encodeURIComponent(c.updatedAt ?? '')}`
  return c.style ? `${API_BASE}/styles/${encodeURIComponent(c.style)}/thumb.png` : undefined
}

export function fromCard(c: WireCard): ProjectSummary {
  return { id: c.id, title: c.title || c.id, length: c.duration ?? 0, ratio: asRatio(c.ratio), style: styleName(c.style ?? ''),
    lastRender: renderLine(c.lastRender), poster: posterOf(c), linked: !!c.chat?.slotKey, updatedAt: c.updatedAt }
}

export const projects = {
  list: async (): Promise<Answer<ProjectSummary[]>> => {
    const a = await withFallback<{ projects: WireCard[] } | ProjectSummary[]>('/projects', () => clone(fakeProjects))
    return a.demo ? (a as Answer<ProjectSummary[]>) : { demo: false, data: ((a.data as { projects?: WireCard[] }).projects ?? []).map(fromCard) }
  },
  /** Ties a project to a chat (the Video tab's "Show here"); `slotKey` is the chat's session key. */
  link: (id: string, slotKey: string) => send<unknown>('PUT', `/projects/${encodeURIComponent(id)}/chat`, { slotKey, agent: '' }),
  /** Moves the project to Motioncut's deleted-projects folder, cleared after `days`. 409 while a job runs. */
  remove: (id: string) => send<{ deleted: string; bin: string; days: number }>('DELETE', `/projects/${encodeURIComponent(id)}`),
}

// ── spec 03: editor ────────────────────────────────────────────────────────

type FakeRoute = (method: string, path: string, body?: unknown) => unknown

let fakeRoute: FakeRoute | null = null

/** The local harness answers the editor's JSON routes from memory. */
export function setFakeRoute(next: FakeRoute | null): void {
  fakeRoute = next
}

async function send<T>(method: string, path: string, body?: unknown): Promise<T> {
  if (fakeMode && fakeRoute) {
    try {
      return structuredClone(fakeRoute(method, path, body)) as T
    } catch (err) {
      throw new ApiError((err as Error).message, 400)
    }
  }
  return call<T>(path, body === undefined && method === 'GET' ? undefined : {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

const at = (id: string) => `/projects/${encodeURIComponent(id)}`

/** URL of a project file, for the player and stills (read only, served by the app). */
export const fileUrl = (id: string, rel: string) =>
  `${API_BASE}${at(id)}/files/${rel.split('/').map(encodeURIComponent).join('/')}`
export const PLAYER_URL = `${API_BASE}/player/hyperframes-player.js`
export const RUNTIME_URL = `${API_BASE}/player/hyperframe.runtime.iife.js`

/** Spec 03's routes. Each write answers with the new state, so the page re-reads less. */
export const editor = {
  read: (id: string) => send<ProjectRead>('GET', at(id)),
  changed: (id: string) => send<{ changed: number }>('GET', `${at(id)}/changed`),
  timeline: (id: string) => send<Timeline>('GET', `${at(id)}/timeline`),
  edit: (id: string, body: { op: 'move' | 'trim' | 'split' | 'delete'; ref: string; time?: number; start?: number; end?: number; duration?: number }) =>
    send<Timeline>('POST', `${at(id)}/timeline`, body),
  undo: (id: string) => send<{ undone: string }>('POST', `${at(id)}/undo`),
  variables: (id: string) => send<{ variables: Variable[] }>('GET', `${at(id)}/variables`),
  setVariables: (id: string, values: Record<string, Variable['default']>) =>
    send<{ variables: Variable[] }>('PUT', `${at(id)}/variables`, { values }),
  order: (id: string, order: string[]) => send<{ scenes: Host[]; duration: number }>('PUT', `${at(id)}/scenes/order`, { order }),
  text: (id: string, file: string, element: string, text: string) =>
    send<{ ok: true }>('PUT', `${at(id)}/text`, { file, id: element, text }),
  notes: (id: string) => send<{ notes: Note[] }>('GET', `${at(id)}/notes`),
  addNote: (id: string, body: {
    time: number; text: string; spot: { x: number; y: number }; circle?: { x: number; y: number; r: number }
    stroke?: [number, number][]; target?: string
  }) =>
    send<{ note: Note }>('POST', `${at(id)}/notes`, body),
  removeNote: (id: string, note: string) => send<{ removed: string }>('POST', `${at(id)}/notes/${encodeURIComponent(note)}/remove`),
  sendNotes: (id: string) => send<{ message: string; notes: Note[]; stills: string[] }>('POST', `${at(id)}/notes/send`),
  render: (id: string, body: { format: RenderFormat; quality: RenderQuality; fps: number }) =>
    send<{ job: string }>('POST', `${at(id)}/render`, body),
  renders: (id: string) => send<{ renders: RenderReport[]; folder: string }>('GET', `${at(id)}/renders`),
  reveal: (id: string, n: number) => send<{ shown: string }>('POST', `${at(id)}/renders/${n}/reveal`),
  /** Render n's file as a download (an anchor `href`, not a fetch: renders can be hundreds of MB). PNG frames come zipped. */
  downloadUrl: (id: string, n: number) => `${API_BASE}${at(id)}/renders/${n}/download`,
  jobs: (id: string) => send<{ jobs: Job[] } | Job[]>('GET', `${at(id)}/jobs`).then((a) => (Array.isArray(a) ? a : a.jobs ?? [])),
  job: (id: string, job: string) => send<Job>('GET', `${at(id)}/jobs/${encodeURIComponent(job)}`),
  cancel: (id: string, job: string) => send<unknown>('POST', `${at(id)}/jobs/${encodeURIComponent(job)}/cancel`),
  /** A scene's fields (its words, pictures and options) and their values in this video. */
  sceneFields: (id: string, scene: string) => send<SceneFields>('GET', `${at(id)}/scenes/${encodeURIComponent(scene)}/fields`),
  setSceneFields: (id: string, scene: string, values: Record<string, string | number | boolean>) =>
    send<SceneFields>('PUT', `${at(id)}/scenes/${encodeURIComponent(scene)}/fields`, { values }),
  /** The Files panel: assets/, audio/, compositions/, renders/. */
  files: (id: string) => send<ProjectFiles>('GET', `${at(id)}/files`),
  /** Adds files to assets/ (or a folder inside it). Answers what was saved, renamed if the name was taken. */
  addFiles: async (id: string, files: File[], folder = 'assets'): Promise<{ added: ProjectFile[] }> => {
    if (fakeMode && fakeRoute) return send('POST', `${at(id)}/files`, { folder, names: files.map((f) => [f.name, f.size]) })
    const form = new FormData()
    form.append('folder', folder)
    for (const f of files) form.append('file', f, f.name)
    return call(`${at(id)}/files`, { method: 'POST', body: form })
  },
  removeFile: (id: string, path: string) => send<{ removed: string }>('POST', `${at(id)}/files/remove`, { path }),
  /** The raw text of a project file (index.html, a scene), for scene lines and text edits. */
  source: async (id: string, rel: string): Promise<string> => {
    if (fakeMode) {
      const r = await fetch(fileUrl(id, rel))
      return r.ok ? r.text() : ''
    }
    const r = await transport.raw(fileUrl(id, rel))
    return r.text()
  },
}

// ── spec 04: voice and music settings ──────────────────────────────────────

export const voice = {
  read: () => send<VoiceSettingsRead>('GET', '/settings/voice'),
  save: (changes: Partial<VoiceSettings>) => send<{ settings: VoiceSettings }>('PUT', '/settings/voice', changes),
  voices: (provider: 'local' | 'elevenlabs') =>
    send<{ provider: string; default: string; voices: Voice[] }>('GET', `/settings/voice/voices?provider=${provider}`),
  /** The key goes in once; no answer ever carries it back. */
  saveKey: (key: string) => send<KeyCheck>('POST', '/settings/elevenlabs/key', { key }),
  removeKey: () => send<{ ok: boolean }>('DELETE', '/settings/elevenlabs/key'),
  testKey: () => send<KeyCheck>('POST', '/settings/elevenlabs/test'),
}

// ── spec 06: learn a style ─────────────────────────────────────────────────

const draftAt = (id: string) => `/styles/learn/${encodeURIComponent(id)}`

/** One unsaved style draft, as `GET /styles/learn/drafts` lists it. */
export interface DraftCard {
  id: string
  title: string
  from?: string | null
  hasVideo: boolean
  measuring: boolean
  palette: Partial<Record<'bg' | 'surface' | 'text' | 'accent', string>>
  updatedAt: string
}

/** The browser keeps the draft that was open, so coming back to Motioncut can reopen it. */
const OPEN_DRAFT = 'motioncut.openDraft'
export const openDraft = {
  get: (): string => { try { return localStorage.getItem(OPEN_DRAFT) ?? '' } catch { return '' } },
  set: (id: string) => { try { if (id) localStorage.setItem(OPEN_DRAFT, id); else localStorage.removeItem(OPEN_DRAFT) } catch { /* storage off */ } },
}

export const learn = {
  /** Upload the dropped file (multipart field `video`). */
  drop: async (file: File, signal?: AbortSignal): Promise<DraftView & { job: string }> => {
    if (fakeMode && fakeRoute) {
      await new Promise((ok) => setTimeout(ok, 1200))
      if (signal?.aborted) throw new ApiError('The upload was cancelled.', 0)
      return send('POST', '/styles/learn', { name: file.name })
    }
    const form = new FormData()
    form.append('video', file, file.name)
    return call('/styles/learn', { method: 'POST', body: form, signal })
  },
  /** The upload limit the backend enforces (`styles_user.MAX_VIDEO`). */
  maxVideo: 2 * 1024 ** 3,
  dropPath: (path: string) => send<DraftView & { job: string }>('POST', '/styles/learn', { path }),
  create: (from?: string, title?: string) => send<DraftView>('POST', '/styles/learn/new', { ...(from ? { from } : {}), ...(title ? { title } : {}) }),
  fonts: () => send<{ fonts: { family: string; file: string; weights: string }[]; eases: string[] }>('GET', '/styles/learn/fonts'),
  read: (id: string) => send<DraftView>('GET', draftAt(id)),
  tokens: (id: string, tokens: TokenPatch) => send<{ tokens: StyleTokens; changed: number }>('PUT', `${draftAt(id)}/tokens`, { tokens }),
  analyze: (id: string) => send<{ job: string }>('POST', `${draftAt(id)}/analyze`),
  compare: (id: string) => send<{ job: string }>('POST', `${draftAt(id)}/compare`, {}),
  save: (id: string, name: string, keepVideo: boolean) =>
    send<{ style: { id: string; name: string; summary?: string; keptVideo?: boolean } }>('POST', `${draftAt(id)}/save`, { name, keepVideo }),
  /** Unsaved drafts, newest first (Home's Style drafts row). */
  drafts: () => send<{ drafts: DraftCard[] }>('GET', '/styles/learn/drafts').then((a) => a.drafts ?? []),
  /** Deletes the draft and its copied video. 409 while measuring or comparing. */
  discard: (id: string) => send<{ deleted: string }>('DELETE', draftAt(id)),
  deleteVideo: (id: string) => send<{ deleted: boolean }>('DELETE', `${draftAt(id)}/video`),
  deleteStyle: (id: string) => send<{ deleted: string }>('DELETE', `/styles/mine/${encodeURIComponent(id)}`),
  stillUrl: (id: string, name: string) => `${API_BASE}${draftAt(id)}/stills/${encodeURIComponent(name)}`,
  setChat: (id: string, slotKey: string, agent: string) => send<unknown>('PUT', `${at(id)}/chat`, { slotKey, agent }),
}

// ── spec 07: the chat's Video tab ──────────────────────────────────────────

export const panel = {
  byChat: (slotKey: string) => send<{ project: ProjectRead | null }>('GET', `/projects/by-chat/${encodeURIComponent(slotKey)}`),
}

// ── spec 05: styles ────────────────────────────────────────────────────────

/** Built-ins are cut to the four shipped styles; learned styles all show. */
export function shownStyles<T extends StyleSummary>(list: T[]): T[] {
  const order = BUILTIN_STYLE_IDS as readonly string[]
  const built = list.filter((s) => s.builtIn && order.includes(s.id)).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
  return [...built, ...list.filter((s) => !s.builtIn)]
}

/** A gallery tile: saved styles also say how they were made and carry their colours. */
export type StyleCard = StyleSummary & {
  source?: 'built-in' | 'learned' | 'custom' | string
  palette?: Partial<Record<'bg' | 'surface' | 'text' | 'accent', string>>
}

export const styles = {
  list: async (): Promise<Answer<StyleCard[]>> => {
    if (fakeMode && fakeRoute) return { data: shownStyles(await send<StyleCard[]>('GET', '/styles')), demo: true }
    const a = await withFallback<StyleCard[]>('/styles', () => clone(FAKE_STYLES))
    return { ...a, data: shownStyles(a.data) }
  },
}
