import { useMemo, type MouseEvent } from 'react'
import type { Project } from '../model/types'
import { Button, Panel } from '../parts'

/**
 * One lane per element, read from `data-start` / `data-duration` (spec 03).
 * Cut marks, a beat grid on the music lane, the narration waveform and the
 * playhead. Hand edits go to `POST projects/{id}/timeline`; Split is the one
 * wired here.
 */
export function Timeline({ project, time, selectedClip, onSeek, onSelectClip, onSplit }: {
  project: Project
  time: number
  selectedClip: string
  onSeek: (t: number) => void
  onSelectClip: (id: string, scene?: string) => void
  onSplit: () => void
}) {
  const L = project.length || 1
  const pct = (s: number) => `${((s / L) * 100).toFixed(3)}%`
  const ticks = useMemo(() => {
    const step = L <= 60 ? 6 : L <= 180 ? 15 : 30
    return Array.from({ length: Math.floor(L / step) + 1 }, (_, i) => i * step)
  }, [L])
  const wave = useMemo(() => Array.from({ length: 120 }, (_, i) => Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)) * 0.8 + 0.15), [])
  const seek = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('.clip')) return
    const r = e.currentTarget.getBoundingClientRect()
    onSeek(((e.clientX - r.left) / r.width) * L)
  }
  return (
    <Panel as="section" className="tl" aria-label="Timeline">
      <div className="tl-head">
        <span className="label">Timeline</span><span className="grow" />
        <Button kind="quiet" icon="cut" onClick={onSplit}>Split</Button>
        {project.bpm && <span className="faint micro">Music {project.bpm} BPM</span>}
      </div>
      <div className="tl-body">
        <div className="tl-names"><div className="rul" />{project.tracks.map((t) => <div key={t.name}>{t.name}</div>)}</div>
        <div className="tl-lanes" onClick={seek}>
          <div className="ruler" aria-hidden="true">
            {ticks.map((t) => <span key={t} style={{ left: pct(t) }}>{`${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`}</span>)}
          </div>
          {project.tracks.map((t) => (
            <div key={t.name} className="lane" role="group" aria-label={t.name}>
              {t.kind === 'music' && project.bpm && (
                <div className="beats" style={{ backgroundSize: `calc(100% / ${Math.max(1, Math.round((L * project.bpm) / 60 / 2))}) 100%` }} />
              )}
              {t.clips.map((c) =>
                t.kind === 'wave' ? (
                  <div key={c.id} className="clip c-b" style={{ left: pct(c.start), width: `calc(${pct(c.end - c.start)} - 3px)`, padding: 0 }} aria-label={c.label}>
                    <div className="wave">{wave.map((v, i) => <i key={i} style={{ height: `${(v * 100).toFixed(0)}%` }} />)}</div>
                  </div>
                ) : (
                  <button key={c.id} type="button" className={`clip c-${c.tone}${c.id === selectedClip ? ' sel' : ''}`}
                    style={{ left: pct(c.start), width: `calc(${pct(c.end - c.start)} - 3px)` }}
                    aria-pressed={c.id === selectedClip}
                    onClick={() => onSelectClip(c.id, c.scene)}>
                    {c.label}
                  </button>
                ),
              )}
            </div>
          ))}
          {project.cuts.map((c) => <div key={c} className="cut" style={{ left: pct(c) }} />)}
          <div className="playhead" style={{ left: pct(Math.min(time, L)) }} />
        </div>
      </div>
    </Panel>
  )
}
