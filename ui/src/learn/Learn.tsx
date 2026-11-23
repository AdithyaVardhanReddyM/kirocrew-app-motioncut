import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent } from 'react'
import { editor, fileUrl, learn, openDraft } from '../model/api'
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
const VIDEO = /\.(mp4|mov|webm|m4v|mkv)$/i
const MEASURED: Record<string, string> = {
  'palette.bg': 'background', 'palette.text': 'text', 'palette.accent': 'accent',
  'motion.shot_len': 'shot length', 'motion.shot_range': 'shot range', 'motion.ease_out': 'ease',
}

/** Drop a video (or start blank). Calls `onDraft` with the new draft's id. */
export function LearnDrop({ onBack, onDraft }: { onBack: () => void; onDraft: (id: string) => void }) {
  const [over, setOver] = useState(false)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const upload = useRef<AbortController | null>(null)
  const alive = useRef(true)
  useEffect(() => () => { alive.current = false; upload.current?.abort() }, [])

  const send = async (file: File | undefined) => {
    if (!file) return
    if (busy || upload.current) {
      setError('One video at a time. Wait for this one, or cancel it.')
      return
    }
    if (!/^video\//.test(file.type) && !VIDEO.test(file.name)) {
      setError('That is not a video file. Use MP4, MOV or WebM.')
      return
    }
    if (file.size > learn.maxVideo) {
      setError('That video is over 2 GB. Trim it or export a shorter copy first.')
      return
    }
    setError('')
    setBusy(`Copying ${file.name}`)
    const ctl = new AbortController()
    upload.current = ctl
    try {
      const v = await learn.drop(file, ctl.signal)
      if (alive.current && !ctl.signal.aborted) onDraft(v.draft.id)
    } catch (e) {
      if (alive.current) setError(ctl.signal.aborted ? 'The upload was cancelled. Nothing was kept.' : msg(e))
    } finally {
      upload.current = null
      if (alive.current) setBusy('')
    }
  }
  const blank = async () => {
    setError('')
    setBusy('Making a blank style')
    try {
      const v = await learn.create()
      if (alive.current) onDraft(v.draft.id)
    } catch (e) {
      if (alive.current) setError(msg(e))
    } finally {
      if (alive.current) setBusy('')
    }
  }
  const drop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    void send(e.dataTransfer.files[0])
  }

  return (
    <div className="learn-drop">
      <div className="crumb-row">
        <Button kind="quiet" icon="back" disabled={!!busy} onClick={onBack}>Home</Button>
      </div>
      <Panel as="section" className={`drop${over ? ' over' : ''}`} aria-label="Drop a video" aria-busy={!!busy}
        onDragOver={(e) => { e.preventDefault(); if (!busy) setOver(true) }} onDragLeave={() => setOver(false)} onDrop={drop}>
        <Px mode="mark" />
        <h2 className="h1">Learn a style from a video</h2>
        <p>Drop a video you like. Motioncut measures its colours and pace, sets them in a draft style, and you tune the rest.</p>
        <div className="row">
          <Button kind="primary" icon="down" disabled={!!busy} onClick={() => input.current?.click()}>Choose a video</Button>
          <Button disabled={!!busy} onClick={() => void blank()}>Start from a blank style</Button>
        </div>
        <p className="faint small">MP4, MOV or WebM, up to 2 GB. The first 2 minutes are measured. The file stays on this Mac.</p>
        <input ref={input} type="file" accept="video/*" className="sr" tabIndex={-1} aria-hidden="true"
          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; void send(f) }} />
        {busy && (
          <div className="row">
            <p className="status-line" role="status">{busy}</p>
            {upload.current && <Button kind="quiet" onClick={() => upload.current?.abort()}>Cancel</Button>}
          </div>
        )}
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
  const [sending, setSending] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [name, setName] = useState('')
  const [keep, setKeep] = useState(false)
  const [starting, setStarting] = useState(false)
  const openChat = useOpenDraftChat(learn.setChat)
  const fail = (e: unknown) => setStatus({ text: msg(e), problem: true })

  // Coming back to Motioncut reopens this draft until Back, Save or Discard.
  useEffect(() => { openDraft.set(id) }, [id])
  const leave = () => { openDraft.set(''); onBack() }
  /** Set by a token edit or a stylist chat: then Back asks before it drops the draft. */
  const touched = useRef(false)
  const [leaving, setLeaving] = useState(false)
  const [discarding, setDiscarding] = useState(false)
  const discard = () => {
    setDiscarding(true)
    learn.discard(id).then(leave, (e) => { setDiscarding(false); setLeaving(false); fail(e) })
  }
  /** Back: an untouched draft with no video is a copy nobody wanted, so it goes; anything else asks. */
  const back = () => {
    const d = view?.draft
    if (!d) return leave()
    if (!touched.current && !d.hasVideo && !d.chat?.slotKey) learn.discard(id).then(leave, leave)
    else setLeaving(true)
  }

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
    touched.current = true
    setTokens((t) => merge(t, p))
    queue.push(p)
  }

  if (loadError && !view) {
    return (
      <div className="ed-missing">
        <StatusLine text={`This style draft could not be opened. ${loadError}`} problem />
        <Button icon="back" onClick={leave}>Back to Home</Button>
      </div>
    )
  }
  if (!view) return null

  const d = view.draft
  const a = view.analysis
  const measuring = running(view.analyzeJob)
  const comparing = running(view.compareJob)
  const job = measuring ? view.analyzeJob : comparing ? view.compareJob : null
  const stills = view.stills
  const still = stills[Math.min(pick, Math.max(0, stills.length - 1))]
  const pairs = view.compare.filter((n) => n.startsWith('pair-'))
  const palette = (tokens.palette ?? {}) as Record<string, string>
  const family = tokens.type?.display?.family ?? ''
  const measured = swatches(a?.palette)
  const failed = view.analyzeJob?.state === 'failed' ? view.analyzeJob.message || 'Measuring failed.' : ''
  const cancelled = view.analyzeJob?.state === 'cancelled'
  const unmeasured = d.hasVideo && !measuring && !a
  const setCount = d.hasVideo ? tokens.measured?.length ?? 0 : 0
  const custom = tokens.name && tokens.name !== styleName(d.from) ? tokens.name : ''
  const title = custom || d.title || 'New style'
  const linked = !!d.chat?.slotKey
  const saveBlock = measuring ? 'Wait for measuring to finish, or cancel it.' : comparing ? 'Wait for Compare to finish.' : ''

  const measure = () => {
    setStarting(true)
    learn.analyze(id).then(() => reload(), fail).finally(() => setStarting(false))
  }
  const cancel = () => {
    if (job) editor.cancel(id, job.id).then(() => reload(), fail)
  }
  const chat = () => {
    touched.current = true
    openChat(id, d.chat?.slotKey, d.title || 'Learn a style').then(() => {
      if (!linked) setStatus({ text: 'A new stylist chat opened with this draft named in it. It is not linked to this page, so this button starts a new chat each time.', problem: false })
    }, fail)
  }
  const openSave = () => {
    setName(title === 'New style' ? '' : title)
    setSaveError('')
    setSaving(true)
  }
  const closeSave = () => { if (!sending) setSaving(false) }
  const slide = (k: SliderKey) => {
    const sl = SLIDERS[k]
    const v = sl.read(tokens)
    return (
      <div className="slide">
        <Slider label={sl.label} min={sl.min} max={sl.max} step={sl.step} value={v} onChange={(x) => change(sliderPatch(k, x))} />
        <span className="v mono">{k === 'energy' ? Math.round(v * 100) : v}{sl.unit && ` ${sl.unit}`}</span>
        {sl.hint && <p className="faint micro slide-note">{sl.hint}</p>}
      </div>
    )
  }
  const save = async () => {
    if (sending) return
    setSending(true)
    setSaveError('')
    try {
      const s = await learn.save(id, name.trim(), keep)
      openDraft.set('')
      setSaving(false)
      onSaved(s.style.name)
    } catch (e) {
      setSaveError(msg(e))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className={d.hasVideo ? 'learn has-ref' : 'learn'}>
      <Panel className="ed-top">
        <Button kind="quiet" icon="back" aria-label="Back to Home" onClick={back} />
        <h2 className="title trunc">{title}</h2>
        <span className="chip"><i style={{ background: palette.accent }} />
          {d.hasVideo ? (setCount ? 'Measured from your video' : 'From your video') : `Starts from ${styleName(d.from) || 'a built-in style'}`}
        </span>
        <div className="learn-acts">
          <Button icon="chat" title={linked ? undefined : 'Not linked yet: opens a new chat each time'} onClick={chat}>
            {linked ? 'Open chat' : 'New chat'}
          </Button>
          {d.hasVideo && (
            <Button disabled={comparing || measuring} onClick={() => learn.compare(id).then(() => reload(), fail)}>
              {comparing ? 'Comparing' : 'Compare'}
            </Button>
          )}
          <Button kind="primary" disabled={!!saveBlock} title={saveBlock || undefined} onClick={openSave}>Save style</Button>
        </div>
      </Panel>

      {job && (
        <Panel className="learn-job" role="status">
          <div className="row"><b>{measuring ? 'Measuring your video' : 'Taking stills side by side'}</b>
            <span className="faint small grow trunc">{job.message}</span>
            <Button kind="quiet" onClick={cancel}>Cancel</Button>
          </div>
          <Progress anim value={job.progress ?? 0.05} label="Progress" />
        </Panel>
      )}
      {status && (
        <div className="ed-status">
          <StatusLine text={status.text} problem={status.problem} />
          <Button kind="quiet" icon="x" aria-label="Dismiss" onClick={() => setStatus(null)} />
        </div>
      )}
      {(failed || cancelled || unmeasured) && !measuring && (
        <div className="ed-status">
          <StatusLine text={failed || (cancelled ? 'Measuring was cancelled.' : 'This video has not been measured yet.')} problem={!!failed} />
          <Button disabled={starting} onClick={measure}>{a ? 'Measure again' : 'Measure'}</Button>
        </div>
      )}

      <div className="learn-main">
        <div className="learn-views">
          {d.hasVideo && (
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
                  <p className="small muted">{measuring ? 'Stills show up here once they are taken.' : 'No stills yet.'}</p>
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
          )}
          <section className="sample-pane stage-pane" aria-label="Draft style sample">
            <div className="pane-head">
              <h3 className="label">Draft style</h3>
              <span className="live"><i aria-hidden="true" />Live</span>
              <span className="faint micro">Updates as you tune</span>
            </div>
            <SamplePlayer src={`${fileUrl(id, 'index.html')}?v=${version}`} startAt={1.6} />
          </section>
        </div>
        {!d.hasVideo && (
          <section className="origin" aria-label="Starting point">
            <div className="origin-chips" aria-hidden="true">
              {COLOR_ROLES.map((r) => <i key={r.key} style={{ background: palette[r.key] }} />)}
            </div>
            <div className="origin-txt">
              <p className="origin-k">Copied from <b>{styleName(d.from) || 'a built-in style'}</b></p>
              <p className="faint small">
                {[family && `${family} titles`, tokens.type?.body?.family && `${tokens.type.body.family} body`,
                  tokens.motion?.shot_len !== undefined && `${tokens.motion.shot_len} s shots`,
                  tokens.motion?.energy !== undefined && `energy ${Math.round(tokens.motion.energy * 100)}`].filter(Boolean).join(' · ')}
              </p>
            </div>
            <p className="faint micro origin-tip">Tune it on the right, or describe the look you want in chat. To copy a video instead, go back and pick Learn a style.</p>
          </section>
        )}
      </div>

      <Panel as="aside" className="insp tokens" aria-label="Token editor">
        <div className="tk-head">
          <h3 className="h2">Tune the look</h3>
          <span className="faint micro">Saves as you go</span>
        </div>
        <section className="tk-sec" aria-labelledby="tk-colour">
          <h4 id="tk-colour" className="tk-t"><span className="mono">01</span>Colour</h4>
          <div className="swatches">
            {COLOR_ROLES.map((r) => (
              <label key={r.key} className="swatch" title={`Change ${r.label.toLowerCase()}`}>
                <span className="sw" style={{ background: palette[r.key] }} />
                <span className="n">{r.label}</span>
                <span className="hex mono">{(palette[r.key] ?? '').toUpperCase() || '-'}</span>
                <input type="color" className="sr" value={palette[r.key] ?? '#000000'} aria-label={`${r.label} colour`}
                  onChange={(e) => change(colorPatch(r.key, e.target.value))} />
              </label>
            ))}
          </div>
        </section>
        {fonts.length > 0 && (
          <section className="tk-sec" aria-labelledby="tk-type">
            <h4 id="tk-type" className="tk-t"><span className="mono">02</span>Type</h4>
            <Select label="Title font" value={family} onChange={(f) => { const c = fonts.find((x) => x.family === f); if (c) change(fontPatch(c)) }}
              options={[...(fonts.some((f) => f.family === family) ? [] : [{ value: family, label: family || 'Font' }]), ...fonts.map((f) => ({ value: f.family, label: f.family }))]} />
          </section>
        )}
        <section className="tk-sec" aria-labelledby="tk-motion">
          <h4 id="tk-motion" className="tk-t"><span className="mono">03</span>Motion</h4>
          {slide('pace')}
          {slide('energy')}
          {eases.length > 0 && (
            <Select label="Ease" value={tokens.motion?.ease_out ?? ''} onChange={(e) => change(easePatch(e))}
              options={[...(eases.includes(tokens.motion?.ease_out ?? '') ? [] : [{ value: tokens.motion?.ease_out ?? '', label: tokens.motion?.ease_out || 'Ease' }]), ...eases.map((e) => ({ value: e, label: e }))]} />
          )}
        </section>
        <section className="tk-sec" aria-labelledby="tk-shape">
          <h4 id="tk-shape" className="tk-t"><span className="mono">04</span>Shape</h4>
          {slide('radius')}
        </section>
        {setCount > 0 && (
          <p className="faint micro tk-note">{setCount} values were set from your video ({(tokens.measured ?? []).map((m) => MEASURED[m] ?? m).join(', ')}). The rest are chosen; change any of them.</p>
        )}
      </Panel>

      <Dialog open={saving} title="Save this style" theme={theme} onClose={closeSave}
        footer={<>
          <Button onClick={closeSave} disabled={sending}>Cancel</Button>
          <Button kind="primary" disabled={sending || name.trim().length < 2 || !!saveBlock} onClick={() => void save()}>{sending ? 'Saving…' : 'Save'}</Button>
        </>}>
        <form className="save-form" onSubmit={(e) => { e.preventDefault(); if (name.trim().length >= 2 && !saveBlock) void save() }}>
          <Field label="Name" value={name} maxLength={40} placeholder="Name it by its look, like Night Ink" disabled={sending}
            onChange={(e) => { setName(e.target.value); setSaveError('') }} />
          {d.hasVideo && (
            <label className="check">
              <input type="checkbox" checked={keep} disabled={sending} onChange={(e) => setKeep(e.target.checked)} />
              <span>Keep my video with the style
                <small className="faint">On: it moves into the saved style's folder on this Mac and is deleted with the style. Off: it is deleted now; 6 small stills stay.</small>
              </span>
            </label>
          )}
          <StatusLine text={saveError || saveBlock} problem />
        </form>
      </Dialog>
      <Dialog open={leaving} title="Leave without saving?" theme={theme} onClose={() => { if (!discarding) setLeaving(false) }}
        footer={<>
          <Button kind="quiet" onClick={() => setLeaving(false)} disabled={discarding}>Cancel</Button>
          <Button onClick={leave} disabled={discarding}>Keep as draft</Button>
          <Button kind="primary" onClick={discard} disabled={discarding}>{discarding ? 'Discarding…' : 'Discard'}</Button>
        </>}>
        <p className="muted">{d.hasVideo
          ? 'This draft is not a style yet. Keep it under Style drafts on Home to finish later, or discard it with its copy of your video.'
          : 'This draft is not a style yet. Keep it under Style drafts on Home to finish later, or discard it.'}</p>
      </Dialog>
    </div>
  )
}
