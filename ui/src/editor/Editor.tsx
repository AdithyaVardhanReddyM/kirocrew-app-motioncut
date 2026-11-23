import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ApiError, editor, fileUrl } from '../model/api'
import type { Job, Note, ProjectFile, ProjectRead, Ratio, RenderReport, SceneFields, Timeline as TL, Variable } from '../model/types'
import { useOpenProjectChat } from '../host'
import { Button, Panel, Segmented, StatusLine, Tabs } from '../parts'
import { Inspector, textSpots, type TextSpot } from './Inspector'
import { localTime, sceneCards, sceneInfo, varColor, type SceneInfo } from './layout'
import { fontFamilies } from './styleVars'
import { Files } from './Files'
import { Notes } from './Notes'
import { Preview, type Draft, type Pick, type PlayerHandle, type Tool } from './Preview'
import { RenderQueue, type RenderOptions } from './RenderQueue'
import { Scenes } from './Scenes'
import { Timeline, type Edit } from './Timeline'

const RATIOS: Ratio[] = ['16:9', '9:16', '1:1', '4:5']
const asRatio = (r: unknown): Ratio => (RATIOS.includes(r as Ratio) ? (r as Ratio) : '16:9')
const styleName = (id: string) => id.split(/[-_]/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')
const POLL_MS = 1000
/** Jobs are read every third tick (agent renders and checks show up), every tick while one runs. */
const JOBS_EVERY = 3

const live = (jobs: Job[]) => jobs.some((j) => j.state === 'running' || j.state === 'queued')
const msg = (e: unknown) => (e instanceof Error ? e.message : String(e))
const isRender = (j: Job) => j.kind === 'render' || !j.kind
const doneRenders = (js: Job[]) => js.filter((j) => isRender(j) && j.state === 'done').map((j) => j.id).sort().join()
const GONE = 'This project is no longer there. It may have been deleted or moved.'

/**
 * The editor for one project (spec 03). Everything is read from the project
 * folder through the app's routes and every change is written back through
 * them, so the agent and this page edit the same files. While the page is
 * visible it polls `changed` about once a second and re-reads on a change.
 */
export function Editor({ id, onBack }: { id: string; onBack: () => void }) {
  const [read, setRead] = useState<ProjectRead | null>(null)
  const [info, setInfo] = useState<Record<string, SceneInfo>>({})
  const [fonts, setFonts] = useState<string[]>([])
  const [tl, setTl] = useState<TL | null>(null)
  const [tlProblem, setTlProblem] = useState('')
  const [vars, setVars] = useState<Variable[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [reports, setReports] = useState<RenderReport[]>([])
  const [jobs, setJobs] = useState<Job[]>([])
  const [loadError, setLoadError] = useState('')
  const [gone, setGone] = useState(false)
  const [status, setStatus] = useState<{ text: string; problem: boolean } | null>(null)
  const [busy, setBusy] = useState(false)
  const [savingNote, setSavingNote] = useState(false)
  const [version, setVersion] = useState(0)

  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [length, setLength] = useState(0)
  const [selected, setSelected] = useState('')
  const [texts, setTexts] = useState<{ file: string; spots: TextSpot[] }>({ file: '', spots: [] })
  const [tool, setTool] = useState<Tool>('select')
  const [focus, setFocus] = useState('')
  /** What Select picked on the video (cleared when a clip or scene is picked instead). */
  const [picked, setPicked] = useState<Pick | null>(null)
  const [fields, setFields] = useState<SceneFields | null>(null)
  const [pictures, setPictures] = useState<ProjectFile[]>([])
  const [side, setSide] = useState<'scenes' | 'files'>('scenes')
  const [draft, setDraft] = useState<Draft | null>(null)
  const [guide, setGuide] = useState<Ratio | null>(null)
  const [opts, setOpts] = useState<RenderOptions>({ format: 'mp4', quality: 'standard', fps: '30' })
  const player = useRef<PlayerHandle>(null)
  const root = useRef<HTMLDivElement>(null)
  // Requests written before the runner picked them up carry no args yet; keep what this page asked for.
  const asked = useRef<Record<string, Job['args']>>({})
  const withArgs = (js: Job[]) => js.map((j) => (j.args || !asked.current[j.id] ? j : { ...j, args: asked.current[j.id] }))
  const openChat = useOpenProjectChat({ id, title: read?.project?.title })

  const say = (text: string, problem = false) => setStatus({ text, problem })
  const fail = useCallback((e: unknown) => setStatus({ text: msg(e), problem: true }), [])

  /**
   * Answers that may arrive out of order are applied only if no newer request for
   * the same part started since (a reload, a poll or a write's own answer).
   */
  const seq = useRef({ n: 0, last: {} as Record<string, number> })
  const fresh = useCallback((key: string) => {
    const my = ++seq.current.n
    seq.current.last[key] = my
    return () => seq.current.last[key] === my
  }, [])
  const take = useCallback(<T,>(key: string, p: Promise<T>, ok: (v: T) => void, bad?: (e: unknown) => void) => {
    const current = fresh(key)
    return p.then((v) => { if (current()) ok(v) }, (e: unknown) => { if (current()) bad?.(e) })
  }, [fresh])

  const lost = useCallback((e: unknown) => {
    if (e instanceof ApiError && e.status === 404) { setGone(true); setLoadError(GONE); return true }
    return false
  }, [])

  /** Re-read everything the page shows. Each part lands (or fails) on its own. */
  const loadOnce = useCallback(async () => {
    await Promise.all([
      take('read', editor.read(id), (r) => { setLoadError(''); setRead(r); setLength((l) => r.duration || l) },
        (e) => { if (!lost(e)) setLoadError(msg(e)) }),
      take('info', editor.source(id, 'index.html'), (s) => { setInfo(sceneInfo(s)); setFonts(fontFamilies(s)) }),
      take('tl', editor.timeline(id), (t) => { setTl(t); setTlProblem('') }, (e) => setTlProblem(msg(e))),
      take('vars', editor.variables(id), (v) => setVars(v.variables)),
      take('notes', editor.notes(id), (n) => setNotes(n.notes)),
      take('renders', editor.renders(id), (a) => setReports(a.renders)),
      take('jobs', editor.jobs(id), (j) => setJobs(withArgs(j))),
    ])
  }, [id, take, lost])
  const loadRef = useRef(loadOnce)
  loadRef.current = loadOnce

  // One reload at a time; a reload asked for while one runs runs once after it.
  const running = useRef<Promise<void> | null>(null)
  const again = useRef(false)
  const reload = useCallback((): Promise<void> => {
    if (running.current) { again.current = true; return running.current }
    const run = (async () => {
      do {
        again.current = false
        await loadRef.current()
      } while (again.current)
    })().finally(() => { running.current = null })
    running.current = run
    return run
  }, [])

  // `changed` as last seen. Read before the first load, so a change made during it is not missed.
  const lastChanged = useRef<number | null>(null)
  // Writes of this page that change the video: the poll leaves `changed` to them while they run.
  const ownWrites = useRef(0)
  useEffect(() => {
    let alive = true
    lastChanged.current = null
    setGone(false)
    editor.changed(id)
      .then((c) => { if (alive) lastChanged.current = c.changed }, (e: unknown) => { if (alive) lost(e) })
      .finally(() => { if (alive) void reload() })
    return () => { alive = false; seq.current.last = {} }
  }, [id, reload, lost])

  /** Jobs, plus what their ending changes: a finished render's report, a note's still. */
  const jobsRef = useRef(jobs)
  jobsRef.current = jobs
  const notesRef = useRef(notes)
  notesRef.current = notes
  const pollJobs = useCallback(async () => {
    const current = fresh('jobs')
    const next = withArgs(await editor.jobs(id))
    if (!current()) return
    const prev = jobsRef.current
    jobsRef.current = next
    setJobs(next)
    if (doneRenders(next) !== doneRenders(prev)) void take('renders', editor.renders(id), (a) => setReports(a.renders))
    const ended = new Set(next.filter((j) => !live([j])).map((j) => j.id))
    if (notesRef.current.some((n) => !n.still && n.stillJob && ended.has(n.stillJob))) {
      void take('notes', editor.notes(id), (n) => setNotes(n.notes))
    }
  }, [id, fresh, take])

  // Refresh: poll `changed` and jobs, only while the page is on screen.
  useEffect(() => {
    if (gone) return
    let alive = true
    let ticks = 0
    let inTick = false
    const shown = () => document.visibilityState === 'visible' && (!root.current || root.current.getClientRects().length > 0)
    const tick = async () => {
      if (inTick || !shown()) return
      inTick = true
      ticks++
      try {
        if (!ownWrites.current) {
          const { changed } = await editor.changed(id)
          if (!alive) return
          if (!ownWrites.current && changed !== lastChanged.current) {
            lastChanged.current = changed
            setVersion((x) => x + 1)
            void reload()
          }
        }
        if (alive && (live(jobsRef.current) || ticks % JOBS_EVERY === 0)) await pollJobs()
      } catch (e) {
        if (alive) lost(e) // anything else: the next tick tries again
      } finally {
        inTick = false
      }
    }
    const t = window.setInterval(tick, POLL_MS)
    const onShow = () => { if (shown()) void tick() }
    document.addEventListener('visibilitychange', onShow)
    return () => { alive = false; clearInterval(t); document.removeEventListener('visibilitychange', onShow) }
  }, [id, reload, pollJobs, gone, lost])

  const rows = useMemo(() => tl?.tracks.flatMap((t) => t.rows) ?? [], [tl])
  const row = rows.find((r) => r.ref === selected) ?? null
  const scenes = useMemo(() => sceneCards(read?.scenes ?? [], info), [read, info])
  /** The scene the selection sits in: a scene host, or the host whose file holds the element. */
  const scene = row ? scenes.find((s) => s.id === row.id || s.src === row.file) : undefined

  // The scene whose fields the inspector shows: the one the picked element sits in, else the selection's.
  const fieldScene = picked?.scene ?? scene?.id ?? ''
  useEffect(() => {
    if (!fieldScene) { setFields(null); return }
    let alive = true
    editor.sceneFields(id, fieldScene).then((f) => alive && setFields(f), () => alive && setFields(null))
    return () => { alive = false }
  }, [id, fieldScene, version])
  // Pictures in assets/, for a scene's picture fields.
  const wantsPictures = !!fields?.fields.some((f) => f.picture)
  useEffect(() => {
    if (!wantsPictures) return
    let alive = true
    editor.files(id).then((d) => alive && setPictures(d.files.filter((f) => f.kind === 'image' && f.path.startsWith('assets/'))), () => {})
    return () => { alive = false }
  }, [id, wantsPictures, version])

  // Words for the inspector: text-only elements in the selected scene's file.
  const sceneFile = row ? (row.src || row.file) : ''
  useEffect(() => {
    if (!sceneFile) { setTexts({ file: '', spots: [] }); return }
    let alive = true
    editor.source(id, sceneFile).then(
      (s) => alive && setTexts({ file: sceneFile, spots: textSpots(s) }),
      () => alive && setTexts({ file: sceneFile, spots: [] }),
    )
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

  /**
   * Run one write; a 409 means the agent changed the files first, so re-read.
   * A write that changes the video (`video`) reloads the preview once and takes
   * the new `changed` as seen, so the poll does not reload it a second time.
   * Notes, reveal, render and cancel leave the preview alone.
   */
  const write = async <T,>(f: () => Promise<T>, done?: (v: T) => void, video: boolean | 'quiet' = false) => {
    setBusy(true)
    if (video) ownWrites.current++
    try {
      const v = await f()
      done?.(v)
      if (video) {
        try { lastChanged.current = (await editor.changed(id)).changed } catch { /* the poll catches up */ }
        // 'quiet': the preview already shows the change (live style values), so it is not reloaded.
        if (video !== 'quiet') setVersion((x) => x + 1)
        void reload()
      }
      return v
    } catch (e) {
      fail(e)
      if (e instanceof ApiError && e.status === 409) void reload()
      lost(e)
      return undefined
    } finally {
      if (video) ownWrites.current--
      setBusy(false)
    }
  }

  const edit = (e: Edit) => write(() => editor.edit(id, e), (t) => {
    fresh('tl')
    setTl(t)
    if (e.op === 'delete') setSelected('')
    say(`${e.op[0].toUpperCase()}${e.op.slice(1)} done on ${e.ref}.`)
  }, true)

  const undo = () => write(() => editor.undo(id), (u) => say(`Undid ${u.undone}.`), true)

  const renderLive = live(jobs.filter(isRender))
  const startRender = () => {
    if (renderLive) return
    const args = { format: opts.format, quality: opts.quality, fps: Number(opts.fps) }
    void write(() => editor.render(id, args), (a) => {
      asked.current[a.job] = args
      fresh('jobs')
      setJobs((js) => [{ id: a.job, kind: 'render', state: 'queued', progress: 0, args }, ...js])
      say(`Render started: ${opts.format.toUpperCase()}, ${opts.quality}, ${opts.fps} fps.`)
    })
  }

  const saveNote = (text: string) => {
    const d = draft
    if (!d || savingNote) return
    setSavingNote(true)
    void write(() => editor.addNote(id, {
      time: d.time, text, spot: d.spot, ...(d.circle ? { circle: d.circle } : {}),
      ...(d.stroke ? { stroke: d.stroke } : {}), ...(d.target ? { target: d.target } : {}),
    }), (a) => {
      fresh('notes')
      setNotes((ns) => [...ns, a.note])
      setDraft(null)
    }).finally(() => setSavingNote(false))
  }

  const seek = (t: number) => player.current?.seek(t)

  const unsent = notes.filter((n) => n.status === 'open' && !n.sentAt).length
  const sendNotes = () => void write(() => editor.sendNotes(id), (a) => {
    openChat(slotKey, a.message)
    say(`${a.notes.length} note${a.notes.length === 1 ? '' : 's'} sent to the agent.`)
    void take('notes', editor.notes(id), (x) => setNotes(x.notes))
  })

  /** Select on the video: the innermost id that is a clip selects it; the innermost id is outlined. */
  const pick = (p: Pick) => {
    setPicked(p)
    setFocus(p.ids[0] ?? '')
    const hit = p.ids.map((x) => rows.find((r) => r.id === x)).find(Boolean)
    if (hit) setSelected(hit.ref)
  }

  // Keys: V / D / C pick a tool, Space plays, S splits, Delete deletes, ⌘Z undoes, arrows step a frame.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {})
  keys.current = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null
    if (e.defaultPrevented || (t && (t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')))) return
    if (!root.current || root.current.getClientRects().length === 0) return
    const mod = e.metaKey || e.ctrlKey
    const k = e.key.toLowerCase()
    if (mod && k === 'z' && !e.shiftKey) { if (tl?.undo && !busy) { e.preventDefault(); void undo() } return }
    if (mod || e.altKey) return
    const inside = row && time > row.absStart + 0.05 && time < row.absEnd - 0.05
    if (k === 'v') setTool('select')
    else if (k === 'd') setTool((x) => (x === 'draw' ? 'select' : 'draw'))
    else if (k === 'c') setTool((x) => (x === 'comment' ? 'select' : 'comment'))
    else if (k === 'escape') { if (draft) setDraft(null); else setTool('select') }
    else if (k === ' ' && !(t && t.closest('button'))) player.current?.toggle()
    else if (k === 's' && row && inside && !busy) void edit({ op: 'split', ref: row.ref, time: localTime(row, time) })
    else if ((k === 'delete' || k === 'backspace') && row && !busy && !(t && t.closest('button'))) void edit({ op: 'delete', ref: row.ref })
    else if (k === 'arrowleft' || k === 'arrowright') {
      if (t && t.closest('[role=slider], [role=radiogroup], [role=tablist]')) return
      const n = (k === 'arrowleft' ? -1 : 1) * (e.shiftKey ? 30 : 1)
      player.current?.step(n)
    } else return
    e.preventDefault()
  }
  useEffect(() => {
    const on = (e: KeyboardEvent) => keys.current(e)
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [])

  if (!read || !project) {
    return (
      <div className="ed" ref={root} aria-busy={!loadError}>
        <Panel className="ed-top">
          <Button kind="quiet" icon="back" aria-label="Back to Home" onClick={onBack} />
          <h2 className="title trunc">{loadError ? 'Project not opened' : 'Opening the project'}</h2>
        </Panel>
        <div className="ed-status">
          <StatusLine text={loadError ? `This project could not be opened. ${loadError}` : 'Reading the project files…'} problem={!!loadError} />
          {loadError && !gone && <Button kind="quiet" onClick={() => { setLoadError(''); void reload() }}>Try again</Button>}
          {loadError && <Button icon="back" onClick={onBack}>Back to Home</Button>}
        </div>
      </div>
    )
  }

  const total = length || read.duration
  const palette = {
    bg: varColor(vars, 'mc-bg', 'var(--sunk)'),
    text: varColor(vars, 'mc-text', 'var(--ink)'),
    accent: varColor(vars, 'mc-accent', 'var(--accent)'),
    font: 'var(--font-display)',
  }
  // Only the agent's build work ("check") is building; stills for notes are not.
  const busyLine = (() => {
    const j = jobs.find((x) => x.state === 'running' && x.kind === 'check')
    return j ? j.message || 'The agent is checking the video' : ''
  })()

  const sideTabs = (
    <Tabs label="Left panel" value={side} onChange={setSide}
      options={[{ value: 'scenes', label: `Scenes ${scenes.length || ''}`.trim() }, { value: 'files', label: 'Files' }]} />
  )

  return (
    <div className="ed" ref={root}>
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
        <Button kind="primary" disabled={renderLive || gone} onClick={startRender}
          title={`Render ${opts.format.toUpperCase()} · ${opts.quality} · ${opts.fps} fps (change it under Render)`}>
          {renderLive ? 'Rendering' : 'Render'}
        </Button>
      </Panel>
      {loadError && (
        <div className="ed-status">
          <StatusLine text={gone ? loadError : `Could not re-read the project. ${loadError}`} problem />
          {gone && <Button icon="back" onClick={onBack}>Back to Home</Button>}
        </div>
      )}
      {status && (
        <div className="ed-status">
          <StatusLine text={status.text} problem={status.problem} />
          <Button kind="quiet" icon="x" aria-label="Dismiss" onClick={() => setStatus(null)} />
        </div>
      )}

      {side === 'files' ? (
        <Files id={id} version={version} head={sideTabs} onUse={(m) => openChat(slotKey, m)} />
      ) : <Scenes scenes={scenes} info={info} total={total} palette={palette} ratio={ratio} busy={busyLine} head={sideTabs}
        selected={scene?.id ?? ''}
        onSelect={(h) => {
          const r = rows.find((x) => x.id === h.id && !x.nested)
          if (r) setSelected(r.ref)
          setPicked(null)
          setFocus(h.id)
          seek(h.start + 0.01)
        }}
        onOrder={(order) => write(() => editor.order(id, order), (a) => {
          fresh('read')
          setRead((p) => (p ? { ...p, scenes: [...a.scenes], duration: a.duration } : p))
          say('Scenes reordered.')
        }, true)} />}

      <Preview ref={player} src={`${fileUrl(id, 'index.html')}?v=${version}`} ratio={ratio} guide={guide ?? ratio} startAt={1.2}
        time={time} length={total} playing={playing} notes={notes} draft={draft} tool={tool}
        onTool={(t) => { setTool(t); if (t === 'select') setDraft(null) }} picked={focus} onPick={pick}
        onTime={setTime} onPlaying={setPlaying} onDuration={setLength}
        onPin={setDraft} saving={savingNote} onSave={saveNote} onCancel={() => setDraft(null)}
        unsent={unsent} onSend={sendNotes}
        onNote={(n) => seek(n.time)} />

      <Inspector row={row} texts={texts.file === sceneFile ? texts.spots : []} textsFile={texts.file} variables={vars} focus={focus}
        picked={picked && picked.ids[0] === focus ? picked : null} fields={fields} pictures={pictures}
        pictureUrl={(rel) => fileUrl(id, rel)}
        onField={(scene, values) => write(() => editor.setSceneFields(id, scene, values), (f) => {
          setFields(f)
          say(`Saved in the ${scene} scene.`)
        }, true).then((v) => v !== undefined)}
        onAskAbout={(what) => openChat(slotKey, what)}
        onCommentOn={(p) => {
          player.current?.pause()
          setTool('comment')
          setDraft({ time, spot: { x: Math.min(98, p.box.x + p.box.w), y: Math.max(2, p.box.y) }, target: `#${p.ids[0]}` })
        }}
        onTiming={(c) => {
          if (c.start !== undefined) void edit({ op: 'move', ref: c.ref, time: c.start })
          if (c.duration !== undefined) void edit({ op: 'trim', ref: c.ref, duration: c.duration })
        }}
        onText={(file, el, text) => write(() => editor.text(id, file, el, text), () => say(`Text of #${el} saved.`), true)}
        fonts={fonts} styleName={project.style ? styleName(project.style) : ''}
        onLive={(values) => player.current?.setVars(values)}
        onVariables={(values, replay) => write(() => editor.setVariables(id, values), (a) => { fresh('vars'); setVars(a.variables) }, replay ? true : 'quiet')
          .then((v) => v !== undefined)}
        onAsk={() => openChat(slotKey)} />

      <Timeline tl={tl} problem={tlProblem} length={total} time={time} sceneSrc={scene?.src} selected={selected} busy={busy}
        onSeek={seek} onSelect={(r) => { setSelected(r.ref); setFocus(r.id); setPicked(null) }} onEdit={(e) => void edit(e)} onUndo={() => void undo()} />

      <div className="drawer">
        <Notes notes={notes} draft={draft} ratio={ratio} stillUrl={(rel) => fileUrl(id, rel)}
          onJump={(n) => seek(n.time)}
          onRemove={(n) => write(() => editor.removeNote(id, n.id), () => { fresh('notes'); setNotes((ns) => ns.filter((x) => x.id !== n.id)) })}
          onSend={sendNotes} />
        <RenderQueue jobs={jobs.filter(isRender)} reports={reports} options={opts} onOptions={setOpts}
          onRender={startRender}
          onCancel={(job) => write(() => editor.cancel(id, job), () => say('Render cancelled.'))}
          onReveal={(n) => write(() => editor.reveal(id, n))} downloadUrl={(n) => editor.downloadUrl(id, n)} />
      </div>
    </div>
  )
}
