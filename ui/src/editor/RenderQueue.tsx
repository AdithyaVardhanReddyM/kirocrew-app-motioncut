import { useState } from 'react'
import type { Job, RenderFormat, RenderQuality, RenderReport } from '../model/types'
import { Button, Panel, Progress, Segmented } from '../parts'
import { clock } from '../pages/format'
import { bytes } from './layout'

export interface RenderOptions {
  format: RenderFormat
  quality: RenderQuality
  fps: '30' | '60'
}

const FMT: Record<RenderFormat, string> = { mp4: 'MP4', webm: 'WebM', gif: 'GIF', png: 'PNG stills' }

const QUALITY: Record<RenderQuality, string> = { draft: 'draft', standard: 'standard', high: 'high' }

/** "MP4 · high · 30 fps". Args may come from an agent's request file, so only known values show. */
const title = (a: { format?: RenderFormat; quality?: RenderQuality; fps?: number }) =>
  [FMT[a.format as RenderFormat] ?? 'Render', QUALITY[a.quality as RenderQuality], typeof a.fps === 'number' ? `${a.fps} fps` : '']
    .filter(Boolean).join(' · ')

const when = (iso?: string) => { const t = Date.parse(iso ?? ''); return Number.isFinite(t) ? t : 0 }

/**
 * The failed render worth showing: the newest one, only if no render has finished
 * since it (an old failure does not stay on top of newer reports).
 */
export function latestFailure(jobs: Job[], reports: RenderReport[], dismissed: ReadonlySet<string> = new Set()): Job | null {
  const newest = Math.max(0, ...reports.map((r) => when(r.endedAt)))
  const failed = jobs.filter((j) => j.state === 'failed' && !dismissed.has(j.id))
    .map((j) => ({ j, at: when((j as Job & { endedAt?: string }).endedAt) || when(j.createdAt) }))
    .sort((a, b) => b.at - a.at)[0]
  return failed && failed.at > newest ? failed.j : null
}

/** What the report's checks found, in a few words. */
export function checkLine(r: RenderReport): { checks: string; frozen: string; problem: boolean; stuck: boolean } {
  const c = r.checks
  if (!c) return { checks: r.format === 'png' || r.format === 'gif' ? 'None for this format' : 'Not checked', frozen: '–', problem: false, stuck: false }
  if (c.error) return { checks: 'Could not check', frozen: '–', problem: true, stuck: false }
  const found: string[] = []
  if (c.hasAudio === false) found.push('no sound')
  if (c.silent?.length) found.push(`${c.silent.length} silent`)
  if (c.clipped) found.push('loud peaks')
  const frozen = c.frozen ?? []
  const still = frozen.reduce((s, f) => s + (f.duration || 0), 0)
  return {
    checks: found.length ? found.join(', ') : 'All clear',
    frozen: frozen.length ? `${frozen.length} · ${still.toFixed(1)} s` : 'None',
    problem: found.length > 0,
    stuck: frozen.length > 0,
  }
}

