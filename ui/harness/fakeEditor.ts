/**
 * The editor's JSON routes, answered from memory for the local harness. The
 * timeline and variables are a real `hyperframes timeline --json` read of the
 * harness/project starter (HyperFrames 0.9.81); the player and files are the real
 * ones, served by `vite.harness.config.ts`.
 */

import type { Job, Note, ProjectFile, RenderReport, Timeline, TlRow, Variable } from '../src/model/types'
import fixture from './project.json'
import indexHtml from './project/index.html?raw'

/** Scene files, for the scene fields route (as editor.scene_fields reads them). */
const sceneFiles = import.meta.glob('./project/compositions/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const hostValues: Record<string, Record<string, unknown>> = {}
for (const m of indexHtml.matchAll(/<div\b[^>]*\bid="([^"]+)"[^>]*data-variable-values='([^']*)'/g)) {
  try { hostValues[m[1]] = JSON.parse(m[2].replace(/&#39;/g, "'").replace(/&amp;/g, '&')) } catch { /* skip */ }
}
function sceneFields(scene: string) {
  const text = sceneFiles[`./project/compositions/${scene}.html`]
  if (!text) throw new Error(`No scene '${scene}' in this video`)
  const defs = JSON.parse((/data-composition-variables='(\[.*?\])'/s.exec(text)?.[1] ?? '[]').replace(/&#39;/g, "'").replace(/&amp;/g, '&')) as { id: string; type: string; label: string; default: unknown; maxLength?: number }[]
  const pictures = new Set([...text.matchAll(/data-var-src="([\w-]+)"/g)].map((x) => x[1]))
  const values = hostValues[scene] ?? {}
  return { scene, src: `compositions/${scene}.html`, fields: defs.map((d) => ({ ...d, value: d.id in values ? values[d.id] : d.default, picture: pictures.has(d.id) })) }
}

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
// ?agent=render: the agent starts a render through a request file a few seconds in (the page only sees it in GET /jobs).
if (q.get('agent') === 'render') setTimeout(() => startRender({ format: 'webm', quality: 'high', fps: 60 }), 4000)

type RenderArgs = { format: RenderReport['format']; quality: RenderReport['quality']; fps: number }

/** A render job as the runner writes it: queued, then running with progress; args kept (runner._accept). */
function startRender(a: RenderArgs): string {
  const job: Job = { id: `render-${Math.random().toString(16).slice(2, 12)}`, kind: 'render', state: 'queued', progress: 0, message: 'Queued', args: a, createdAt: now() }
  s.jobs.unshift(job)
  const t = setInterval(() => {
    job.state = 'running'
    job.progress = Math.min(1, (job.progress ?? 0) + 0.12)
    job.message = `Rendering ${Math.round(job.progress * 100)}%`
    if (job.progress >= 1) {
      clearInterval(t)
      job.state = 'done'
      const n = (s.renders[0]?.n ?? 0) + 1
      s.renders.unshift({ ...s.renders[s.renders.length - 1], n, file: `renders/${n}.${a.format}`, format: a.format, quality: a.quality, fps: a.fps, endedAt: now() })
    }
  }, 700)
  return job.id
}

/** A note's still: a quick-lane snapshot job that is done a moment later. */
function snapshot(): string {
  const job: Job = { id: `snapshot-${Math.random().toString(16).slice(2, 12)}`, kind: 'snapshot', state: 'queued', progress: 0, message: 'Queued', createdAt: now() }
  s.jobs.unshift(job)
  setTimeout(() => { job.state = 'running'; job.message = 'Taking stills' }, 400)
  setTimeout(() => { job.state = 'done'; job.progress = 1; job.message = '1 still(s)' }, 1800)
  return job.id
}

/** The Files panel: the harness project's real files (served by vite), plus what was "added". */
const file = (path: string, kind: ProjectFile['kind'], size: number): ProjectFile =>
  ({ path, name: path.split('/').pop()!, kind, size, modified: 1 })
const files: ProjectFile[] = [
  file('assets/thumb.png', 'image', 48213),
  file('compositions/captions.html', 'scene', 3120), file('compositions/intro.html', 'scene', 4410),
  file('compositions/outro.html', 'scene', 2980), file('compositions/quote.html', 'scene', 3305), file('compositions/steps.html', 'scene', 5120),
]
const folders = ['assets', 'assets/brand', 'compositions', 'renders']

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
  const key = `${method} ${sub.replace(/\/notes\/[^/]+\/remove$/, '/notes/:id/remove').replace(/\/renders\/\d+\/reveal$/, '/renders/:n/reveal').replace(/\/jobs\/[^/]+\/cancel$/, '/jobs/:id/cancel').replace(/^\/scenes\/(?!order$)[^/]+\/fields$/, '/scenes/:id/fields')}`
  switch (key) {
    case 'GET ': return read()
    case 'GET /changed': return { changed: s.changed }
    case 'GET /scenes/:id/fields': return sceneFields(decodeURIComponent(sub.split('/')[2]))
    case 'PUT /scenes/:id/fields': {
      const scene = decodeURIComponent(sub.split('/')[2])
      remember(`${scene} content`)
      hostValues[scene] = { ...(hostValues[scene] ?? {}), ...(b.values as Record<string, unknown>) }
      return sceneFields(scene)
    }
    case 'GET /files': return { folders, files, upload: { maxBytes: 1024 ** 3, types: ['.png', '.jpg', '.svg', '.mp4', '.mov', '.mp3', '.wav'] } }
    case 'POST /files': {
      const dir = String(b.folder || 'assets')
      const added = (b.names as [string, number][]).map(([n, size]) => {
        const ext = n.slice(n.lastIndexOf('.')).toLowerCase()
        const kind: ProjectFile['kind'] = /png|jpe?g|svg|gif|webp/.test(ext) ? 'image' : /mp4|mov|webm/.test(ext) ? 'video' : /mp3|wav|m4a/.test(ext) ? 'audio' : 'file'
        return file(`${dir}/${n.replace(/[^A-Za-z0-9._-]+/g, '-')}`, kind, size)
      })
      files.push(...added)
      return { added }
    }
    case 'POST /files/remove': {
      const i = files.findIndex((f) => f.path === b.path)
      if (i < 0) throw new Error('That file is not there')
      files.splice(i, 1)
      return { removed: b.path }
    }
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
      // Checked like editor._checked, so a refused value behaves as it does in the app.
      const values = b.values as Record<string, Variable['default']>
      for (const [k, v] of Object.entries(values)) {
        const x = s.variables.find((y) => y.id === k)
        if (!x) throw new Error(`No variable '${k}' in this video`)
        if (x.type === 'color' && !(typeof v === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(v))) throw new Error(`${k} takes a colour like #3f7a64`)
        if (x.type === 'number' && typeof v !== 'number') throw new Error(`${k} takes a number`)
      }
      remember('variables')
      for (const [k, v] of Object.entries(values)) s.variables.find((y) => y.id === k)!.default = v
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
    case 'GET /notes': {
      // Like editor.notes: a finished snapshot job fills the still.
      for (const n of s.notes) {
        const j = n.stillJob && !n.still ? s.jobs.find((x) => x.id === n.stillJob) : undefined
        if (j?.state === 'done') n.still = 'thumb.png'
      }
      return { notes: s.notes }
    }
    case 'POST /notes': {
      // Like editor.add_note: the still comes from a snapshot job; notes.json is not a video change.
      const n = note(`n-${Math.random().toString(16).slice(2, 10)}`, Number(b.time), 0, 0, String(b.text), {
        spot: b.spot as Note['spot'], circle: (b.circle as Note['circle']) ?? null, stroke: (b.stroke as Note['stroke']) ?? null,
        target: (b.target as string) ?? null, stillJob: snapshot(), createdAt: now(),
      })
      s.notes.push(n)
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
      return { message: `Project "${read().project.title}" (id week): ${open.length} note(s) on the video.`, notes: open, stills: [] }
    }
    case 'POST /render': return { job: startRender(b as RenderArgs) }
    case 'GET /renders': return { renders: s.renders, folder: '/Users/you/Motioncut/week/renders' }
    case 'POST /renders/:n/reveal': return { shown: 'renders/002.mp4' }
    // GET /renders/:n/download is a link, not a fetch: vite.harness.config.ts answers it with a sample MP4.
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
