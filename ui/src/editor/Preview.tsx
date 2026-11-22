import { createElement, forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState, type PointerEvent } from 'react'
import { PLAYER_URL, RUNTIME_URL } from '../model/api'
import type { Note, Ratio } from '../model/types'
import { Button, Panel, Px } from '../parts'
import { timecode } from '../pages/format'

export type Tool = 'none' | 'comment' | 'draw'

/** A note being written: where it was pinned, before it has text. */
export interface Draft {
  time: number
  spot: { x: number; y: number }
  circle?: { x: number; y: number; r: number }
}

/** The subset of `<hyperframes-player>` the editor drives (README, 0.9.81). */
interface PlayerEl extends HTMLElement {
  play(): void
  pause(): void
  seek(t: number, o?: { keepPlaying?: boolean }): void
  currentTime: number
  duration: number
  paused: boolean
}

export interface PlayerHandle {
  toggle(): void
  seek(t: number): void
  step(frames: number): void
  pause(): void
}

const RATIO: Record<Ratio, number> = { '16:9': 16 / 9, '9:16': 9 / 16, '1:1': 1, '4:5': 4 / 5 }
const FPS = 30
const FRAME_MAX: Record<Ratio, number> = { '16:9': 760, '9:16': 300, '1:1': 440, '4:5': 400 }

let loading: Promise<boolean> | null = null

/** Load the player script once (served by the app from the engine, so no network). */
function loadPlayer(): Promise<boolean> {
  if (customElements.get('hyperframes-player')) return Promise.resolve(true)
  loading ??= new Promise<boolean>((resolve) => {
    const s = document.createElement('script')
    s.src = PLAYER_URL
    s.onload = () => resolve(!!customElements.get('hyperframes-player'))
    s.onerror = () => { loading = null; resolve(false) }
    document.head.appendChild(s)
  })
  return loading
}

/**
 * The preview: `<hyperframes-player>` on the project's index.html, with our own
 * transport, safe-area guides for the ratio, and the Comment / Draw layer.
 */
