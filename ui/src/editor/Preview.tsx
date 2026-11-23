import { createElement, forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState, type PointerEvent } from 'react'
import { PLAYER_URL, RUNTIME_URL } from '../model/api'
import type { Note, Ratio } from '../model/types'
import { Button, Panel, Px } from '../parts'
import { timecode } from '../pages/format'
import { openNotes } from './layout'

/** `none`: the video only plays (style sample, chat tab). `select` picks what is under the pointer. */
export type Tool = 'none' | 'select' | 'comment' | 'draw'

/** A note being written: where it was pinned, before it has text. */
export interface Draft {
  time: number
  spot: { x: number; y: number }
  circle?: { x: number; y: number; r: number }
  /** A Draw mark: points in percent of the frame. */
  stroke?: [number, number][]
  /** The element under the note (`#id`), when the video could tell. */
  target?: string
}

/** What Select found under the pointer: the element with an id, and where it sits (percent of the frame). */
export interface Pick {
  /** Ids from the element under the pointer out to the root, innermost first. */
  ids: string[]
  box: { x: number; y: number; w: number; h: number }
}

/** The subset of `<hyperframes-player>` the editor drives (README, 0.9.81). */
interface PlayerEl extends HTMLElement {
  play(): void
  pause(): void
  seek(t: number, o?: { keepPlaying?: boolean }): void
  currentTime: number
  duration: number
  paused: boolean
  /** The composition's iframe (same origin: the player's sandbox keeps allow-same-origin). */
  readonly iframeElement?: HTMLIFrameElement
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
  /** Select clicked an element: its ids, innermost first. */
  onPick?: (ids: string[]) => void
  /** The id Select picked last, outlined until something else is picked. */
  picked?: string
  /** Select, Draw and Comment; off for the live style sample and the chat tab. */
  tools?: boolean
}>(function Preview({ src, ratio, guide, time, length, playing, notes, draft, tool, onTool, onTime, onPlaying, onDuration, onPin, onNote, onPick, picked, tools = true }, ref) {
  const frame = useRef<HTMLDivElement>(null)
  const player = useRef<PlayerEl | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'missing'>('loading')
  const [stroke, setStroke] = useState<[number, number][] | null>(null)
  const [hover, setHover] = useState<Pick | null>(null)

  useEffect(() => {
    let alive = true
    void loadPlayer().then((ok) => alive && setState(ok ? 'ready' : 'missing'))
    return () => { alive = false }
  }, [])

  // The player has loaded a video at least once: until then the transport is off.
  const [loaded, setLoaded] = useState(false)
  // Where to put the playhead back when `src` changes (a save reloads the video).
  const timeNow = useRef(time)
  timeNow.current = time
  const shownSrc = useRef(src)
  const resumeAt = useRef(0)
  if (shownSrc.current !== src) {
    shownSrc.current = src
    resumeAt.current = timeNow.current
  }
  const cb = useRef({ onTime, onPlaying, onDuration })
  cb.current = { onTime, onPlaying, onDuration }

  // Wire the player's events once it is in the DOM; `src` changes reload it.
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (state !== 'ready' || !host.current) return
    const el = host.current.querySelector('hyperframes-player') as PlayerEl | null
    if (!el) return
    player.current = el
    const time = (e: Event) => cb.current.onTime((e as CustomEvent<{ currentTime?: number }>).detail?.currentTime ?? el.currentTime)
    const dur = () => { if (el.duration) { cb.current.onDuration(el.duration); setLoaded(true) } }
    const ready = () => {
      setLoaded(true)
      dur()
      const t = resumeAt.current
      resumeAt.current = 0
      if (t > 0) {
        const to = el.duration ? Math.min(t, el.duration) : t
        el.seek(to)
        cb.current.onTime(to)
      }
    }
    const play = () => cb.current.onPlaying(true)
    const stop = () => cb.current.onPlaying(false)
    const wired: [string, (e: Event) => void][] = [
      ['timeupdate', time], ['play', play], ['pause', stop], ['ended', stop], ['ready', ready], ['durationchange', dur],
    ]
    for (const [name, f] of wired) el.addEventListener(name, f)
    return () => {
      for (const [name, f] of wired) el.removeEventListener(name, f)
      if (player.current === el) player.current = null
    }
  }, [state, src])

  const api: PlayerHandle = useMemo(() => ({
    toggle: () => { const p = player.current; if (p) (p.paused ? p.play() : p.pause()) },
    seek: (t) => { player.current?.seek(Math.max(0, Math.min(length, t)), { keepPlaying: true }); onTime(t) },
    step: (n) => { const p = player.current; if (!p) return; p.pause(); const t = Math.max(0, Math.min(length, p.currentTime + n / FPS)); p.seek(t); onTime(t) },
    pause: () => player.current?.pause(),
  }), [length, onTime])
  useImperativeHandle(ref, () => api, [api])

  const at = (e: { clientX: number; clientY: number }) => {
    const r = frame.current!.getBoundingClientRect()
    return { x: clamp(((e.clientX - r.left) / r.width) * 100), y: clamp(((e.clientY - r.top) / r.height) * 100) }
  }
  const aspect = RATIO[ratio]
  /** The element of the video under a point, read from the player's iframe. */
  const look = (e: { clientX: number; clientY: number }): Pick | null =>
    frame.current && player.current ? pickAt(player.current, frame.current, e.clientX, e.clientY) : null
  const down = (e: PointerEvent) => {
    if (tool === 'none' || e.button !== 0) return
    e.preventDefault() // keep focus for the note field that opens next
    if (tool === 'select') {
      const hit = look(e)
      if (hit) onPick?.(hit.ids)
      return
    }
    player.current?.pause()
    const p = at(e)
    const target = look(e)?.ids[0]
    if (tool === 'comment') onPin({ time, spot: p, ...(target ? { target: `#${target}` } : {}) })
    else { e.currentTarget.setPointerCapture(e.pointerId); setStroke([[round(p.x), round(p.y)]]) }
  }
  const move = (e: PointerEvent) => {
    if (tool === 'select') { setHover(look(e)); return }
    if (!stroke) return
    const p = at(e)
    const [lx, ly] = stroke[stroke.length - 1]
    if (Math.hypot(p.x - lx, (p.y - ly) / aspect) < 0.4) return
    setStroke([...stroke, [round(p.x), round(p.y)]])
  }
  const up = (e: PointerEvent) => {
    const s = stroke
    setStroke(null)
    if (!s || s.length < 3) return
    const xs = s.map((q) => q[0]), ys = s.map((q) => q[1])
    const box = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }
    if (box.x1 - box.x0 < 1 && box.y1 - box.y0 < 1) return
    const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2
    const r = Math.min(50, Math.max(box.x1 - box.x0, (box.y1 - box.y0) / aspect) / 2)
    // What the mark is on: the element under its middle, else under where the pen went down.
    const fr = frame.current!.getBoundingClientRect()
    const mid = look({ clientX: fr.left + (cx / 100) * fr.width, clientY: fr.top + (cy / 100) * fr.height })
      ?? look(e)
    onPin({
      time, spot: { x: s[0][0], y: s[0][1] }, stroke: thin(s, 200),
      circle: { x: round(cx), y: round(cy), r: round(r) },
      ...(mid?.ids[0] ? { target: `#${mid.ids[0]}` } : {}),
    })
  }
  const pickedBox = useMemo(() => {
    if (!picked || tool !== 'select' || !frame.current || !player.current) return null
    return boxOf(player.current, frame.current, picked)
    // Re-measured as the playhead moves: the element may move with it.
  }, [picked, tool, time, src]) // eslint-disable-line react-hooks/exhaustive-deps

  // Pins show for notes within two seconds of the playhead (and the one being written).
  // Numbered as the tray numbers them: open notes by time.
  const open = openNotes(notes)
  const near = open.filter((n) => Math.abs(n.time - time) < 2)
  const usable = state === 'ready' && loaded
  const p = length ? (time / length) * 100 : 0
  return (
    <Panel as="section" className="preview" aria-label="Preview">
      <div className="stage">
        <div ref={frame} className={`frame${tool === 'comment' || tool === 'draw' ? ' commenting' : ''}`}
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
          <div className={`notes-layer tool-${tool}`} onPointerDown={down} onPointerMove={move} onPointerUp={up}
            onPointerLeave={() => setHover(null)}
            style={{ pointerEvents: tool === 'none' ? 'none' : 'auto' }}>
            {tool === 'select' && pickedBox && <Outline b={pickedBox} label={`#${picked}`} sel />}
            {tool === 'select' && hover && hover.ids[0] !== picked && <Outline b={hover.box} label={`#${hover.ids[0]}`} />}
            <svg className="marks" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {near.filter((n) => n.stroke).map((n) => <Stroke key={n.id} pts={n.stroke!} />)}
              {draft?.stroke && <Stroke pts={draft.stroke} live />}
              {stroke && <Stroke pts={stroke} live />}
            </svg>
            {near.map((n) => (
              <span key={n.id} style={{ display: 'contents' }}>
                {n.circle && !n.stroke && <Ring c={n.circle} />}
                <button type="button" className="pin" style={{ left: `${n.spot.x}%`, top: `${n.spot.y}%`, pointerEvents: 'auto' }}
                  aria-label={`Note: ${n.text}`} onClick={() => onNote(n)}>
                  {open.indexOf(n) + 1}
                </button>
              </span>
            ))}
            {draft && (
              <>
                {draft.circle && !draft.stroke && <Ring c={draft.circle} />}
                <div className="pin draft" style={{ left: `${draft.spot.x}%`, top: `${draft.spot.y}%` }} aria-hidden="true">+</div>
              </>
            )}
          </div>
        </div>
        {tools && (
          <div className="toolbar" role="toolbar" aria-label="Preview tools">
            <div className="tool-set">
              <Button kind="quiet" icon="cursor" aria-label="Select (V)" title="Select (V)" aria-pressed={tool === 'select'} onClick={() => onTool('select')} />
              <Button kind="quiet" icon="pen" aria-label="Draw (D)" title="Draw (D)" aria-pressed={tool === 'draw'} onClick={() => onTool(tool === 'draw' ? 'select' : 'draw')} />
              <Button kind="quiet" icon="comment" aria-label="Comment (C)" title="Comment (C)" aria-pressed={tool === 'comment'} onClick={() => onTool(tool === 'comment' ? 'select' : 'comment')} />
            </div>
            <span className="tool-hint">{HINT[tool]}</span>
          </div>
        )}
      </div>
      <div className="transport">
        <Button kind="quiet" icon="back" aria-label="Previous frame" disabled={!usable} onClick={() => api.step(-1)} />
        <Button kind="primary" icon={playing ? 'pause' : 'play'} aria-label={playing ? 'Pause' : 'Play'}
          onClick={() => api.toggle()} disabled={!usable} />
        <Button kind="quiet" icon="fwd" aria-label="Next frame" disabled={!usable} onClick={() => api.step(1)} />
        <span className="tc">{timecode(time)}</span><span className="tc faint">/ {timecode(length)}</span>
        <div className="scrub" role="slider" tabIndex={usable ? 0 : -1} aria-label="Seek" aria-valuemin={0} aria-valuemax={Math.round(length)}
          aria-valuenow={Math.round(time)} aria-valuetext={timecode(time)} aria-disabled={!usable}
          style={usable ? undefined : { opacity: 0.45, cursor: 'default' }}
          onPointerDown={(e) => {
            if (!usable) return
            const r = e.currentTarget.getBoundingClientRect()
            const go = (x: number) => api.seek(clamp((x - r.left) / r.width, 0, 1) * length)
            go(e.clientX)
            const mv = (ev: globalThis.PointerEvent) => go(ev.clientX)
            const stop = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', stop) }
            addEventListener('pointermove', mv)
            addEventListener('pointerup', stop)
          }}
          onKeyDown={(e) => {
            if (!usable) return
            const h = api
            if (e.key === 'ArrowRight') h.seek(Math.min(length, time + (e.shiftKey ? 1 / FPS : 1)))
            if (e.key === 'ArrowLeft') h.seek(Math.max(0, time - (e.shiftKey ? 1 / FPS : 1)))
          }}>
          <i style={{ width: `${p}%` }} />
        </div>
      </div>
    </Panel>
  )
})

