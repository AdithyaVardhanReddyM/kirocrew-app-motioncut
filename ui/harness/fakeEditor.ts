/**
 * The editor's JSON routes, answered from memory for the local harness. The
 * timeline and variables are a real `hyperframes timeline --json` read of the
 * harness/project starter (HyperFrames 0.9.81); the player and files are the real
 * ones, served by `vite.harness.config.ts`.
 */

import type { Job, Note, RenderReport, Timeline, TlRow, Variable } from '../src/model/types'
import fixture from './project.json'

const base = fixture as unknown as { duration: number; tracks: Timeline['tracks']; variables: Variable[] }
const now = () => new Date().toISOString()
const ago = (min: number) => new Date(Date.now() - min * 60000).toISOString()

interface State {
  tracks: Timeline['tracks']
  variables: Variable[]
  notes: Note[]
  renders: RenderReport[]
  jobs: Job[]
  undo: { what: string; snap: string } | null
  changed: number
}

const note = (id: string, time: number, x: number, y: number, text: string, extra: Partial<Note> = {}): Note => ({
  id, time, spot: { x, y }, circle: null, text, still: null, stillJob: null, status: 'open',
  createdAt: ago(20), sentAt: null, reply: null, doneAt: null, ...extra,
})

const s: State = {
  tracks: structuredClone(base.tracks),
  variables: structuredClone(base.variables),
  notes: [
    note('n-1a2b3c4d', 2.4, 38, 42, 'Make the headline one line shorter.', { still: 'thumb.png' }),
    note('n-5e6f7a8b', 7.8, 62, 55, 'The Friday step should land on the beat.', { circle: { x: 62, y: 55, r: 9 }, still: 'thumb.png' }),
    note('n-9c0d1e2f', 16.2, 50, 70, 'Use the brand green for the link.', {
      status: 'done', sentAt: ago(15), reply: 'Link is now mc-accent green.', doneAt: ago(9),
    }),
  ],
  renders: [
    {
      n: 2, file: 'renders/002.mp4', path: '/Users/you/Motioncut/week/renders/002.mp4', format: 'mp4', quality: 'high', fps: 30,
      sizeBytes: 14_890_221, duration: 19.2, ratio: '16:9', endedAt: ago(130),
      checks: { duration: 19.2, sizeBytes: 14_890_221, width: 1920, height: 1080, fps: 30, hasAudio: true, frozen: [{ start: 11.2, end: 12.1, duration: 0.9 }], silent: [], maxVolumeDb: -1.2, clipped: false },
    },
    {
      n: 1, file: 'renders/001.mp4', path: '/Users/you/Motioncut/week/renders/001.mp4', format: 'mp4', quality: 'draft', fps: 30,
      sizeBytes: 3_402_118, duration: 19.2, ratio: '16:9', endedAt: ago(60 * 26),
      checks: { duration: 19.2, sizeBytes: 3_402_118, width: 1280, height: 720, fps: 30, hasAudio: true, frozen: [], silent: [], maxVolumeDb: -3.4, clipped: false },
    },
  ],
  jobs: [],
  undo: null,
  changed: 1,
}

const q = new URLSearchParams(location.search)
if (q.get('render') === 'running') {
  s.jobs.push({ id: 'render-3f2a9c1d0e', kind: 'render', state: 'running', progress: 0.42, message: 'Rendering 46%', args: { format: 'mp4', quality: 'standard', fps: 30 } })
}
if (q.get('agent') === 'busy') {
  s.jobs.push({ id: 'check-77aa', kind: 'check', state: 'running', progress: 0.3, message: 'Checking scene 3 for overlaps' })
}

const rows = () => s.tracks.flatMap((t) => t.rows)
const find = (ref: string) => {
  const r = rows().find((x) => x.ref === ref)
  if (!r) throw new Error(`No clip ${ref} in the timeline`)
  return r
}
const remember = (what: string) => { s.undo = { what, snap: JSON.stringify({ tracks: s.tracks, variables: s.variables }) }; s.changed++ }

function shift(r: TlRow, start: number, duration = r.duration) {
  const d = start - r.start
  r.start = start
  r.duration = duration
  r.end = start + duration
  r.absStart += d
  r.absEnd = r.absStart + duration
}

function timeline(): Timeline {
  const hosts = rows().filter((r) => !r.nested && r.trackKind === 'graphics')
  return {
    duration: base.duration, tracks: s.tracks, beats: null, waveform: null,
    cuts: hosts.map((h) => h.absStart).filter((t) => t > 0).sort((a, b) => a - b),
    undo: s.undo ? { what: s.undo.what, at: now() } : null,
  }
}

function edit(b: { op: string; ref: string; time?: number; duration?: number }): Timeline {
  const r = find(b.ref)
  if (b.op === 'move') { remember(`move ${b.ref}`); shift(r, b.time ?? r.start) }
  else if (b.op === 'trim') { remember(`trim ${b.ref}`); shift(r, r.start, b.duration ?? r.duration) }
  else if (b.op === 'split') {
    const t = b.time ?? 0
    if (t <= r.start || t >= r.end) throw new Error(`${b.ref} cannot be split at ${t}. choose a time inside the clip`)
    remember(`split ${b.ref}`)
    const right: TlRow = { ...r, id: `${r.id}-b`, ref: `${r.ref}-b` }
    shift(right, t, r.end - t)
    shift(r, r.start, t - r.start)
    const track = s.tracks.find((tr) => tr.rows.includes(r))!
    track.rows.splice(track.rows.indexOf(r) + 1, 0, right)
  } else if (b.op === 'delete') {
    remember(`delete ${b.ref}`)
    for (const t of s.tracks) t.rows = t.rows.filter((x) => x !== r)
  }
  return timeline()
}

