import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent } from 'react'
import { editor, fileUrl, learn } from '../model/api'
import type { DraftView, StyleTokens, TokenPatch } from '../model/types'
import { useOpenDraftChat } from '../host'
import { SamplePlayer } from '../editor/SamplePlayer'
import { Button, Dialog, Field, Panel, Progress, Px, Select, Slider, StatusLine, Tabs } from '../parts'
import { clock } from '../pages/format'
import {
  COLOR_ROLES, SLIDERS, colorPatch, easePatch, fontPatch, merge, patchQueue, sliderPatch, swatches, type FontChoice, type Slider as SliderKey,
} from './tokens'

const POLL_MS = 1000
const msg = (e: unknown) => (e instanceof Error ? e.message : String(e))
const running = (j: DraftView['analyzeJob']) => !!j && (j.state === 'running' || j.state === 'queued')
const styleName = (id = '') => id.split(/[-_]/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')

/** Drop a video (or start blank). Calls `onDraft` with the new draft's id. */
export function LearnDrop({ onBack, onDraft }: { onBack: () => void; onDraft: (id: string) => void }) {
  const [over, setOver] = useState(false)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)

  const upload = async (file: File | undefined) => {
    if (!file) return
    if (!/^video\//.test(file.type) && !/\.(mp4|mov|webm|m4v|mkv)$/i.test(file.name)) {
      setError('That is not a video file. Use MP4, MOV or WebM.')
      return
    }
    setError('')
    setBusy(`Copying ${file.name}`)
    try {
      const v = await learn.drop(file)
      onDraft(v.draft.id)
    } catch (e) {
      setError(msg(e))
    } finally {
      setBusy('')
    }
  }
  const blank = async () => {
    setBusy('Making a blank style')
    try {
      onDraft((await learn.create()).draft.id)
    } catch (e) {
      setError(msg(e))
    } finally {
      setBusy('')
    }
  }
  const drop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    void upload(e.dataTransfer.files[0])
  }

  return (
    <div className="learn-drop">
      <div className="crumb-row">
        <Button kind="quiet" icon="back" onClick={onBack}>Home</Button>
      </div>
      <Panel as="section" className={`drop${over ? ' over' : ''}`} aria-label="Drop a video"
        onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={drop}>
        <Px mode="mark" />
        <h2 className="h1">Learn a style from a video</h2>
        <p>Drop a video you like. Motioncut measures its colours, type and pace, and builds a style you can tune.</p>
        <div className="row">
          <Button kind="primary" icon="down" disabled={!!busy} onClick={() => input.current?.click()}>Choose a video</Button>
          <Button disabled={!!busy} onClick={() => void blank()}>Start from a blank style</Button>
        </div>
        <p className="faint small">MP4, MOV or WebM, up to 2 GB. The first 2 minutes are measured. The file stays on this Mac.</p>
        <input ref={input} type="file" accept="video/*" className="sr" tabIndex={-1} aria-hidden="true"
          onChange={(e) => void upload(e.target.files?.[0])} />
        {busy && <p className="status-line" role="status">{busy}</p>}
        <StatusLine text={error} problem />
      </Panel>
    </div>
  )
}