const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v))
const round = (v: number) => Math.round(v * 10) / 10

const HINT: Record<Tool, string> = {
  none: '',
  select: 'Click anything in the video to pick it',
  draw: 'Draw on the video to show the agent what you mean',
  comment: 'Click a spot to leave a note for the agent',
}

/** At most *max* points, evenly kept (first and last always). */
export function thin(pts: [number, number][], max: number): [number, number][] {
  if (pts.length <= max) return pts
  const step = (pts.length - 1) / (max - 1)
  return Array.from({ length: max }, (_, i) => pts[Math.round(i * step)])
}

/** The composition's document and how its pixels map onto the frame, or null when it cannot be read. */
function view(player: PlayerEl, frame: HTMLElement) {
  const iframe = player.iframeElement
  let doc: Document | null = null
  try { doc = iframe?.contentDocument ?? null } catch { doc = null }
  if (!iframe || !doc?.documentElement) return null
  const r = iframe.getBoundingClientRect()
  if (!r.width || !r.height || !iframe.clientWidth) return null
  const f = frame.getBoundingClientRect()
  return { doc, r, f, sx: iframe.clientWidth / r.width, sy: iframe.clientHeight / r.height }
}

type View = NonNullable<ReturnType<typeof view>>

/** An element's box in percent of the frame. */
function toFrame(v: View, b: DOMRect) {
  const left = v.r.left + b.left / v.sx - v.f.left, top = v.r.top + b.top / v.sy - v.f.top
  return { x: (left / v.f.width) * 100, y: (top / v.f.height) * 100, w: (b.width / v.sx / v.f.width) * 100, h: (b.height / v.sy / v.f.height) * 100 }
}