function read() {
  const hosts = rows().filter((r) => !r.nested && r.src)
  return {
    project: { id: 'week', title: 'Your first week', ratio: '16:9', style: 'moodboard', chat: { slotKey: 'harness-chat' } },
    duration: base.duration,
    scenes: hosts.map((h) => ({ id: h.id, src: h.src!, start: h.absStart, duration: h.duration })),
    sceneFiles: hosts.map((h) => h.src!),
    openNotes: s.notes.filter((n) => n.status === 'open'),
  }
}

/** Answer one editor route, or throw like the backend's 400. */
export function fakeEditorRoute(method: string, path: string, body?: unknown): unknown {
  const m = /^\/projects\/[^/]+(\/.*)?$/.exec(path)
  if (!m) throw new Error(`no route ${path}`)
  const sub = m[1] ?? ''
  const b = (body ?? {}) as Record<string, unknown>
  const key = `${method} ${sub.replace(/\/notes\/[^/]+\/remove$/, '/notes/:id/remove').replace(/\/renders\/\d+\/reveal$/, '/renders/:n/reveal').replace(/\/jobs\/[^/]+\/cancel$/, '/jobs/:id/cancel')}`
  switch (key) {
    case 'GET ': return read()
    case 'GET /changed': return { changed: s.changed }
    case 'GET /timeline': return timeline()
    case 'POST /timeline': return edit(b as never)
    case 'POST /undo': {
      if (!s.undo) throw new Error('Nothing to undo')
      const what = s.undo.what
      Object.assign(s, JSON.parse(s.undo.snap))
      s.undo = null
      s.changed++
      return { undone: what }
    }
    case 'GET /variables': return { variables: s.variables }
    case 'PUT /variables': {
      remember('variables')
      for (const [k, v] of Object.entries(b.values as Record<string, Variable['default']>)) {
        const x = s.variables.find((y) => y.id === k)
        if (x) x.default = v
      }
      return { variables: s.variables }
    }
    case 'PUT /scenes/order': {
      remember('scene order')
      let at = 0
      for (const sid of b.order as string[]) {
        const h = find(`#${sid}`)
        const d = at - h.absStart
        shift(h, at)
        for (const r of rows().filter((x) => x.nested && x.file === h.src)) { r.absStart += d; r.absEnd += d }
        at += h.duration
      }
      return { scenes: read().scenes, duration: base.duration }
    }
    case 'PUT /text': remember(`text of #${b.id}`); return { ok: true }
    case 'GET /notes': return { notes: s.notes }
    case 'POST /notes': {
      const n = note(`n-${Math.random().toString(16).slice(2, 10)}`, Number(b.time), 0, 0, String(b.text), {
        spot: b.spot as Note['spot'], circle: (b.circle as Note['circle']) ?? null, still: 'thumb.png', createdAt: now(),
      })
      s.notes.push(n)
      s.changed++
      return { note: n }
    }
    case 'POST /notes/:id/remove': {
      const nid = decodeURIComponent(sub.split('/')[2])
      s.notes = s.notes.filter((n) => n.id !== nid)
      return { removed: nid }
    }
    case 'POST /notes/send': {
      const open = s.notes.filter((n) => n.status === 'open')
      if (!open.length) throw new Error('No open notes to send')
      open.forEach((n) => { n.sentAt = now() })
      return { message: `${open.length} note(s) on the video.`, notes: open, stills: [] }
    }
    case 'POST /render': {
      const job: Job = { id: `render-${Math.random().toString(16).slice(2, 12)}`, kind: 'render', state: 'running', progress: 0.05, message: 'Starting the render' }
      s.jobs.unshift(job)
      const t = setInterval(() => {
        job.progress = Math.min(1, (job.progress ?? 0) + 0.12)
        job.message = `Rendering ${Math.round(job.progress * 100)}%`
        if (job.progress >= 1) {
          clearInterval(t)
          job.state = 'done'
          const n = (s.renders[0]?.n ?? 0) + 1
          const a = b as { format: RenderReport['format']; quality: RenderReport['quality']; fps: number }
          s.renders.unshift({ ...s.renders[s.renders.length - 1], n, file: `renders/${n}.${a.format}`, format: a.format, quality: a.quality, fps: a.fps, endedAt: now() })
        }
      }, 700)
      return { job: job.id }
    }
    case 'GET /renders': return { renders: s.renders, folder: '/Users/you/Motioncut/week/renders' }
    case 'POST /renders/:n/reveal': return { shown: 'renders/002.mp4' }
    case 'GET /jobs': return { jobs: s.jobs }
    case 'POST /jobs/:id/cancel': {
      const jid = decodeURIComponent(sub.split('/')[2])
      const j = s.jobs.find((x) => x.id === jid)
      if (j) j.state = 'cancelled'
      return { cancelled: jid }
    }
  }
  throw new Error(`no route ${method} ${path}`)
}
