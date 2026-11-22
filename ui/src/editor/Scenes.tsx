import { useState } from 'react'
import { SceneArt } from '../art/Art'
import type { Scene } from '../model/types'
import { Panel, Px } from '../parts'
import { clock } from '../pages/format'

/**
 * The storyboard rail. Cards drag to reorder (Alt + arrow keys do the same).
 * A card the agent is still building shows its step and the pixel build fill,
 * which is the editor's one moving pattern.
 */
export function Scenes({ scenes, total, selected, onSelect, onMove }: {
  scenes: Scene[]
  total: number
  selected: string
  onSelect: (id: string) => void
  onMove: (from: number, to: number) => void
}) {
  const [drag, setDrag] = useState<number | null>(null)
  const [over, setOver] = useState<number | null>(null)
  return (
    <Panel as="aside" className="scenes" aria-label="Scenes">
      <div className="row" style={{ padding: '2px 4px 4px' }}>
        <span className="label">Scenes</span><span className="grow" /><span className="faint mono" style={{ fontSize: 11 }}>{clock(total)}</span>
      </div>
      <ol>
        {scenes.map((s, i) => {
          const cls = ['scene', s.id === selected ? 'sel' : '', s.state === 'building' ? 'building' : '', over === i && drag !== i ? 'drag-over' : '']
            .filter(Boolean).join(' ')
          return (
            <li key={s.id}>
              <button type="button" className={cls} draggable aria-pressed={s.id === selected}
                aria-label={`Scene ${i + 1}: ${s.text}`}
                onClick={() => onSelect(s.id)}
                onKeyDown={(e) => {
                  if (!e.altKey) return
                  if (e.key === 'ArrowUp' && i > 0) { e.preventDefault(); onMove(i, i - 1) }
                  if (e.key === 'ArrowDown' && i < scenes.length - 1) { e.preventDefault(); onMove(i, i + 1) }
                }}
                onDragStart={(e) => { setDrag(i); e.dataTransfer.effectAllowed = 'move' }}
                onDragOver={(e) => { e.preventDefault(); setOver(i) }}
                onDragLeave={() => setOver((o) => (o === i ? null : o))}
                onDrop={(e) => { e.preventDefault(); if (drag !== null && drag !== i) onMove(drag, i); setDrag(null); setOver(null) }}
                onDragEnd={() => { setDrag(null); setOver(null) }}>
                {s.state === 'waiting' ? (
                  <div className="still wait" />
                ) : (
                  <div className="still">
                    <SceneArt scene={s} />
                    {s.state === 'building' && <Px mode="build" anim />}
                  </div>
                )}
                <div>
                  <div className="s-t">{i + 1}. {s.text}</div>
                  <div className="s-m">
                    {s.state === 'building' ? s.step ?? 'Building' : s.state === 'waiting' ? <span className="faint">{clock(s.length)} · Waiting</span> : clock(s.length)}
                  </div>
                </div>
              </button>
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}