export const Preview = forwardRef<PlayerHandle, {
  src: string
  ratio: Ratio
  guide: Ratio
  time: number
  length: number
  playing: boolean
  notes: Note[]
  draft: Draft | null
  tool: Tool
  onTool: (t: Tool) => void
  onTime: (t: number) => void
  onPlaying: (p: boolean) => void
  onDuration: (d: number) => void
  onPin: (d: Draft) => void
  onNote: (n: Note) => void
  /** Comment and Draw; off for the live style sample and the chat tab. */
  tools?: boolean
}>(function Preview({ src, ratio, guide, time, length, playing, notes, draft, tool, onTool, onTime, onPlaying, onDuration, onPin, onNote, tools = true }, ref) {
  const frame = useRef<HTMLDivElement>(null)
  const player = useRef<PlayerEl | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'missing'>('loading')
  const [drag, setDrag] = useState<{ x: number; y: number; r: number } | null>(null)

  useEffect(() => {
    let alive = true
    void loadPlayer().then((ok) => alive && setState(ok ? 'ready' : 'missing'))
    return () => { alive = false }
  }, [])

  // Wire the player's events once it is in the DOM; `src` changes reload it.
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (state !== 'ready' || !host.current) return
    const el = host.current.querySelector('hyperframes-player') as PlayerEl | null
    if (!el) return
    player.current = el
    const on = (name: string, f: (e: Event) => void) => el.addEventListener(name, f)
    const time = (e: Event) => onTime((e as CustomEvent<{ currentTime?: number }>).detail?.currentTime ?? el.currentTime)
    const dur = () => el.duration && onDuration(el.duration)
    on('timeupdate', time)
    on('play', () => onPlaying(true))
    on('pause', () => onPlaying(false))
    on('ended', () => onPlaying(false))
    on('ready', dur)
    on('durationchange', dur)
    return () => { player.current = null }
    // The handlers are stable setters from the Editor.
  }, [state, src])

  const api: PlayerHandle = useMemo(() => ({
    toggle: () => { const p = player.current; if (p) (p.paused ? p.play() : p.pause()) },
    seek: (t) => { player.current?.seek(Math.max(0, Math.min(length, t)), { keepPlaying: true }); onTime(t) },
    step: (n) => { const p = player.current; if (!p) return; p.pause(); const t = Math.max(0, Math.min(length, p.currentTime + n / FPS)); p.seek(t); onTime(t) },
    pause: () => player.current?.pause(),
  }), [length, onTime])
  useImperativeHandle(ref, () => api, [api])

  const at = (e: PointerEvent) => {
    const r = frame.current!.getBoundingClientRect()
    return { x: clamp(((e.clientX - r.left) / r.width) * 100), y: clamp(((e.clientY - r.top) / r.height) * 100) }
  }
  const aspect = RATIO[ratio]
  const down = (e: PointerEvent) => {
    if (tool === 'none') return
    e.preventDefault() // keep focus for the note field that opens next
    player.current?.pause()
    const p = at(e)
    if (tool === 'comment') onPin({ time, spot: p })
    else { e.currentTarget.setPointerCapture(e.pointerId); setDrag({ ...p, r: 0 }) }
  }
  const move = (e: PointerEvent) => {
    if (!drag) return
    const p = at(e)
    // r is a percent of the frame's width; y distances are scaled by the aspect.
    setDrag({ ...drag, r: Math.min(50, Math.hypot(p.x - drag.x, (p.y - drag.y) / aspect)) })
  }
  const up = () => {
    if (drag && drag.r > 1.5) onPin({ time, spot: { x: drag.x, y: drag.y }, circle: { x: round(drag.x), y: round(drag.y), r: round(drag.r) } })
    setDrag(null)
  }

  // Pins show for notes within two seconds of the playhead (and the one being written).
  const near = notes.filter((n) => n.status === 'open' && Math.abs(n.time - time) < 2)
  const p = length ? (time / length) * 100 : 0
  return (
    <Panel as="section" className="preview" aria-label="Preview">
      <div className="stage">
        <div ref={frame} className={`frame${tool !== 'none' ? ' commenting' : ''}`}
          style={{ aspectRatio: `${aspect}`, maxWidth: FRAME_MAX[ratio] }}>
          <div ref={host} className="player-host">
            {state === 'ready' && createElement('hyperframes-player', {
              src, 'runtime-src': RUNTIME_URL, 'disable-click-to-play': '', 'disable-fullscreen': '',
              'assets-loading-ui': 'none', 'shader-loading': 'none',
            })}
          </div>
          {state !== 'ready' && (
            <div className="no-player">
              <Px mode="mark" />
              <span>{state === 'loading' ? 'Loading the player' : 'The preview needs the video engine. Install it in Setup.'}</span>
            </div>
          )}
          <Guides ratio={ratio} guide={guide} />
          <div className="notes-layer" onPointerDown={down} onPointerMove={move} onPointerUp={up}
            style={{ pointerEvents: tool === 'none' ? 'none' : 'auto' }}>
            {near.map((n) => (
              <span key={n.id} style={{ display: 'contents' }}>
                {n.circle && <Ring c={n.circle} />}
                <button type="button" className="pin" style={{ left: `${n.spot.x}%`, top: `${n.spot.y}%`, pointerEvents: 'auto' }}
                  aria-label={`Note: ${n.text}`} onClick={() => onNote(n)}>
                  {notes.filter((x) => x.status === 'open').indexOf(n) + 1}
                </button>
              </span>
            ))}
            {draft && (
              <>
                {draft.circle && <Ring c={draft.circle} />}
                <div className="pin draft" style={{ left: `${draft.spot.x}%`, top: `${draft.spot.y}%` }} aria-hidden="true">+</div>
              </>
            )}
            {drag && drag.r > 0 && <Ring c={drag} />}
          </div>
        </div>
      </div>
      <div className="transport">
        <Button kind="quiet" icon="back" aria-label="Previous frame" onClick={() => api.step(-1)} />
        <Button kind="primary" icon={playing ? 'pause' : 'play'} aria-label={playing ? 'Pause' : 'Play'}
          onClick={() => api.toggle()} disabled={state !== 'ready'} />
        <Button kind="quiet" icon="fwd" aria-label="Next frame" onClick={() => api.step(1)} />
        <span className="tc">{timecode(time)}</span><span className="tc faint">/ {timecode(length)}</span>
        <div className="scrub" role="slider" tabIndex={0} aria-label="Seek" aria-valuemin={0} aria-valuemax={Math.round(length)}
          aria-valuenow={Math.round(time)} aria-valuetext={timecode(time)}
          onPointerDown={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            const go = (x: number) => api.seek(clamp((x - r.left) / r.width, 0, 1) * length)
            go(e.clientX)
            const mv = (ev: globalThis.PointerEvent) => go(ev.clientX)
            const stop = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', stop) }
            addEventListener('pointermove', mv)
            addEventListener('pointerup', stop)
          }}
          onKeyDown={(e) => {
            const h = api
            if (e.key === 'ArrowRight') h.seek(Math.min(length, time + (e.shiftKey ? 1 / FPS : 1)))
            if (e.key === 'ArrowLeft') h.seek(Math.max(0, time - (e.shiftKey ? 1 / FPS : 1)))
          }}>
          <i style={{ width: `${p}%` }} />
        </div>
        {tools && <div className="tools">
          <Button kind="quiet" icon="pin" aria-pressed={tool === 'comment'} onClick={() => onTool(tool === 'comment' ? 'none' : 'comment')}><span>Comment</span></Button>
          <Button kind="quiet" icon="pen" aria-pressed={tool === 'draw'} onClick={() => onTool(tool === 'draw' ? 'none' : 'draw')}><span>Draw</span></Button>
        </div>}
      </div>
    </Panel>
  )
})

const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v))
const round = (v: number) => Math.round(v * 10) / 10

function Ring({ c }: { c: { x: number; y: number; r: number } }) {
  return <div className="ring" style={{ left: `${c.x - c.r}%`, top: `${c.y}%`, width: `${c.r * 2}%` }} />
}

/**
 * Title-safe and action-safe boxes for the video's ratio. When the switch picks
 * another ratio, its centred crop is drawn too, so you can see what a cut keeps.
 */
function Guides({ ratio, guide }: { ratio: Ratio; guide: Ratio }) {
  const a = RATIO[ratio], g = RATIO[guide]
  const crop = guide === ratio ? null : g < a ? { w: (g / a) * 100, h: 100 } : { w: 100, h: (a / g) * 100 }
  return (
    <div className="guides" aria-hidden="true">
      <div className="safe" />
      {crop && <div className="crop" style={{ width: `${crop.w}%`, height: `${crop.h}%` }}><span>{guide}</span></div>}
    </div>
  )
}