const ago = (iso?: string) => {
  if (!iso) return ''
  const s = (Date.now() - Date.parse(iso)) / 1000
  if (!Number.isFinite(s)) return ''
  if (s < 60) return 'Just now'
  if (s < 3600) return `${Math.round(s / 60)} min ago`
  if (s < 86400) return `${Math.round(s / 3600)} h ago`
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

/**
 * The render queue: the job running now (pixel progress, Cancel), then each
 * finished render's report with Show in folder, then the next render's options.
 * One render runs at a time (spec 03), so Render waits while one is going.
 */
export function RenderQueue({ jobs, reports, options, onOptions, onRender, onCancel, onReveal }: {
  jobs: Job[]
  reports: RenderReport[]
  options: RenderOptions
  onOptions: (o: RenderOptions) => void
  onRender: () => void
  onCancel: (job: string) => void
  onReveal: (n: number) => void
}) {
  const live = jobs.filter((j) => j.state === 'running' || j.state === 'queued')
  const [dismissed, setDismissed] = useState<ReadonlySet<string>>(new Set())
  const failure = latestFailure(jobs, reports, dismissed)
  const failed = failure ? [failure] : []
  return (
    <Panel as="section" className="queue" aria-label="Render queue">
      <div className="row" style={{ marginBottom: 6 }}>
        <h2 className="h2">Render</h2><span className="grow" />
        <Button kind="primary" disabled={live.length > 0} onClick={onRender}>{live.length ? 'Rendering' : 'Render'}</Button>
      </div>
      <div className="job">
        <div className="opts">
          <Segmented label="Format" value={options.format} onChange={(format) => onOptions({ ...options, format })}
            options={[{ value: 'mp4', label: 'MP4' }, { value: 'webm', label: 'WebM' }, { value: 'gif', label: 'GIF' }, { value: 'png', label: 'PNG' }]} />
          <Segmented label="Quality" value={options.quality} onChange={(quality) => onOptions({ ...options, quality })}
            options={[{ value: 'draft', label: 'Draft' }, { value: 'standard', label: 'Standard' }, { value: 'high', label: 'High' }]} />
          <Segmented label="Frame rate" value={options.fps} onChange={(fps) => onOptions({ ...options, fps })}
            options={[{ value: '30', label: '30' }, { value: '60', label: '60' }]} />
        </div>
      </div>
      {live.map((j) => (
        <div key={j.id} className="job">
          <div className="top">
            <b>{title(j.args ?? {})}</b><span className="grow" />
            <span className="mono muted" style={{ fontSize: 12 }}>{j.state === 'queued' ? 'Queued' : `${Math.round((j.progress ?? 0) * 100)}%`}</span>
            <Button kind="quiet" aria-label={`Cancel ${title(j.args ?? {})}`} onClick={() => onCancel(j.id)}>Cancel</Button>
          </div>
          <Progress value={j.progress ?? 0} label={`${title(j.args ?? {})} progress`} style={{ marginTop: 12 }} />
          {j.message && <div className="muted" style={{ fontSize: 'var(--t-micro)', marginTop: 6 }}>{j.message}</div>}
        </div>
      ))}
      {failed.map((j) => (
        <div key={j.id} className="job">
          <div className="top">
            <b>{title(j.args ?? {})}</b><span className="grow" /><span className="faint" style={{ fontSize: 12 }}>Failed</span>
            <Button kind="quiet" icon="x" aria-label="Dismiss the failed render" onClick={() => setDismissed((d) => new Set(d).add(j.id))} />
          </div>
          {j.message && <p className="status-line" data-tone="problem">{j.message}</p>}
        </div>
      ))}
      {reports.map((r) => {
        const c = checkLine(r)
        return (
          <div key={r.n} className="job">
            <div className="top">
              <b>{title(r)}</b><span className="faint mono micro">#{r.n}</span><span className="grow" />
              <span className="faint" style={{ fontSize: 12 }}>{ago(r.endedAt)}</span>
              <Button kind="quiet" onClick={() => onReveal(r.n)} aria-label={`Show render ${r.n} in folder`}>Show in folder</Button>
            </div>
            <div className="rep">
              <div><span>Length</span><b className="mono">{clock(r.duration || r.checks?.duration || 0)}</b></div>
              <div><span>Size</span><b className="mono">{bytes(r.sizeBytes || r.checks?.sizeBytes || 0)}</b></div>
              <div><span>Checks</span><b data-tone={c.problem ? 'problem' : undefined}>{c.checks}</b></div>
              <div><span>Frozen</span><b data-tone={c.stuck ? 'problem' : undefined}>{c.frozen}</b></div>
            </div>
          </div>
        )
      })}
      {!reports.length && !live.length && <p className="status-line">No renders yet. Pick a format and press Render.</p>}
    </Panel>
  )
}
