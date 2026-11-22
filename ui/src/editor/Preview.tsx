import { createElement, useRef, useState, type MouseEvent } from 'react'
import { SampleComposition } from '../art/Art'
import type { Note, Ratio } from '../model/types'
import { Button, Panel } from '../parts'
import { timecode } from '../pages/format'

export type Tool = 'none' | 'comment' | 'draw'

const RATIO: Record<Ratio, string> = { '16:9': '16/9', '9:16': '9/16', '1:1': '1/1', '4:5': '4/5' }

/**
 * The preview slot. With a `previewUrl` it mounts `<hyperframes-player>` (spec 03
 * serves the files and loads the player); without one it shows the stand-in
 * still. Comment pins a note where you click; Draw circles an area by dragging.
 */
export function Preview({ ratio, previewUrl, time, length, playing, notes, noteScene, tool, onTool, onPlay, onStep, onSeek, onPin }: {
  ratio: Ratio
  previewUrl?: string
  time: number
  length: number
  playing: boolean
  notes: Note[]
  /** Pins show for notes on the scene under the playhead. */
  noteScene: string
  tool: Tool
  onTool: (t: Tool) => void
  onPlay: () => void
  onStep: (dir: -1 | 1) => void
  onSeek: (t: number) => void
  onPin: (spot: { x: number; y: number; drawing?: Note['drawing'] }) => void
}) {
  const frame = useRef<HTMLDivElement>(null)
  const [start, setStart] = useState<{ x: number; y: number } | null>(null)
  const [box, setBox] = useState<Note['drawing'] | null>(null)

  const at = (e: MouseEvent) => {
    const r = frame.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }
  }
  const down = (e: MouseEvent) => {
    if (tool === 'comment') onPin(at(e))
    if (tool === 'draw') setStart(at(e))
  }
  const move = (e: MouseEvent) => {
    if (tool !== 'draw' || !start) return
    const p = at(e)
    setBox({ x: Math.min(start.x, p.x), y: Math.min(start.y, p.y), w: Math.abs(p.x - start.x), h: Math.abs(p.y - start.y) })
  }
  const up = () => {
    if (tool === 'draw' && start && box && box.w > 2 && box.h > 2) onPin({ x: box.x + box.w, y: box.y, drawing: box })
    setStart(null)
    setBox(null)
  }

  const p = length ? (time / length) * 100 : 0
  return (
    <Panel as="section" className="preview" aria-label="Preview">
      <div className="stage">
        <div ref={frame} className={`frame${tool !== 'none' ? ' commenting' : ''}`}
          style={{ aspectRatio: RATIO[ratio], maxWidth: ratio === '16:9' ? 720 : ratio === '4:5' || ratio === '1:1' ? 380 : 260 }}
          onMouseDown={down} onMouseMove={move} onMouseUp={up} onMouseLeave={up}>
          {previewUrl
            ? createElement('hyperframes-player', { src: previewUrl, controls: undefined })
            : <SampleComposition />}
          <div className="safe" aria-hidden="true" />
          {notes.map((n, i) => n.scene !== noteScene ? null : (
            <span key={n.id} style={{ display: 'contents' }}>
              {n.drawing && <div className="ring" style={{ left: `${n.drawing.x}%`, top: `${n.drawing.y}%`, width: `${n.drawing.w}%`, height: `${n.drawing.h}%` }} />}
              <div className="pin" style={{ left: `${n.x}%`, top: `${n.y}%` }} aria-hidden="true">{i + 1}</div>
            </span>
          ))}
          {box && <div className="ring" style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%` }} />}
        </div>
      </div>
      <div className="transport">
        <Button kind="quiet" icon="back" aria-label="Previous frame" onClick={() => onStep(-1)} />
        <Button kind="primary" icon={playing ? 'pause' : 'play'} aria-label={playing ? 'Pause' : 'Play'} onClick={onPlay} />
        <Button kind="quiet" icon="fwd" aria-label="Next frame" onClick={() => onStep(1)} />
        <span className="tc">{timecode(time)}</span><span className="tc faint">/ {timecode(length)}</span>
        <div className="scrub" role="slider" tabIndex={0} aria-label="Seek" aria-valuemin={0} aria-valuemax={Math.round(length)}
          aria-valuenow={Math.round(time)} aria-valuetext={timecode(time)}
          onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); onSeek(((e.clientX - r.left) / r.width) * length) }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') onSeek(Math.min(length, time + 1))
            if (e.key === 'ArrowLeft') onSeek(Math.max(0, time - 1))
          }}>
          <i style={{ width: `${p}%` }} />
        </div>
        <div className="tools">
          <Button kind="quiet" icon="pin" aria-pressed={tool === 'comment'} onClick={() => onTool(tool === 'comment' ? 'none' : 'comment')}><span>Comment</span></Button>
          <Button kind="quiet" icon="pen" aria-pressed={tool === 'draw'} onClick={() => onTool(tool === 'draw' ? 'none' : 'draw')}><span>Draw</span></Button>
        </div>
      </div>
    </Panel>
  )
}
