import { useCallback, useEffect, useRef, useState } from 'react'
import { isHarness, setup, type Answer } from '../model/api'
import type { SetupRow, SetupStatus } from '../model/types'
import { Button, Panel, Progress, Px, StatusLine } from '../parts'

/** What each row is for, when the backend's message has nothing better to say. */
const ABOUT: Record<string, string> = {
  engine: "HyperFrames, kept in the app's own folder.",
  ffmpeg: 'Static FFmpeg and ffprobe for this computer. Checked by SHA-256 before use.',
  browser: 'Chrome or Chromium for rendering. Installs a headless shell if none is found.',
  node: 'Node 22 or newer, which runs the video engine.',
  voice: 'Narration, music and sound effects. Add your ElevenLabs key in Settings.',
  'local-voices': 'Kokoro voice model, for narration without ElevenLabs.',
  captions: 'Whisper model for word timings on your own audio.',
}

const ACTION_LABEL: Record<string, string> = {
  install: 'Install',
  retry: 'Retry',
  cancel: 'Cancel',
  'use-system': 'Use system FFmpeg',
}

function Row({ row, busy, onAction, onSettings }: {
  row: SetupRow
  busy: boolean
  onAction: (row: SetupRow, action: string) => void
  onSettings: () => void
}) {
  const installing = row.state === 'installing'
  const desc = !installing && row.message ? row.message : ABOUT[row.id] ?? ''
  const isDone = row.state === 'ready'
  const doneText = row.id === 'engine' || row.id === 'ffmpeg' ? `Installed · ${row.version}` : 'Ready'
  const failed = row.state === 'failed' || row.state === 'cancelled'
  return (
    <div className={`setup-row${row.optional ? ' opt' : ''}`}>
      <div className="name">{row.label}</div>
      <div className="desc">{failed && row.message ? row.message : desc}</div>
      <div className="act">
        {isDone ? (
          <span className="done">{doneText}</span>
        ) : (
          <>
            {row.size_mb > 0 && <span className="size">{row.size_mb} MB</span>}
            {row.id === 'voice' && <Button iconEnd="fwd" onClick={onSettings}>Open Settings</Button>}
            {row.actions.map((a) => (
              <Button key={a} disabled={busy}
                kind={a === 'cancel' ? 'quiet' : !row.optional && (a === 'install' || a === 'retry') ? 'primary' : 'secondary'}
                icon={!row.optional && a === 'install' ? 'down' : undefined}
                aria-label={`${ACTION_LABEL[a] ?? a} ${row.label}`}
                onClick={() => onAction(row, a)}>
                {a === 'install' && !row.optional && row.id === 'browser' ? 'Install browser' : ACTION_LABEL[a] ?? a}
              </Button>
            ))}
          </>
        )}
      </div>
      {installing && (
        <div className="prog">
          <span>{row.message || 'Installing'}</span>
          <span className="mono">{Math.round(row.progress * 100)}%</span>
          <Progress value={row.progress} label={`${row.label} progress`} anim />
        </div>
      )}
    </div>
  )
}

/** The collapsed card: "Ready · HyperFrames 0.9.81 · FFmpeg 9.1". */
export function ReadyLine({ text, onDetails }: { text: string; onDetails: () => void }) {
  const parts = text.split(' · ')
  return (
    <Panel className="ready" role="status">
      <Px mode="ready" />
      <span className="t">{parts[0]}</span>
      {parts.slice(1).map((p) => (
        <span key={p} style={{ display: 'contents' }}><span className="sep" aria-hidden="true">·</span><span>{p}</span></span>
      ))}
      <span className="grow" />
      <Button kind="quiet" iconEnd="chev" onClick={onDetails}>Details</Button>
    </Panel>
  )
}

/** The setup card (spec 01). Nothing installs until the user clicks. */
export function SetupCard({ onSettings }: { onSettings: () => void }) {
  const [answer, setAnswer] = useState<Answer<SetupStatus> | null>(null)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const alive = useRef(true)

  const load = useCallback(async () => {
    try {
      const a = await setup.status()
      if (alive.current) { setAnswer(a); setError('') }
    } catch (e) {
      if (alive.current) setError((e as Error).message)
    }
  }, [])

  useEffect(() => {
    alive.current = true
    void load()
    return () => { alive.current = false }
  }, [load])

  // Poll only while a row is installing and the page is visible.
  const installing = !!answer?.data.rows.some((r) => r.state === 'installing')
  useEffect(() => {
    if (!installing || answer?.demo) return
    const id = setInterval(() => { if (!document.hidden) void load() }, 1000)
    return () => clearInterval(id)
  }, [installing, answer?.demo, load])

  const onAction = async (row: SetupRow, action: string) => {
    if (!answer) return
    setBusy(true)
    try {
      if (action === 'cancel') await setup.cancel(answer.demo, row.id)
      else if (action === 'use-system') await setup.useSystemFfmpeg(answer.demo)
      else await setup.install(answer.demo, row.id)
      await load()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (!answer) return error ? <StatusLine text={`Setup status could not be read. ${error}`} problem /> : null
  const s = answer.data
  if (s.ready && !open) return <ReadyLine text={s.readyLine} onDetails={() => setOpen(true)} />

  // Optional rows with nothing to do yet (the backend's "Coming soon") stay hidden
  // until they gain an action; Voice and music always shows, it links to Settings.
  const shown = s.rows.filter((r) => !(r.optional && r.id !== 'voice' && r.state !== 'ready' && r.actions.length === 0))
  const main = shown.filter((r) => !r.optional)
  const extra = shown.filter((r) => r.optional)
  const done = main.filter((r) => r.state === 'ready').length
  return (
    <Panel as="section" className="setup" aria-labelledby="mc-setup-title">
      <div className="setup-head">
        <div className="grow">
          <h2 className="h1" id="mc-setup-title">Set up Motioncut</h2>
          <p className="muted small">
            {s.ready ? 'Everything is ready.' : `${done} of ${main.length} ready. Nothing installs until you click.`}
          </p>
        </div>
        <span className="setup-steps" aria-hidden="true">
          {main.map((r) => <i key={r.id} className={r.state === 'ready' ? 'on' : r.state === 'installing' ? 'run' : ''} />)}
        </span>
        {s.ready && <Button kind="quiet" onClick={() => setOpen(false)}>Hide</Button>}
      </div>
      {(error || (answer.demo && !isHarness())) && (
        <div className="setup-note">
          <StatusLine problem={!!error} text={error || 'Sample rows. Setup controls arrive with the engine update.'} />
        </div>
      )}
      <div className="setup-grid">
        {main.map((r) => <Row key={r.id} row={r} busy={busy} onAction={onAction} onSettings={onSettings} />)}
      </div>
      {extra.length > 0 && (
        <div className="setup-foot">
          <span className="label">Optional</span>
          {extra.map((r) => <Row key={r.id} row={r} busy={busy} onAction={onAction} onSettings={onSettings} />)}
        </div>
      )}
    </Panel>
  )
}
