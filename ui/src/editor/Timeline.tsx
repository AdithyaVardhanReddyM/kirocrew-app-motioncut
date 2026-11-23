import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import type { Timeline as TL, TlRow } from '../model/types'
import { Button, Panel } from '../parts'
import { lanes as laneList, localTime, moveDelta, round } from './layout'

export type Edit =
  | { op: 'move'; ref: string; time: number }
  | { op: 'trim'; ref: string; duration: number }
  | { op: 'split'; ref: string; time: number }
  | { op: 'delete'; ref: string }

const TONES = ['g', 'y', 'b', 'l'] as const

/**
 * The timeline: one lane per track (scenes, captions), then one lane per timed
 * element inside the selected scene. Drag a clip to move it, drag its right edge
 * to trim it; Split cuts at the playhead. Every edit runs on the backend
 * (`hyperframes timeline … --json`), and the file on disk is what is drawn.
 */
export function Timeline({ tl, problem, length, time, sceneSrc, selected, busy, onSeek, onSelect, onEdit, onUndo }: {
  tl: TL | null
  /** Why the tracks could not be read (no engine yet), if they could not. */
  problem: string
  length: number
  time: number
  sceneSrc?: string
  selected: string
  busy: boolean
  onSeek: (t: number) => void
  onSelect: (row: TlRow) => void
  onEdit: (e: Edit) => void
  onUndo: () => void
}) {
  const L = (tl?.duration ?? 0) || length || 1
  const pct = (s: number) => `${((s / L) * 100).toFixed(3)}%`
  const lanes = useMemo(() => laneList(tl, sceneSrc), [tl, sceneSrc])
  const rows = lanes.flatMap((l) => l.rows)
  const row = rows.find((r) => r.ref === selected) ?? null
  const [drag, setDrag] = useState<{ ref: string; mode: 'move' | 'trim'; dx: number } | null>(null)
  const [zoom, setZoom] = useState(1)
  const ticks = useMemo(() => {
    const span = L / zoom
    const step = span <= 4 ? 0.5 : span <= 10 ? 1 : span <= 20 ? 2 : span <= 60 ? 5 : span <= 180 ? 15 : 30
    return Array.from({ length: Math.floor(L / step) + 1 }, (_, i) => i * step)
  }, [L, zoom])

  // Zoom: 1 fits the film; more widens the lanes, which then scroll sideways and follow the playhead.
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = scroller.current
    if (!el || zoom === 1) return
    const names = (el.querySelector('.tl-names') as HTMLElement | null)?.offsetWidth ?? 104
    const x = names + (Math.min(time, L) / L) * (el.scrollWidth - names)
    if (x < el.scrollLeft + names + 20 || x > el.scrollLeft + el.clientWidth - 20) el.scrollLeft = Math.max(0, x - names - el.clientWidth / 3)
  }, [time, zoom, L])

  /** Press on the ruler or an empty lane and drag: the playhead follows. */
  const seek = (e: RPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('.clip') || e.button !== 0) return
    const box = e.currentTarget.getBoundingClientRect()
    const to = (x: number) => onSeek(Math.max(0, Math.min(L, ((x - box.left) / box.width) * L)))
    to(e.clientX)
    const mv = (ev: PointerEvent) => to(ev.clientX)
    const stop = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', stop) }
    addEventListener('pointermove', mv)
    addEventListener('pointerup', stop)
  }

  /** Drag a clip (move) or its edge (trim); one edit on release. */
  const grab = (e: RPointerEvent<HTMLElement>, r: TlRow, mode: 'move' | 'trim') => {
    if (busy || e.button !== 0) return
    e.stopPropagation()
    onSelect(r)
    const lane = (e.currentTarget.closest('.tl-lanes') as HTMLElement).getBoundingClientRect()
    const x0 = e.clientX
    let dx = 0
    const mv = (ev: PointerEvent) => {
      dx = ((ev.clientX - x0) / lane.width) * L
      if (mode === 'move') dx = moveDelta(r, dx)
      else dx = Math.max(0.1 - r.duration, dx)
      setDrag({ ref: r.ref, mode, dx })
    }
    const up = () => {
      removeEventListener('pointermove', mv)
      removeEventListener('pointerup', up)
      setDrag(null)
      if (Math.abs(dx) < 0.05) return
      if (mode === 'move') onEdit({ op: 'move', ref: r.ref, time: localTime(r, r.absStart + dx) })
      else onEdit({ op: 'trim', ref: r.ref, duration: round(r.duration + dx) })
    }
    addEventListener('pointermove', mv)
    addEventListener('pointerup', up)
  }

  const inside = row && time > row.absStart + 0.05 && time < row.absEnd - 0.05
  return (
    <Panel as="section" className="tl" aria-label="Timeline">
      <div className="tl-head">
        <span className="label">Timeline</span>
        {row
          ? <span className="faint micro mono">{row.ref} · {row.absStart.toFixed(2)}–{row.absEnd.toFixed(2)} s</span>
          : <span className="faint micro hide-n">Drag a clip to move it, its right edge to trim · S splits · ⌫ deletes · ⌘Z undoes</span>}
        <span className="grow" />
        <div className="tl-zoom" aria-label="Zoom">
          <Button kind="quiet" icon="minus" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => setZoom((z) => Math.max(1, z / 1.5))} />
          <input type="range" className="slider" aria-label="Zoom" min={1} max={12} step={0.1} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
          <Button kind="quiet" icon="plus" aria-label="Zoom in" disabled={zoom >= 12} onClick={() => setZoom((z) => Math.min(12, z * 1.5))} />
        </div>
        <Button kind="quiet" icon="cut" disabled={!inside || busy} onClick={() => row && onEdit({ op: 'split', ref: row.ref, time: localTime(row, time) })}
          title={row && !inside ? 'Put the playhead inside the clip' : undefined}>Split</Button>
        <Button kind="quiet" icon="x" disabled={!row || busy} onClick={() => row && onEdit({ op: 'delete', ref: row.ref })}>Delete</Button>
        <Button kind="quiet" icon="back" disabled={!tl?.undo || busy} onClick={onUndo}
          aria-label={tl?.undo ? `Undo ${tl.undo.what}` : 'Undo'}>{tl?.undo ? `Undo ${tl.undo.what}` : 'Undo'}</Button>
      </div>
      {problem && !tl ? <p className="status-line" data-tone="problem">{problem}</p> : (
        <div className="tl-scroll" ref={scroller}>
        <div className="tl-body" style={{ width: zoom === 1 ? undefined : `calc(var(--tl-names, 104px) + (100% - var(--tl-names, 104px)) * ${zoom.toFixed(2)})` }}>
          <div className="tl-names">
            <div className="rul" />
            {lanes.map((l) => <div key={l.key} className={l.inner ? 'inner' : ''} title={l.inner ? `${l.rows[0].ref} in ${l.rows[0].file}` : l.name}>{l.name}</div>)}
            {tl?.waveform && <div>Voice</div>}
          </div>
          <div className="tl-lanes" onPointerDown={seek}>
            <div className="ruler" aria-hidden="true">
              {ticks.map((t) => <span key={t} style={{ left: pct(t) }}>{`${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}${t % 1 ? '.5' : ''}`}</span>)}
            </div>
            {lanes.map((l, li) => (
              <div key={l.key} className={`lane${l.inner ? ' inner' : ''}`} role="group" aria-label={l.name}>
                {li === 0 && tl?.beats && (
                  <div className="beats" aria-hidden="true">{tl.beats.map((b) => <i key={b} style={{ left: pct(b) }} />)}</div>
                )}
                {l.rows.map((r, i) => {
                  const d = drag?.ref === r.ref ? drag : null
                  const start = r.absStart + (d?.mode === 'move' ? d.dx : 0)
                  const dur = r.absEnd - r.absStart + (d?.mode === 'trim' ? d.dx : 0)
                  const tone = l.inner ? 'n' : TONES[i % TONES.length]
                  return (
                    <button key={r.ref} type="button"
                      className={`clip c-${tone}${r.ref === selected ? ' sel' : ''}${d ? ' dragging' : ''}`}
                      style={{ left: pct(start), width: `calc(${pct(dur)} - 3px)` }}
                      aria-pressed={r.ref === selected}
                      aria-label={`${r.label || r.id}, ${r.absStart.toFixed(1)} to ${r.absEnd.toFixed(1)} seconds`}
                      onClick={() => { onSelect(r); if (time < r.absStart || time >= r.absEnd) onSeek(r.absStart + 0.01) }}
                      onKeyDown={(e) => { if ((e.key === 'Delete' || e.key === 'Backspace') && !busy) onEdit({ op: 'delete', ref: r.ref }) }}
                      onPointerDown={(e) => grab(e, r, 'move')}>
                      <span className="trunc">{r.label || r.id}</span>
                      <i className="edge" aria-hidden="true" onPointerDown={(e) => grab(e, r, 'trim')} />
                    </button>
                  )
                })}
              </div>
            ))}
            {tl?.waveform && (
              <div className="lane" aria-label="Voice">
                <div className="wave">{tl.waveform.map((v, i) => <i key={i} style={{ height: `${Math.round(v * 100)}%` }} />)}</div>
              </div>
            )}
            {(tl?.cuts ?? []).map((c) => <div key={c} className="cut" style={{ left: pct(c) }} />)}
            <div className="playhead" style={{ left: pct(Math.min(time, L)) }} />
          </div>
        </div>
        </div>
      )}
    </Panel>
  )
}