/** One draft: the reference beside the live sample, the token editor, and Save. */
export function LearnDraft({ id, theme, onBack, onSaved }: {
  id: string
  theme: 'light' | 'dark'
  onBack: () => void
  onSaved: (name: string) => void
}) {
  const [view, setView] = useState<DraftView | null>(null)
  const [tokens, setTokens] = useState<StyleTokens>({})
  const [fonts, setFonts] = useState<FontChoice[]>([])
  const [eases, setEases] = useState<string[]>([])
  const [loadError, setLoadError] = useState('')
  const [status, setStatus] = useState<{ text: string; problem: boolean } | null>(null)
  const [version, setVersion] = useState(0)
  const [pick, setPick] = useState(0)
  const [side, setSide] = useState<'stills' | 'pairs'>('stills')
  const [saving, setSaving] = useState(false)
  const [name, setName] = useState('')
  const [keep, setKeep] = useState(false)
  const openChat = useOpenDraftChat(learn.setChat)
  const fail = (e: unknown) => setStatus({ text: msg(e), problem: true })

  const reload = useCallback(async () => {
    try {
      const v = await learn.read(id)
      setView(v)
      setTokens(v.tokens)
      setLoadError('')
    } catch (e) {
      setLoadError(msg(e))
    }
  }, [id])

  useEffect(() => { void reload() }, [reload])
  useEffect(() => {
    learn.fonts().then((f) => { setFonts(f.fonts); setEases(f.eases) }, () => undefined)
  }, [])

  // Poll while a job runs, and `changed` so the sample reloads after a chat edit.
  const viewRef = useRef(view)
  viewRef.current = view
  const lastChanged = useRef<number | null>(null)
  useEffect(() => {
    let alive = true
    const t = window.setInterval(async () => {
      if (document.visibilityState !== 'visible') return
      try {
        const v = viewRef.current
        if (v && (running(v.analyzeJob) || running(v.compareJob))) {
          const next = await learn.read(id)
          if (!alive) return
          setView(next)
          if (running(v.analyzeJob) && !running(next.analyzeJob)) setTokens(next.tokens)
          if (running(v.compareJob) && !running(next.compareJob) && next.compare.length) setSide('pairs')
        }
        const { changed } = await editor.changed(id)
        if (!alive) return
        if (lastChanged.current !== null && changed !== lastChanged.current) setVersion((x) => x + 1)
        lastChanged.current = changed
      } catch { /* the next tick tries again */ }
    }, POLL_MS)
    return () => { alive = false; clearInterval(t) }
  }, [id])

  // One PUT per pause in the editing, about 200 ms.
  const queue = useMemo(() => patchQueue((p) => {
    learn.tokens(id, p).then((a) => {
      setTokens(a.tokens)
      lastChanged.current = a.changed
      setVersion((x) => x + 1)
    }, (e) => { fail(e); void reload() })
  }), [id, reload])
  useEffect(() => () => queue.flush(), [queue])

  const change = (p: TokenPatch) => {
    setTokens((t) => merge(t, p))
    queue.push(p)
  }

  if (loadError && !view) {
    return (
      <div className="ed-missing">
        <StatusLine text={`This style draft could not be opened. ${loadError}`} problem />
        <Button icon="back" onClick={onBack}>Back to Home</Button>
      </div>
    )
  }
  if (!view) return null

  const d = view.draft
  const a = view.analysis
  const measuring = running(view.analyzeJob)
  const comparing = running(view.compareJob)
  const stills = view.stills
  const still = stills[Math.min(pick, Math.max(0, stills.length - 1))]
  const pairs = view.compare.filter((n) => n.startsWith('pair-'))
  const palette = (tokens.palette ?? {}) as Record<string, string>
  const family = tokens.type?.display?.family ?? ''
  const measured = swatches(a?.palette)
  const failed = view.analyzeJob?.state === 'failed' ? view.analyzeJob.message || 'Measuring failed.' : ''

  const save = async () => {
    try {
      const s = await learn.save(id, name.trim(), keep)
      setSaving(false)
      onSaved(s.style.name)
    } catch (e) {
      fail(e)
    }
  }

  return (
    <div className="learn">
      <Panel className="ed-top">
        <Button kind="quiet" icon="back" aria-label="Back to Home" onClick={onBack} />
        <h2 className="title trunc">{tokens.name && tokens.name !== styleName(d.from) ? tokens.name : d.title || 'New style'}</h2>
        {d.from && <span className="chip"><i style={{ background: palette.accent }} />From {styleName(d.from)}</span>}
        <span className="grow" />
        <Button icon="chat" onClick={() => openChat(id, d.chat?.slotKey, d.title || 'Learn a style').catch(fail)}>Open chat</Button>
        {d.hasVideo && (
          <Button disabled={comparing || measuring} onClick={() => learn.compare(id).then(() => reload(), fail)}>
            {comparing ? 'Comparing' : 'Compare'}
          </Button>
        )}
        <Button kind="primary" disabled={measuring} onClick={() => { setName(tokens.name && tokens.name !== styleName(d.from) ? tokens.name : ''); setSaving(true) }}>
          Save style
        </Button>
      </Panel>

      {(measuring || comparing) && (
        <Panel className="learn-job" role="status">
          <div className="row"><b>{measuring ? 'Measuring your video' : 'Taking stills side by side'}</b>
            <span className="faint small grow trunc">{(measuring ? view.analyzeJob : view.compareJob)?.message}</span></div>
          <Progress anim value={(measuring ? view.analyzeJob : view.compareJob)?.progress ?? 0.05} label="Progress" />
        </Panel>
      )}
      {status && (
        <div className="ed-status">
          <StatusLine text={status.text} problem={status.problem} />
          <Button kind="quiet" icon="x" aria-label="Dismiss" onClick={() => setStatus(null)} />
        </div>
      )}
      <StatusLine text={failed} problem />

      <Panel as="section" className="ref" aria-label="Your video">
        <div className="pane-head">
          <h3 className="label">Your video</h3>
          {pairs.length > 0 && (
            <Tabs label="Reference view" value={side} onChange={setSide}
              options={[{ value: 'stills', label: 'Stills' }, { value: 'pairs', label: 'Side by side' }]} />
          )}
        </div>
        {side === 'pairs' && pairs.length > 0 ? (
          <div className="pairs">
            {pairs.map((p) => <img key={p} src={learn.stillUrl(id, p)} alt={`Draft and original at ${p.replace(/^pair-\d+-at-|\.jpg$/g, '')}`} />)}
          </div>
        ) : still ? (
          <>
            <div className="ref-frame">
              <img src={learn.stillUrl(id, still.file)} alt={`Your video at ${clock(still.time)}`} />
              <span className="tc-tag mono">{clock(still.time)}</span>
            </div>
            <div className="thumbs" role="listbox" aria-label="Stills">
              {stills.map((s, i) => (
                <button key={s.file} type="button" role="option" aria-selected={s === still} onClick={() => setPick(i)}
                  aria-label={`Still at ${clock(s.time)}`}>
                  <img src={learn.stillUrl(id, s.file)} alt="" />
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="ref-empty">
            <Px mode="mark" />
            <p className="small muted">{measuring ? 'Stills show up here once they are taken.' : d.hasVideo ? 'No stills yet.' : 'This style has no video. Tune it by hand or in chat.'}</p>
          </div>
        )}
        {a && (
          <dl className="facts">
            <div><dt>Shots</dt><dd>{a.shots ?? 0}</dd></div>
            <div><dt>Shot length</dt><dd>{a.shotSeconds ? `${a.shotSeconds.median.toFixed(1)} s` : '-'}</dd></div>
            <div><dt>Cuts a minute</dt><dd>{a.cutsPerMinute ?? '-'}</dd></div>
            <div><dt>Tempo</dt><dd>{a.bpm ? `${Math.round(a.bpm)} bpm` : '-'}</dd></div>
            {measured.length > 0 && (
              <div className="wide"><dt>Measured colours</dt><dd className="chips">{measured.map((h) => <i key={h} title={h} style={{ background: h }} />)}</dd></div>
            )}
          </dl>
        )}
      </Panel>

      <section className="sample-pane" aria-label="Draft style sample">
        <div className="pane-head"><h3 className="label">Draft style</h3><span className="faint micro">Updates as you tune</span></div>
        <SamplePlayer src={`${fileUrl(id, 'index.html')}?v=${version}`} />
      </section>

      <Panel as="aside" className="insp tokens" aria-label="Token editor">
        <div className="grp">
          <span className="label">Colours</span>
          <div className="swatches">
            {COLOR_ROLES.map((r) => (
              <label key={r.key} className="swatch" title={`${r.label} ${palette[r.key] ?? ''}`}>
                <span className="sw" style={{ background: palette[r.key] }} />
                <span className="n">{r.label}</span>
                <input type="color" className="sr" value={palette[r.key] ?? '#000000'} aria-label={`${r.label} colour`}
                  onChange={(e) => change(colorPatch(r.key, e.target.value))} />
              </label>
            ))}
          </div>
        </div>
        {fonts.length > 0 && (
          <Select label="Font" value={family} onChange={(f) => { const c = fonts.find((x) => x.family === f); if (c) change(fontPatch(c)) }}
            options={[...(fonts.some((f) => f.family === family) ? [] : [{ value: family, label: family || 'Font' }]), ...fonts.map((f) => ({ value: f.family, label: f.family }))]} />
        )}
        {(Object.keys(SLIDERS) as SliderKey[]).map((k) => {
          const s = SLIDERS[k]
          const v = s.read(tokens)
          return (
            <div key={k} className="slide">
              <Slider label={s.label} min={s.min} max={s.max} step={s.step} value={v} onChange={(x) => change(sliderPatch(k, x))} />
              <span className="v mono">{k === 'energy' ? Math.round(v * 100) : v}{s.unit && ` ${s.unit}`}</span>
            </div>
          )
        })}
        {eases.length > 0 && (
          <Select label="Ease" value={tokens.motion?.ease_out ?? ''} onChange={(e) => change(easePatch(e))}
            options={[...(eases.includes(tokens.motion?.ease_out ?? '') ? [] : [{ value: tokens.motion?.ease_out ?? '', label: tokens.motion?.ease_out || 'Ease' }]), ...eases.map((e) => ({ value: e, label: e }))]} />
        )}
        {tokens.measured && tokens.measured.length > 0 && (
          <p className="faint micro">{tokens.measured.length} values were measured from your video. The rest were chosen.</p>
        )}
      </Panel>

      <Dialog open={saving} title="Save this style" theme={theme} onClose={() => setSaving(false)}
        footer={<><Button onClick={() => setSaving(false)}>Cancel</Button><Button kind="primary" disabled={name.trim().length < 2} onClick={() => void save()}>Save</Button></>}>
        <Field label="Name" value={name} maxLength={40} placeholder="My launch style" onChange={(e) => setName(e.target.value)} />
        {d.hasVideo && (
          <label className="check">
            <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
            <span>Keep my video with the style<small className="faint">Off: only 6 small stills are kept. The video is deleted.</small></span>
          </label>
        )}
      </Dialog>
    </div>
  )
}