const SKIP = new Set(['HTML', 'BODY', 'SCRIPT', 'STYLE'])

/**
 * What is under a point of the frame: the top-most element that has an id (or sits
 * in one), skipping full-frame layers (grain, backgrounds) when something smaller
 * is there. Ids run innermost first, so the caller can find the clip it belongs to.
 */
export function pickAt(player: PlayerEl, frame: HTMLElement, clientX: number, clientY: number): Pick | null {
  const v = view(player, frame)
  if (!v) return null
  const x = (clientX - v.r.left) * v.sx, y = (clientY - v.r.top) * v.sy
  const vw = v.doc.documentElement.clientWidth || 1, vh = v.doc.documentElement.clientHeight || 1
  const under = v.doc.elementsFromPoint(x, y).filter((el) => !SKIP.has(el.tagName))
  const ids = (el: Element) => {
    const out: string[] = []
    for (let n: Element | null = el; n && n.tagName !== 'BODY'; n = n.parentElement) if (n.id) out.push(n.id)
    return out
  }
  let best: Element | null = null
  for (const el of under) {
    if (!ids(el).length) continue
    const b = el.getBoundingClientRect()
    const full = b.width * b.height >= 0.9 * vw * vh
    if (!best) best = el
    if (!full) { best = el; break }
  }
  if (!best) return null
  // Outline the element that carries the innermost id: a bare <span> inside a title outlines the title.
  let owner: Element = best
  while (!owner.id && owner.parentElement) owner = owner.parentElement
  return { ids: ids(best), box: toFrame(v, owner.getBoundingClientRect()) }
}

/** Where the element with *id* is now, in percent of the frame. */
function boxOf(player: PlayerEl, frame: HTMLElement, id: string) {
  const v = view(player, frame)
  const el = v?.doc.getElementById(id)
  if (!v || !el) return null
  const b = el.getBoundingClientRect()
  return b.width && b.height ? toFrame(v, b) : null
}

function Outline({ b, label, sel }: { b: Pick['box']; label: string; sel?: boolean }) {
  return (
    <div className={`pick${sel ? ' sel' : ''}`} style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` }} aria-hidden="true">
      <span>{label}</span>
    </div>
  )
}

function Stroke({ pts, live }: { pts: [number, number][]; live?: boolean }) {
  return <polyline className={live ? 'live' : ''} points={pts.map((p) => p.join(',')).join(' ')} vectorEffect="non-scaling-stroke" />
}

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
