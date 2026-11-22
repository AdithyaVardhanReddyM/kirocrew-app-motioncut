import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ApiError, editor, fileUrl } from '../model/api'
import type { Job, Note, ProjectRead, Ratio, RenderReport, Timeline as TL, Variable } from '../model/types'
import { useOpenProjectChat } from '../host'
import { Button, Panel, Segmented, StatusLine } from '../parts'
import { Inspector, textSpots, type TextSpot } from './Inspector'
import { sceneCards, sceneInfo, varColor, type SceneInfo } from './layout'
import { Notes } from './Notes'
import { Preview, type Draft, type PlayerHandle, type Tool } from './Preview'
import { RenderQueue, type RenderOptions } from './RenderQueue'
import { Scenes } from './Scenes'
import { Timeline, type Edit } from './Timeline'

const RATIOS: Ratio[] = ['16:9', '9:16', '1:1', '4:5']
const asRatio = (r: unknown): Ratio => (RATIOS.includes(r as Ratio) ? (r as Ratio) : '16:9')
const styleName = (id: string) => id.split(/[-_]/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')
const POLL_MS = 1000

const live = (jobs: Job[]) => jobs.some((j) => j.state === 'running' || j.state === 'queued')
const msg = (e: unknown) => (e instanceof Error ? e.message : String(e))

/**
 * The editor for one project (spec 03). Everything is read from the project
 * folder through the app's routes and every change is written back through
 * them, so the agent and this page edit the same files. While the page is
 * visible it polls `changed` about once a second and re-reads on a change.
 */
export function Editor({ id, onBack }: { id: string; onBack: () => void }) {
  const [read, setRead] = useState<ProjectRead | null>(null)
  const [info, setInfo] = useState<Record<string, SceneInfo>>({})
  const [tl, setTl] = useState<TL | null>(null)
  const [tlProblem, setTlProblem] = useState('')
  const [vars, setVars] = useState<Variable[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [reports, setReports] = useState<RenderReport[]>([])
  const [jobs, setJobs] = useState<Job[]>([])
  const [loadError, setLoadError] = useState('')
  const [status, setStatus] = useState<{ text: string; problem: boolean } | null>(null)
  const [busy, setBusy] = useState(false)
  const [version, setVersion] = useState(0)

  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [length, setLength] = useState(0)
  const [selected, setSelected] = useState('')
  const [texts, setTexts] = useState<TextSpot[]>([])
  const [tool, setTool] = useState<Tool>('none')
  const [draft, setDraft] = useState<Draft | null>(null)
  const [guide, setGuide] = useState<Ratio | null>(null)
  const [opts, setOpts] = useState<RenderOptions>({ format: 'mp4', quality: 'standard', fps: '30' })
  const player = useRef<PlayerHandle>(null)
  // Job state files carry no args; keep what this page asked for, for the queue's titles.
  const asked = useRef<Record<string, Job['args']>>({})
  const withArgs = (js: Job[]) => js.map((j) => (j.args || !asked.current[j.id] ? j : { ...j, args: asked.current[j.id] }))
  const openChat = useOpenProjectChat()

  const say = (text: string, problem = false) => setStatus({ text, problem })
  const fail = useCallback((e: unknown) => setStatus({ text: msg(e), problem: true }), [])

  /** Re-read everything the page shows. Each part fails on its own. */
  const reload = useCallback(async () => {
    const [r, src, t, v, n, rep, j] = await Promise.allSettled([
      editor.read(id), editor.source(id, 'index.html'), editor.timeline(id), editor.variables(id),
      editor.notes(id), editor.renders(id), editor.jobs(id),
    ])
    if (r.status === 'rejected') {
      setLoadError(msg(r.reason))
      return
    }
    setLoadError('')
    setRead(r.value)
    setLength((l) => r.value.duration || l)
    if (src.status === 'fulfilled') setInfo(sceneInfo(src.value))
    if (t.status === 'fulfilled') { setTl(t.value); setTlProblem('') } else setTlProblem(msg(t.reason))
    if (v.status === 'fulfilled') setVars(v.value.variables)
    if (n.status === 'fulfilled') setNotes(n.value.notes)
    if (rep.status === 'fulfilled') setReports(rep.value.renders)
    if (j.status === 'fulfilled') setJobs(withArgs(j.value))
  }, [id])

  useEffect(() => { void reload() }, [reload])

  // Refresh: poll `changed` (and jobs while one runs) only while the page is visible.
  const lastChanged = useRef<number | null>(null)
  const jobsRef = useRef(jobs)
  jobsRef.current = jobs
  useEffect(() => {
    let alive = true
    const tick = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        const { changed } = await editor.changed(id)
        if (!alive) return
        if (lastChanged.current !== null && changed !== lastChanged.current) {
          setVersion((x) => x + 1)
          void reload()
        }
        lastChanged.current = changed
        if (live(jobsRef.current)) {
          const next = await editor.jobs(id)
          if (!alive) return
          const finished = jobsRef.current.some((j) => live([j]) && next.find((x) => x.id === j.id && !live([x])))
          setJobs(withArgs(next))
          if (finished) void editor.renders(id).then((a) => alive && setReports(a.renders), () => undefined)
        }
      } catch { /* the next tick tries again */ }
    }
    const t = window.setInterval(tick, POLL_MS)
    return () => { alive = false; clearInterval(t) }
  }, [id, reload])

  const rows = useMemo(() => tl?.tracks.flatMap((t) => t.rows) ?? [], [tl])
  const row = rows.find((r) => r.ref === selected) ?? null
  const scenes = useMemo(() => sceneCards(read?.scenes ?? [], info), [read, info])
  /** The scene the selection sits in: a scene host, or the host whose file holds the element. */
  const scene = row ? scenes.find((s) => s.id === row.id || s.src === row.file) : undefined

  // Words for the inspector: text-only elements in the selected scene's file.
  const sceneFile = row ? (row.src || row.file) : ''
  useEffect(() => {
    if (!sceneFile) { setTexts([]); return }
    let alive = true
    editor.source(id, sceneFile).then((s) => alive && setTexts(textSpots(s)), () => alive && setTexts([]))
    return () => { alive = false }
  }, [id, sceneFile, version])

  // Select the first scene once the timeline is in.
  useEffect(() => {
    if (selected || !rows.length || !scenes.length) return
    const first = rows.find((r) => r.id === scenes[0].id)
    if (first) setSelected(first.ref)
  }, [rows, scenes, selected])

  const project = read?.project
  const ratio = asRatio(project?.ratio)
  const slotKey = project?.chat?.slotKey || undefined

  /** Run one write; a 409 means the agent changed the files first, so re-read. */
  const write = async <T,>(f: () => Promise<T>, done?: (v: T) => void) => {
    setBusy(true)
    try {
      const v = await f()
      done?.(v)
      setVersion((x) => x + 1)
      return v
    } catch (e) {
      fail(e)
      if (e instanceof ApiError && e.status === 409) void reload()
      return undefined
    } finally {
      setBusy(false)
    }
  }

  const edit = (e: Edit) => write(() => editor.edit(id, e), (t) => {
    setTl((old) => ({ ...t, undo: t.undo ?? old?.undo ?? null }))
    if (e.op === 'delete') setSelected('')
    say(`${e.op[0].toUpperCase()}${e.op.slice(1)} done on ${e.ref}.`)
    void editor.read(id).then(setRead, () => undefined)
  })

  const undo = () => write(() => editor.undo(id), (u) => { say(`Undid ${u.undone}.`); void reload() })

  const seek = (t: number) => player.current?.seek(t)

  if (loadError && !read) {
    return (
      <div className="ed-missing">
        <StatusLine text={`This project could not be opened. ${loadError}`} problem />
        <Button icon="back" onClick={onBack}>Back to Home</Button>
      </div>
    )
  }
  if (!read || !project) return null

  const total = length || read.duration
  const palette = {
    bg: varColor(vars, 'mc-bg', 'var(--sunk)'),
    text: varColor(vars, 'mc-text', 'var(--ink)'),
    accent: varColor(vars, 'mc-accent', 'var(--accent)'),
    font: 'var(--font-display)',
  }
  const busyLine = jobs.find((j) => j.state === 'running' && j.kind !== 'render')?.message ?? ''

  return (
    <div className="ed">
      <Panel className="ed-top">
        <Button kind="quiet" icon="back" aria-label="Back to Home" onClick={onBack} />
        <h2 className="title trunc">{project.title || id}</h2>
        <Segmented label="Aspect ratio guides" value={guide ?? ratio} onChange={(r) => setGuide(r === ratio ? null : r)}
          options={RATIOS.map((r) => ({ value: r, label: r }))} />
        {guide && <Button kind="quiet" onClick={() => openChat(slotKey, `Make a ${guide} version of this video.`)}>Ask for {guide}</Button>}
        {project.style && <span className="chip"><i style={{ background: palette.accent }} />{styleName(project.style)}</span>}
        <span className="grow" />
        <span className="faint small hide-n">{busy ? 'Saving' : 'Saved'}</span>
        <Button icon="chat" onClick={() => openChat(slotKey)}>Open chat</Button>
        <Button kind="primary" disabled={live(jobs.filter((j) => j.kind === 'render'))}
          onClick={() => document.querySelector<HTMLElement>('.queue')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>
          Render
        </Button>
      </Panel>
      {status && (
        <div className="ed-status">
          <StatusLine text={status.text} problem={status.problem} />
          <Button kind="quiet" icon="x" aria-label="Dismiss" onClick={() => setStatus(null)} />
        </div>
      )}

      <Scenes scenes={scenes} info={info} total={total} palette={palette} busy={busyLine}
        selected={scene?.id ?? ''}
        onSelect={(h) => {
          const r = rows.find((x) => x.id === h.id && !x.nested)
          if (r) setSelected(r.ref)
          seek(h.start + 0.01)
        }}
        onOrder={(order) => write(() => editor.order(id, order), (a) => {
          setRead((p) => (p ? { ...p, scenes: [...a.scenes], duration: a.duration } : p))
          say('Scenes reordered.')
          void reload()
        })} />

      <Preview ref={player} src={`${fileUrl(id, 'index.html')}?v=${version}`} ratio={ratio} guide={guide ?? ratio}
        time={time} length={total} playing={playing} notes={notes} draft={draft} tool={tool}
        onTool={(t) => { setTool(t); if (t === 'none') setDraft(null) }}
        onTime={setTime} onPlaying={setPlaying} onDuration={setLength}
        onPin={(d) => { setDraft(d); setTool('none') }}
        onNote={(n) => seek(n.time)} />

      <Inspector row={row} texts={texts} variables={vars}
        onTiming={(c) => {
          if (!row) return
          if (c.start !== undefined) void edit({ op: 'move', ref: row.ref, time: c.start })
          if (c.duration !== undefined) void edit({ op: 'trim', ref: row.ref, duration: c.duration })
        }}
        onText={(el, text) => write(() => editor.text(id, sceneFile, el, text), () => say(`Text of #${el} saved.`))}
        onVariables={(values) => write(() => editor.setVariables(id, values), (a) => setVars(a.variables))}
        onAsk={() => openChat(slotKey)} />

      <Timeline tl={tl} problem={tlProblem} length={total} time={time} sceneSrc={scene?.src} selected={selected} busy={busy}
        onSeek={seek} onSelect={(r) => setSelected(r.ref)} onEdit={(e) => void edit(e)} onUndo={() => void undo()} />

      <div className="drawer">
        <Notes notes={notes} draft={draft} stillUrl={(rel) => fileUrl(id, rel)}
          onCancel={() => setDraft(null)}
          onSave={(text) => {
            const d = draft
            if (!d) return
            void write(() => editor.addNote(id, { time: d.time, text, spot: d.spot, ...(d.circle ? { circle: d.circle } : {}) }), (a) => {
              setNotes((ns) => [...ns, a.note])
              setDraft(null)
            })
          }}
          onJump={(n) => seek(n.time)}
          onRemove={(n) => write(() => editor.removeNote(id, n.id), () => setNotes((ns) => ns.filter((x) => x.id !== n.id)))}
          onSend={() => write(() => editor.sendNotes(id), (a) => {
            openChat(slotKey, a.message)
            say(`${a.notes.length} note${a.notes.length === 1 ? '' : 's'} sent to the agent.`)
            void editor.notes(id).then((x) => setNotes(x.notes), () => undefined)
          })} />
        <RenderQueue jobs={jobs.filter((j) => j.kind === 'render' || !j.kind)} reports={reports} options={opts} onOptions={setOpts}
          onRender={() => {
            const args = { format: opts.format, quality: opts.quality, fps: Number(opts.fps) }
            void write(() => editor.render(id, args), (a) => {
              asked.current[a.job] = args
              setJobs((js) => [{ id: a.job, kind: 'render', state: 'queued', progress: 0, args }, ...js])
            })
          }}
          onCancel={(job) => write(() => editor.cancel(id, job), () => say('Render cancelled.'))}
          onReveal={(n) => write(() => editor.reveal(id, n))} />
      </div>
    </div>
  )
}
