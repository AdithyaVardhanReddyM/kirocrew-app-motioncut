import { useCallback, useEffect, useRef, useState } from 'react'
import { editor, fileUrl, panel } from '../model/api'
import type { Job, Note, ProjectRead, Ratio, RenderReport } from '../model/types'
import { SamplePlayer } from '../editor/SamplePlayer'
import { sceneCards, sceneInfo, type SceneInfo } from '../editor/layout'
import { Button, EmptyState, Progress, StatusLine } from '../parts'
import { clock } from '../pages/format'

const POLL_MS = 1500
const RATIOS: Ratio[] = ['16:9', '9:16', '1:1', '4:5']
const msg = (e: unknown) => (e instanceof Error ? e.message : String(e))
const live = (j: Job) => j.state === 'running' || j.state === 'queued'

export type TabState = 'hidden' | 'loading' | 'none' | 'project'

/** What the tab shows (spec 07): no session → nothing; no project → Start; else the video. */
export function tabState(sessionKey: string | undefined, found: { project: ProjectRead | null } | undefined): TabState {
  if (!sessionKey) return 'hidden'
  if (!found) return 'loading'
  return found.project ? 'project' : 'none'
}

/** Poll only while the tab is shown and the page is visible. */
export const shouldPoll = (active: boolean | undefined, visible: boolean) => active !== false && visible

/**
 * The chat side-panel Video tab: this chat's project, its preview, build
 * progress, open notes and Render. The editor's routes do the work.
 */
export function VideoTab({ sessionKey, active, onStart }: {
  sessionKey: string | undefined
  active: boolean | undefined
  onStart: () => void
}) {
  const [found, setFound] = useState<{ project: ProjectRead | null } | undefined>()
  const [jobs, setJobs] = useState<Job[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [reports, setReports] = useState<RenderReport[]>([])
  const [version, setVersion] = useState(0)
  const [info, setInfo] = useState<Record<string, SceneInfo>>({})
  const [status, setStatus] = useState<{ text: string; problem: boolean } | null>(null)
  const lastChanged = useRef<number | null>(null)
  const id = found?.project?.project.id

  const find = useCallback(async () => {
    if (!sessionKey) return
    try {
      setFound(await panel.byChat(sessionKey))
    } catch (e) {
      setStatus({ text: msg(e), problem: true })
      setFound((f) => f ?? { project: null })
    }
  }, [sessionKey])

  const side = useCallback(async (pid: string) => {
    const [j, n, r, src] = await Promise.allSettled([editor.jobs(pid), editor.notes(pid), editor.renders(pid), editor.source(pid, 'index.html')])
    if (src.status === 'fulfilled') setInfo(sceneInfo(src.value))
    if (j.status === 'fulfilled') setJobs(j.value)
    if (n.status === 'fulfilled') setNotes(n.value.notes)
    if (r.status === 'fulfilled') setReports(r.value.renders)
  }, [])

  useEffect(() => { void find() }, [find])
  useEffect(() => { if (id) void side(id) }, [id, side])

  useEffect(() => {
    if (!sessionKey) return
    let alive = true
    const t = window.setInterval(async () => {
      if (!shouldPoll(active, document.visibilityState === 'visible')) return
      try {
        if (!id) { await find(); return }
        const { changed } = await editor.changed(id)
        if (!alive) return
        if (lastChanged.current !== null && changed !== lastChanged.current) {
          setVersion((x) => x + 1)
          void find()
          void side(id)
        } else if (jobs.some(live)) void side(id)
        lastChanged.current = changed
      } catch { /* next tick */ }
    }, POLL_MS)
    return () => { alive = false; clearInterval(t) }
  }, [sessionKey, active, id, jobs, find, side])

  const state = tabState(sessionKey, found)
  if (state === 'hidden' || state === 'loading') return null
  if (state === 'none' || !found?.project || !id) {
    return (
      <EmptyState title="No video in this chat yet" text="Ask for a video here, or start one. Its preview and scenes show up in this tab."
        action={<Button kind="primary" icon="route" onClick={onStart}>Start a video</Button>} />
    )
  }

  const r = found.project
  const ratio = RATIOS.includes(r.project.ratio as Ratio) ? (r.project.ratio as Ratio) : '16:9'
  const building = jobs.find((j) => live(j) && j.kind !== 'render')
  const rendering = jobs.find((j) => live(j) && j.kind === 'render')
  const open = notes.filter((n) => n.status === 'open')
  const last = reports[0]

  const render = async () => {
    try {
      const a = await editor.render(id, { format: 'mp4', quality: 'standard', fps: 30 })
      setJobs((js) => [{ id: a.job, kind: 'render', state: 'queued', progress: 0 }, ...js])
    } catch (e) { setStatus({ text: msg(e), problem: true }) }
  }
  const send = async () => {
    try {
      const a = await editor.sendNotes(id)
      setStatus({ text: `${a.notes.length} note${a.notes.length === 1 ? '' : 's'} sent to the agent.`, problem: false })
      void side(id)
    } catch (e) { setStatus({ text: msg(e), problem: true }) }
  }

  return (
    <div className="vtab">
      <div className="vtab-head">
        <h2 className="h2 trunc">{r.project.title || id}</h2>
        <span className="faint micro mono">{clock(r.duration)} · {ratio}</span>
      </div>
      <SamplePlayer src={`${fileUrl(id, 'index.html')}?v=${version}`} ratio={ratio} />
      {(building || rendering) && (
        <div className="vtab-job" role="status">
          <span className="small">{(building ?? rendering)?.message || (building ? 'Building a scene' : 'Rendering')}</span>
          <Progress value={(building ?? rendering)?.progress ?? 0.05} label={building ? 'Build progress' : 'Render progress'} anim />
        </div>
      )}
      {status && <StatusLine text={status.text} problem={status.problem} />}
      <ol className="vtab-scenes" aria-label="Scenes">
        {sceneCards(r.scenes, info).map((s, i) => (
          <li key={s.id}><span className="n mono">{i + 1}</span><span className="trunc">{info[s.id]?.line || s.id}</span><span className="faint mono micro">{s.duration.toFixed(1)} s</span></li>
        ))}
      </ol>
      <div className="vtab-acts">
        <Button kind="primary" disabled={!!rendering} onClick={() => void render()}>{rendering ? 'Rendering' : 'Render MP4'}</Button>
        <Button disabled={!open.length} onClick={() => void send()}>Send {open.length || ''} note{open.length === 1 ? '' : 's'}</Button>
      </div>
      {last && <p className="faint micro">Last render: {last.format.toUpperCase()} {last.quality}, {clock(last.duration)}</p>}
    </div>
  )
}
