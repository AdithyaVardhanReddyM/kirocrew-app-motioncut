import type { RenderFormat, RenderJob, RenderQuality } from '../model/types'
import { Button, Panel, Progress, Segmented } from '../parts'

export interface RenderOptions {
  format: RenderFormat
  quality: RenderQuality
  fps: '30' | '60'
}

const FMT: Record<RenderFormat, string> = { mp4: 'MP4', webm: 'WebM', gif: 'GIF', png: 'PNG stills' }
const Q: Record<RenderQuality, string> = { draft: 'draft', standard: 'standard', high: 'high' }

const jobTitle = (j: RenderJob) => `${FMT[j.format]} · ${Q[j.quality]} · ${j.fps} fps`

/** The render queue: the running job, finished reports, and the next render's options. */
export function RenderQueue({ jobs, options, onOptions, onCancel, onShowFolder }: {
  jobs: RenderJob[]
  options: RenderOptions
  onOptions: (o: RenderOptions) => void
  onCancel: (id: string) => void
  onShowFolder?: () => void
}) {
  return (
    <Panel as="section" className="queue" aria-label="Render queue">
      <div className="row" style={{ marginBottom: 6 }}>
        <h2 className="h2">Render</h2><span className="grow" />
        {onShowFolder && <Button kind="quiet" onClick={onShowFolder}>Show in folder</Button>}
      </div>
      {jobs.map((j) => (
        <div key={j.id} className="job">
          <div className="top">
            <b>{jobTitle(j)}</b><span className="grow" />
            {(j.state === 'running' || j.state === 'queued') ? (
              <>
                {j.frames ? <span className="mono muted" style={{ fontSize: 12 }}>frame {j.frame ?? 0} of {j.frames}</span> : <span className="muted small">Queued</span>}
                <Button kind="quiet" aria-label={`Cancel ${jobTitle(j)}`} onClick={() => onCancel(j.id)}>Cancel</Button>
              </>
            ) : (
              <span className="faint" style={{ fontSize: 12 }}>{j.state === 'done' ? j.when : j.state === 'failed' ? 'Failed' : 'Cancelled'}</span>
            )}
          </div>
          {j.state === 'running' && (
            <>
              <Progress value={j.progress} label={`${jobTitle(j)} progress`} style={{ marginTop: 12 }} />
              {j.message && <div className="muted" style={{ fontSize: 'var(--t-micro)', marginTop: 6 }}>{j.message}</div>}
            </>
          )}
          {j.state === 'failed' && j.message && <p className="status-line" data-tone="problem">{j.message}</p>}
          {j.report && (
            <div className="rep">
              <div><span>Length</span><b className="mono">{j.report.length}</b></div>
              <div><span>Size</span><b className="mono">{j.report.size}</b></div>
              <div><span>Checks</span><b>{j.report.checks}</b></div>
              <div><span>Frozen</span><b>{j.report.frozen}</b></div>
            </div>
          )}
        </div>
      ))}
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
    </Panel>
  )
}
