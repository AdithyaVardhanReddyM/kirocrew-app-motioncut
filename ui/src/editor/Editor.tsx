import { useCallback, useEffect, useRef, useState } from 'react'
import { editor, isHarness, projects } from '../model/api'
import type { Note, Project, Ratio } from '../model/types'
import { useOpenProjectChat } from '../host'
import { Button, Panel, Segmented, StatusLine } from '../parts'
import { Inspector } from './Inspector'
import { Notes, notesMessage } from './Notes'
import { Preview, type Tool } from './Preview'
import { RenderQueue, type RenderOptions } from './RenderQueue'
import { Scenes } from './Scenes'
import { Timeline } from './Timeline'

const FPS = 30

/**
 * The editor shell (spec 03): top bar, preview, scenes, inspector, timeline,
 * notes tray and render queue. Reads `GET projects/{id}`; writes go to the
 * spec 03 routes, or stay local while those routes are not there yet.
 */
export function Editor({ id, onBack }: { id: string; onBack: () => void }) {
  const [project, setProject] = useState<Project | null>(null)
  const [demo, setDemo] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [selected, setSelected] = useState('')
  const [clip, setClip] = useState('')
  const [time, setTime] = useState(14.2)
  const [playing, setPlaying] = useState(false)
  const [tool, setTool] = useState<Tool>('none')
  const [opts, setOpts] = useState<RenderOptions>({ format: 'mp4', quality: 'standard', fps: '30' })
  const openChat = useOpenProjectChat()

  useEffect(() => {
    let alive = true
    projects.get(id).then(
      (a) => {
        if (!alive) return
        setProject(a.data)
        setDemo(a.demo)
        setTime(a.demo ? 14.2 : 0)
        const sel = a.data.scenes.find((s) => s.id === 's3') ?? a.data.scenes[0]
        setSelected(sel?.id ?? '')
        setClip(a.data.tracks[0]?.clips.find((c) => c.scene === sel?.id)?.id ?? '')
      },
      (e) => alive && setError((e as Error).message),
    )
    return () => { alive = false }
  }, [id])

  // Play moves the playhead. Motion here only means "the video is playing".
  const raf = useRef(0)
  useEffect(() => {
    if (!playing || !project) return
    let last = performance.now()
    const tick = (now: number) => {
      setTime((t) => {
        const next = t + (now - last) / 1000
        return next >= project.length ? 0 : next
      })
      last = now
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [playing, project])

  const patch = useCallback((f: (p: Project) => Project) => setProject((p) => (p ? f(p) : p)), [])
  const fail = (e: unknown) => setError((e as Error).message)

  if (error && !project) return <StatusLine text={`This project could not be opened. ${error}`} problem />
  if (!project) return null

  const index = Math.max(0, project.scenes.findIndex((s) => s.id === selected))
  const scene = project.scenes[index]
  const sceneAt = (t: number) => project.tracks[0]?.clips.find((c) => t >= c.start && t < c.end)?.scene ?? scene?.id ?? ''

  const addNote = (spot: { x: number; y: number; drawing?: Note['drawing'] }) => {
    const n: Note = { id: `n${Date.now().toString(36)}`, text: '', at: time, scene: sceneAt(time), ...spot }
    patch((p) => ({ ...p, notes: [...p.notes, n] }))
    setTool('none')
    setPlaying(false)
  }

  const sendNotes = async () => {
    const open = project.notes.filter((n) => n.text)
    try {
      await editor.notes(demo, project.id, { send: open.map((n) => n.id), notes: open })
      openChat(project.slotKey, notesMessage(project.title, open, project.scenes))
    } catch (e) { fail(e) }
  }

  const render = async () => {
    const body = { format: opts.format, quality: opts.quality, fps: Number(opts.fps) }
    try {
      await editor.render(demo, project.id, body)
      if (demo) {
        patch((p) => ({ ...p, renders: [{ id: `r${Date.now()}`, ...body, fps: body.fps as 30 | 60, state: 'queued', progress: 0, message: '' }, ...p.renders] }))
      }
    } catch (e) { fail(e) }
  }

  const ratio = async (r: Ratio) => {
    patch((p) => ({ ...p, ratio: r }))
    await editor.variables(demo, project.id, { ratio: r }).catch(fail)
  }

  return (
    <div className="ed">
      <Panel className="ed-top">
        <Button kind="quiet" icon="back" aria-label="Back to Home" onClick={onBack} />
        <h2 className="title">{project.title}</h2>
        <Segmented label="Aspect ratio" value={project.ratio} onChange={ratio}
          options={(['16:9', '9:16', '1:1', '4:5'] as Ratio[]).map((r) => ({ value: r, label: r }))} />
        <span className="chip"><i style={{ background: project.style.swatch }} />{project.style.name}</span>
        <span className="grow" />
        {(demo && !isHarness()) ? <span className="faint small hide-n">Sample project</span> : <span className="faint small hide-n">{project.saved ? 'Saved' : 'Saving'}</span>}
        <Button icon="chat" onClick={() => openChat(project.slotKey)}>Open chat</Button>
        <Button kind="primary" onClick={render}>Render</Button>
      </Panel>
      {(error || notice) && (
        <div style={{ gridColumn: '1 / -1' }}><StatusLine text={error || notice} problem={!!error} /></div>
      )}

      <Scenes scenes={project.scenes} total={project.length} selected={selected}
        onSelect={(sid) => { setSelected(sid); setClip(project.tracks[0]?.clips.find((c) => c.scene === sid)?.id ?? '') }}
        onMove={(from, to) => {
          patch((p) => {
            const scenes = [...p.scenes]
            const [s] = scenes.splice(from, 1)
            scenes.splice(to, 0, s)
            return { ...p, scenes }
          })
          void editor.timeline(demo, project.id, { op: 'reorder', from, to }).catch(fail)
        }} />

      <Preview ratio={project.ratio} previewUrl={project.previewUrl} time={time} length={project.length}
        playing={playing} notes={project.notes} noteScene={sceneAt(time)} tool={tool} onTool={setTool}
        onPlay={() => setPlaying((p) => !p)}
        onStep={(d) => { setPlaying(false); setTime((t) => Math.min(project.length, Math.max(0, t + d / FPS))) }}
        onSeek={setTime} onPin={addNote} />

      <Inspector project={project} scene={scene} index={index}
        onText={(text) => patch((p) => ({ ...p, element: p.element ? { ...p.element, text } : p.element }))}
        onVariable={(name, value) => {
          patch((p) => ({ ...p, variables: p.variables.map((v) => (v.name === name ? { ...v, value } : v)) }))
          void editor.variables(demo, project.id, { [name]: value }).catch(fail)
        }} />

      <Timeline project={project} time={time} selectedClip={clip} onSeek={setTime}
        onSelectClip={(cid, sid) => { setClip(cid); if (sid) setSelected(sid) }}
        onSplit={() => {
          if (!clip) return
          void editor.timeline(demo, project.id, { op: 'split', clip, at: time }).catch(fail)
          if (demo) setNotice('Split runs once the timeline route is ready.')
        }} />

      <div className="drawer">
        <Notes notes={project.notes} scenes={project.scenes}
          onText={(nid, text) => patch((p) => ({ ...p, notes: p.notes.map((n) => (n.id === nid ? { ...n, text } : n)) }))}
          onSend={sendNotes} />
        <RenderQueue jobs={project.renders} options={opts} onOptions={setOpts}
          onShowFolder={() => setNotice('Show in folder arrives with the render route.')}
          onCancel={(jid) => {
            patch((p) => ({ ...p, renders: p.renders.map((r) => (r.id === jid ? { ...r, state: 'cancelled' } : r)) }))
            void editor.cancelRender(demo, project.id, jid).catch(fail)
          }} />
      </div>
    </div>
  )
}
