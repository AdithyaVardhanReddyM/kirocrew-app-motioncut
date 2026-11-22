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
import type { Project, ProjectSummary, RenderFormat, RenderQuality, SetupStatus, StyleSummary } from './types'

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

export const projects = {
  list: () => withFallback<ProjectSummary[]>('/projects', () => clone(fakeProjects)),
  /** Tell the backend which chat a new project belongs to (spec 02 stores it in project.json). */
  link: (demo: boolean, body: { mode: string; slotKey: string; title: string }) => act(demo, '/projects', body),
  get: (id: string) => withFallback<Project>(`/projects/${encodeURIComponent(id)}`, () => ({ ...clone(FAKE_PROJECT), id })),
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
