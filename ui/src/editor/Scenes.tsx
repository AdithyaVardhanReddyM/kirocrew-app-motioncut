import { useState, type ReactNode } from 'react'
import type { Host, Ratio } from '../model/types'
import { Panel, Px } from '../parts'
import { clock } from '../pages/format'
import { thumbBox, type SceneInfo } from './layout'

/** The video's own colours, so a card's still reads like its scene. */
export interface Palette {
  bg: string
  text: string
  accent: string
  font: string
}

/**
 * The storyboard rail: one card per mounted scene, in film order. Cards drag to
 * reorder (Alt + arrow keys do the same); the new order is written to disk.
 * While the agent works, the rail shows the step it is on over the pixel build
 * fill, which is the editor's one moving pattern.
 */
export function Scenes({ scenes, info, total, selected, palette, ratio, busy, head, onSelect, onOrder }: {
  scenes: Host[]
  /** The video's ratio: each still is drawn in it, so a 9:16 card is not cut to a band. */
  ratio: Ratio
  info: Record<string, SceneInfo>
  total: number
  selected: string
  palette: Palette
  /** The agent's current step ("Checking the video"), from a running job. */
  busy: string
  /** Replaces the "Scenes" label (the editor's Scenes / Files switch). */
  head?: ReactNode
  onSelect: (h: Host) => void
  onOrder: (ids: string[]) => void
}) {
  const [drag, setDrag] = useState<number | null>(null)
  const box = thumbBox(ratio, 62)
  const [over, setOver] = useState<number | null>(null)
  const move = (from: number, to: number) => {
    const ids = scenes.map((s) => s.id)
    const [s] = ids.splice(from, 1)
    ids.splice(to, 0, s)
    onOrder(ids)
  }
  return (
    <Panel as="aside" className="scenes" aria-label="Scenes">
      <div className="row" style={{ padding: '2px 4px 4px' }}>
        {head ?? <span className="label">Scenes</span>}<span className="grow" /><span className="faint mono" style={{ fontSize: 11 }}>{clock(total)}</span>
      </div>
      {busy && (
        <div className="busy" role="status">
          <Px mode="build" anim />
          <span>{busy}</span>
        </div>
      )}
      {!scenes.length && <p className="status-line">No scenes yet. The agent adds them as it builds.</p>}
      <ol>
        {scenes.map((s, i) => {
          const line = info[s.id]?.line || s.id
          const cls = ['scene', s.id === selected ? 'sel' : '', over === i && drag !== i ? 'drag-over' : ''].filter(Boolean).join(' ')
          return (
            <li key={s.id}>
              <button type="button" className={cls} draggable aria-pressed={s.id === selected}
                aria-label={`Scene ${i + 1}: ${line}. Alt and arrow keys move it.`}
                onClick={() => onSelect(s)}
                onKeyDown={(e) => {
                  if (!e.altKey) return
                  if (e.key === 'ArrowUp' && i > 0) { e.preventDefault(); move(i, i - 1) }
                  if (e.key === 'ArrowDown' && i < scenes.length - 1) { e.preventDefault(); move(i, i + 1) }
                }}
                onDragStart={(e) => { setDrag(i); e.dataTransfer.effectAllowed = 'move' }}
                onDragOver={(e) => { e.preventDefault(); setOver(i) }}
                onDragLeave={() => setOver((o) => (o === i ? null : o))}
                onDrop={(e) => { e.preventDefault(); if (drag !== null && drag !== i) move(drag, i); setDrag(null); setOver(null) }}
                onDragEnd={() => { setDrag(null); setOver(null) }}>
                <div className="still" style={{ ...box, aspectRatio: 'auto', justifySelf: 'center', background: palette.bg, color: palette.text, fontFamily: palette.font }}>
                  <i className="rule" style={{ background: palette.accent }} />
                  <b>{line}</b>
                </div>
                <div>
                  <div className="s-t">{i + 1}. {line}</div>
                  <div className="s-m">{clock(s.start)} · {s.duration.toFixed(1)} s</div>
                </div>
              </button>
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}
