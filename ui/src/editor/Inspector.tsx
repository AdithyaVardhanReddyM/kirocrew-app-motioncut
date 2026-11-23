import { useEffect, useRef, useState } from 'react'
import type { ProjectFile, SceneField, SceneFields, TlRow, Variable } from '../model/types'
import type { Pick } from './Preview'
import { Button, Icon, Panel, Tabs } from '../parts'
import { innerName, round } from './layout'
import { cssValue, firstFamily, metaOf, needsReload, styleGroups, withFamily, type Group } from './styleVars'

type Tab = 'element' | 'video'

/** A text-only element in a scene file: the only kind `PUT text` can change. */
export interface TextSpot {
  id: string
  text: string
}

/** Text-only elements with an id, skipping ones the scene fills from its values. */
export function textSpots(source: string): TextSpot[] {
  const out: TextSpot[] = []
  const re = /<([a-zA-Z][\w-]*)\b([^>]*)\bid="([A-Za-z][\w-]{0,79})"([^>]*)>([^<]*)<\/\1>/g
  for (const m of source.matchAll(re)) {
    const attrs = m[2] + m[4]
    const text = m[5].trim()
    if (!text || /data-var-text|data-var-/.test(attrs) || /^(script|style|template|title)$/i.test(m[1])) continue
    out.push({ id: m[3], text: text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') })
  }
  return out.slice(0, 8)
}

/** A timing change, for the clip it was typed on (not whatever is selected when it lands). */
export type TimingChange = { ref: string; start?: number; duration?: number }

/**
 * The inspector. Element: the selected clip's words (text-only elements) and its
 * start and length, written through the timeline route. Video: the style's
 * variables, changed in one place for the whole video.
 */
export function Inspector({ row, texts, textsFile, variables, fonts = [], styleName = '', focus, picked = null, fields = null, pictures = [], pictureUrl, onField, onAskAbout, onCommentOn, onTiming, onText, onVariables, onLive, onAsk }: {
  row: TlRow | null
  /** What Select picked on the video, when the selection came from there. */
  picked?: Pick | null
  /** The fields of the scene the selection is in. */
  fields?: SceneFields | null
  pictures?: ProjectFile[]
  pictureUrl?: (rel: string) => string
  /** Saves scene fields; resolves false when refused. */
  onField?: (scene: string, values: Record<string, SceneField['value']>) => Promise<boolean>
  onAskAbout?: (message: string) => void
  onCommentOn?: (p: Pick) => void
  /** The element picked on the video: its text field is outlined and scrolled to. */
  focus?: string
  texts: TextSpot[]
  /** The scene file `texts` were read from; text edits go to it. */
  textsFile: string
  variables: Variable[]
  onTiming: (change: TimingChange) => void
  onText: (file: string, id: string, text: string) => void
  /** Resolves false when the write was refused, so the typed values are dropped. */
  /** Saves; `reload` when a motion setting changed (the scenes read those when the video loads). Resolves false when refused. */
  onVariables: (values: Record<string, Variable['default']>, reload: boolean) => Promise<boolean>
  /** Shows values on the preview at once, before they are saved. */
  onLive?: (values: Record<string, string>) => void
  /** Font families the project loads, for the font pickers. */
  fonts?: string[]
  styleName?: string
  onAsk: () => void
}) {
  const [tab, setTab] = useState<Tab>('element')
  return (
    <Panel as="aside" className="insp" aria-label="Inspector">
      <Tabs label="Inspect" value={tab} onChange={setTab} options={[
        { value: 'element', label: 'Element' },
        { value: 'video', label: 'Style' },
      ]} />
      {tab === 'element'
        ? <ElementTab row={row} texts={texts} textsFile={textsFile} focus={focus} picked={picked} fields={fields} pictures={pictures} pictureUrl={pictureUrl}
            onField={onField} onAskAbout={onAskAbout} onCommentOn={onCommentOn} onTiming={onTiming} onText={onText} onAsk={onAsk} onMotion={() => setTab('video')} />
        : <StyleTab variables={variables} fonts={fonts} styleName={styleName} onVariables={onVariables} onLive={onLive} />}
    </Panel>
  )
}

/** "Logo image path in assets/ (from asset_fetch); empty: …" → "Logo". */
export const fieldName = (label: string) =>
  (label.split(/\s[(;]|:\s/)[0] || label).replace(/\s*(image\s+)?path in assets\/?/i, '').replace(/\s*,\s*$/, '').trim() || label

const KIND: Record<Pick['kind'], string> = { text: 'Text', image: 'Picture', group: 'Group' }

/**
 * The Element tab. Picking something on the video (or a clip) shows what it is,
 * the scene's content fields with the one that fills it marked (edit it here and
 * the video changes), its clip's timing, and Ask / Comment about exactly it.
 */
function ElementTab({ row, texts, textsFile, focus, picked, fields, pictures, pictureUrl, onField, onAskAbout, onCommentOn, onTiming, onText, onAsk, onMotion }: {
  row: TlRow | null
  texts: TextSpot[]
  focus?: string
  textsFile: string
  picked: Pick | null
  fields: SceneFields | null
  pictures: ProjectFile[]
  pictureUrl?: (rel: string) => string
  onField?: (scene: string, values: Record<string, SceneField['value']>) => Promise<boolean>
  onAskAbout?: (message: string) => void
  onCommentOn?: (p: Pick) => void
  onTiming: (change: TimingChange) => void
  onText: (file: string, id: string, text: string) => void
  onAsk: () => void
  onMotion: () => void
}) {
  if (!row && !picked) {
    return (
      <div className="el-empty">
        <p>Click anything in the video, a scene, or a clip on the timeline.</p>
        <p className="faint micro">You can change its words and pictures here, its timing, or ask the agent about it.</p>
      </div>
    )
  }
  const scene = fields?.scene ?? picked?.scene ?? ''
  const bound = picked?.field ? fields?.fields.find((f) => f.id === picked.field) : undefined
  const title = picked ? (bound ? fieldName(bound.label) : `#${picked.ids[0]}`) : row ? (row.nested ? innerName(row) : row.label || row.id) : ''
  const sub = picked
    ? [KIND[picked.kind], scene && `in ${scene}`, bound && `#${picked.ids[0]}`].filter(Boolean).join(' · ')
    : row ? `${row.nested ? 'Element' : 'Scene'} · ${row.absStart.toFixed(1)}–${row.absEnd.toFixed(1)} s` : ''
  const ask = picked
    ? `In the ${scene || 'video'} scene, change #${picked.ids[0]}${picked.text ? ` ("${picked.text.slice(0, 60)}")` : ''}: `
    : `In the ${scene || row?.id || 'video'} scene: `
  const others = texts.filter((t) => !fields?.fields.length || t.id === focus || texts.length <= 3)
  return (
    <div className="el-tab">
      <div className="el-head">
        <span className={`el-kind k-${picked?.kind ?? (row?.nested ? 'group' : 'scene')}`} aria-hidden="true">
          <Icon name={picked?.kind === 'image' ? 'image' : picked?.kind === 'text' ? 'font' : 'film'} />
        </span>
        <div className="el-title"><b className="trunc">{title}</b><span className="trunc">{sub}</span></div>
      </div>
      <div className="el-actions">
        <Button kind="secondary" icon="chat" onClick={() => (onAskAbout ? onAskAbout(ask) : onAsk())}>Ask the agent</Button>
        {picked && onCommentOn && <Button kind="quiet" icon="comment" onClick={() => onCommentOn(picked)}>Comment</Button>}
      </div>

      {fields && fields.fields.length > 0 && (
        <section className="el-sec">
          <h3>Content <span>of {fields.scene}</span></h3>
          <div className="el-fields">
            {fields.fields.map((f) => (
              <FieldRow key={`${fields.scene}.${f.id}`} f={f} mark={f.id === picked?.field} pictures={pictures} pictureUrl={pictureUrl}
                onSave={(v) => (onField ? onField(fields.scene, { [f.id]: v }) : Promise.resolve(false))} />
            ))}
          </div>
        </section>
      )}
      {others.length > 0 && (
        <section className="el-sec">
          <h3>Words <span>in {textsFile.replace(/^compositions\//, '')}</span></h3>
          {others.map((t) => <TextSpotField key={`${textsFile}#${t.id}`} spot={t} focus={t.id === focus} onText={(id, text) => onText(textsFile, id, text)} />)}
        </section>
      )}
      {!fields?.fields.length && !others.length && (
        <p className="faint micro">This part is drawn by the scene's script. Ask the agent to change it.</p>
      )}

      {row && (
        <section className="el-sec">
          <h3>Timing <span>{row.nested ? innerName(row) : row.label || row.id}</span></h3>
          <div className="timing">
            {/* Keyed by clip: a value typed on one clip is committed to that clip, even if another is picked first. */}
            <NumberField key={`${row.ref}-start`} label="Start" unit="s" value={row.start} min={0}
              onCommit={(v) => onTiming({ ref: row.ref, start: v })} />
            <NumberField key={`${row.ref}-length`} label="Length" unit="s" value={row.duration} min={0.1}
              onCommit={(v) => onTiming({ ref: row.ref, duration: v })} />
            <button type="button" className="field link" onClick={onMotion}><span>Ease</span>Motion</button>
          </div>
          <p className="faint micro">{row.file === 'index.html' ? 'Time in the whole video' : `Time inside the ${row.file.replace(/^compositions\//, '').replace(/\.html$/, '')} scene`}</p>
        </section>
      )}
    </div>
  )
}

/** One scene field. Words save on Enter or when the field is left; pictures and switches at once. */
function FieldRow({ f, mark, pictures, pictureUrl, onSave }: {
  f: SceneField
  mark: boolean
  pictures: ProjectFile[]
  pictureUrl?: (rel: string) => string
  onSave: (v: SceneField['value']) => Promise<boolean>
}) {
  const [v, setV] = useState(String(f.value ?? ''))
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => setV(String(f.value ?? '')), [f.value])
  useEffect(() => { if (mark) box.current?.scrollIntoView({ block: 'nearest' }) }, [mark])
  const commit = () => {
    if (v === String(f.value ?? '')) return
    const value = f.type === 'number' ? Number(v) : v
    if (f.type === 'number' && !Number.isFinite(value)) { setV(String(f.value)); return }
    void onSave(value).then((ok) => { if (!ok) setV(String(f.value ?? '')) })
  }
  const name = fieldName(f.label)
  let control: React.ReactNode
  if (f.type === 'boolean') {
    control = <input type="checkbox" className="switch" checked={!!f.value} aria-label={name} onChange={(e) => void onSave(e.target.checked)} />
  } else if (f.picture) {
    const list = pictures.some((p) => p.path === f.value) || !f.value ? pictures : [{ path: String(f.value), name: String(f.value).split('/').pop()! } as ProjectFile, ...pictures]
    control = (
      <div className="el-pic">
        <span className="el-thumb">{f.value && pictureUrl ? <img src={pictureUrl(String(f.value))} alt="" /> : <Icon name="image" />}</span>
        <select className="field st-select" value={String(f.value ?? '')} aria-label={name} onChange={(e) => void onSave(e.target.value)}>
          <option value="">None</option>
          {list.map((p) => <option key={p.path} value={p.path}>{p.name}</option>)}
        </select>
      </div>
    )
  } else {
    const long = f.type === 'string' && (v.length > 34 || (f.maxLength ?? 0) > 120)
    control = long
      ? <textarea className="field" rows={Math.min(4, Math.ceil(v.length / 34) || 1)} value={v} maxLength={f.maxLength} aria-label={name}
          onChange={(e) => setV(e.target.value)} onBlur={commit}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.blur() } if (e.key === 'Escape') { setV(String(f.value ?? '')); e.currentTarget.blur() } }} />
      : <input className="field" type={f.type === 'number' ? 'number' : 'text'} value={v} maxLength={f.maxLength} min={f.min} max={f.max} step={f.step ?? 'any'} aria-label={name}
          onChange={(e) => setV(e.target.value)} onBlur={commit}
          onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') { setV(String(f.value ?? '')); e.currentTarget.blur() } }} />
  }
  return (
    <div ref={box} className={`el-field${mark ? ' mark' : ''}${f.type === 'boolean' ? ' inline' : ''}`}>
      <span className="el-fname" title={f.label}>{name}{mark && <i>Picked</i>}</span>
      {control}
    </div>
  )
}

function TextSpotField({ spot, focus, onText }: { spot: TextSpot; focus?: boolean; onText: (id: string, text: string) => void }) {
  const [v, setV] = useState(spot.text)
  const box = useRef<HTMLLabelElement>(null)
  useEffect(() => setV(spot.text), [spot.text])
  useEffect(() => { if (focus) box.current?.scrollIntoView({ block: 'nearest' }) }, [focus])
  return (
    <label ref={box} className={`tspot${focus ? ' focus' : ''}`}>
      <span className="faint micro mono">#{spot.id}</span>
      <textarea className="field" rows={v.length > 40 ? 2 : 1} value={v} onChange={(e) => setV(e.target.value)}
        onBlur={() => v.trim() && v !== spot.text && onText(spot.id, v.trim())}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.blur() } }} />
    </label>
  )
}

/**
 * A number that commits on Enter or blur, not per keystroke (each commit is one
 * edit). A value still being typed when the field goes away (another clip picked)
 * is committed too, through the `onCommit` of the clip it was typed on.
 */
function NumberField({ label, unit, value, min, step = 0.1, onCommit }: {
  label: string
  unit?: string
  value: number
  min?: number
  step?: number
  onCommit: (v: number) => void
}) {
  const [v, setV] = useState(String(round(value)))
  const typed = useRef<string | null>(null)
  const last = useRef({ value, min, onCommit })
  last.current = { value, min, onCommit }
  useEffect(() => { if (typed.current === null) setV(String(round(value))) }, [value])
  /** Commit what was typed, if it is a new valid number; true if it was. */
  const flush = () => {
    const text = typed.current
    typed.current = null
    if (text === null) return false
    const { value: was, min: lo, onCommit: commit } = last.current
    const n = Number(text)
    if (text.trim() === '' || !Number.isFinite(n) || round(n) === round(was) || (lo !== undefined && n < lo)) return false
    commit(round(n))
    return true
  }
  useEffect(() => () => { flush() }, [])
  return (
    <label className="field num">
      <span>{label}</span>
      <input type="number" inputMode="decimal" value={v} step={step} min={min} aria-label={label}
        onChange={(e) => { typed.current = e.target.value; setV(e.target.value) }}
        onBlur={() => { if (!flush()) setV(String(round(value))) }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'Escape') { typed.current = null; setV(String(round(value))); e.currentTarget.blur() }
        }} />
      {unit && <i>{unit}</i>}
    </label>
  )
}

const NOTE: Partial<Record<Group, string>> = {
  'Chart colours': 'Bars, lines and slices, in this order',
  Motion: 'Replays the video to show the change',
  Captions: 'Replays the video to show the change',
}

/**
 * The style's settings for the whole video. A change shows on the preview at once
 * (motion settings replay the video), then is saved 500 ms after the last one, so
 * dragging a slider or a colour is one write and one undo.
 */
function StyleTab({ variables, fonts, styleName, onVariables, onLive }: {
  variables: Variable[]
  fonts: string[]
  styleName: string
  onVariables: (values: Record<string, Variable['default']>, reload: boolean) => Promise<boolean>
  onLive?: (values: Record<string, string>) => void
}) {
  const [draft, setDraft] = useState<Record<string, Variable['default']>>({})
  const [state, setState] = useState<'' | 'saving' | 'saved' | 'refused'>('')
  const [open, setOpen] = useState<Record<string, boolean>>({ Colours: true })
  const timer = useRef(0)
  const pending = useRef<Record<string, Variable['default']>>({})
  useEffect(() => () => clearTimeout(timer.current), [])
  // A fresh read from disk replaces what was typed once it has landed.
  useEffect(() => setDraft((d) => Object.fromEntries(Object.entries(d).filter(([k]) => k in pending.current))), [variables])

  const change = (id: string, value: Variable['default']) => {
    setDraft((d) => ({ ...d, [id]: value }))
    if (!needsReload(id)) onLive?.({ [id]: cssValue(value) })
    pending.current = { ...pending.current, [id]: value }
    setState('saving')
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      const values = pending.current
      pending.current = {}
      void onVariables(values, Object.keys(values).some(needsReload)).then((ok) => {
        setState(ok ? 'saved' : 'refused')
        // Refused (a bad colour, say): show what is saved again, unless typed over since.
        if (!ok) setDraft((d) => Object.fromEntries(Object.entries(d).filter(([k]) => k in pending.current || !(k in values))))
      })
    }, 500)
  }
  if (!variables.length) return <p className="status-line">This video has no style settings yet.</p>
  const val = (v: Variable) => (v.id in draft ? draft[v.id] : v.default)
  return (
    <div className="style-tab">
      <div className="st-intro">
        <p>{styleName ? <><b>{styleName}</b> settings</> : 'Style settings'} for every scene. Colours, type and layout show at once.</p>
        <span className={`st-state ${state}`} aria-live="polite">{state === 'saving' ? 'Saving…' : state === 'saved' ? 'Saved' : state === 'refused' ? 'Not saved' : ''}</span>
      </div>
      {styleGroups(variables).map(([group, vars]) => {
        const isOpen = !!open[group]
        return (
          <section key={group} className="st-group">
            <button type="button" className="st-head" aria-expanded={isOpen} onClick={() => setOpen((o) => ({ ...o, [group]: !o[group] }))}>
              <span className={`f-chev${isOpen ? ' open' : ''}`}><Icon name="fwd" /></span>
              <span>{group}</span>
              {group === 'Chart colours' && !isOpen && (
                <span className="st-dots" aria-hidden="true">{vars.map((v) => <i key={v.id} style={{ background: String(val(v)) }} />)}</span>
              )}
            </button>
            {isOpen && NOTE[group] && <p className="st-note">{NOTE[group]}</p>}
            {isOpen && (group === 'Colours' || group === 'Chart colours' ? (
              <div className={group === 'Colours' ? 'st-colours' : 'st-series'}>
                {vars.map((v) => <ColourRow key={v.id} v={v} value={String(val(v))} compact={group !== 'Colours'} onChange={(x) => change(v.id, x)} />)}
              </div>
            ) : (
              <div className="st-rows">
                {vars.map((v) => <StyleRow key={v.id} v={v} value={val(v)} fonts={fonts} onChange={(x) => change(v.id, x)} />)}
              </div>
            ))}
          </section>
        )
      })}
    </div>
  )
}

function ColourRow({ v, value, compact, onChange }: { v: Variable; value: string; compact: boolean; onChange: (x: string) => void }) {
  const m = metaOf(v)
  return (
    <label className={`st-colour${compact ? ' compact' : ''}`} title={`${m.name}${m.hint ? ` · ${m.hint}` : ''} · ${value}`}>
      <span className="sw" style={{ background: value }} />
      {!compact && <span className="st-cname"><b>{m.name}</b><span className="mono">{value.toUpperCase()}</span></span>}
      <input type="color" className="sr" value={hex6(value)} aria-label={m.name} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

const WEIGHTS = [100, 200, 300, 400, 500, 600, 700, 800, 900]

function StyleRow({ v, value, fonts, onChange }: { v: Variable; value: Variable['default']; fonts: string[]; onChange: (x: Variable['default']) => void }) {
  const m = metaOf(v)
  const c = m.control
  let control: React.ReactNode
  if (c.kind === 'switch') {
    control = <input type="checkbox" className="switch" checked={!!value} aria-label={m.name} onChange={(e) => onChange(e.target.checked)} />
  } else if (c.kind === 'range') {
    const n = Number(value)
    control = (
      <div className="st-range">
        <input type="range" className="slider" min={Math.min(c.min, n)} max={Math.max(c.max, n)} step={c.step} value={n} aria-label={m.name}
          onChange={(e) => onChange(Number(e.target.value))} />
        <label className="st-num">
          <input type="number" value={String(value)} step={c.step} aria-label={`${m.name} value`}
            onChange={(e) => e.target.value !== '' && Number.isFinite(Number(e.target.value)) && onChange(Number(e.target.value))} />
          {c.unit && <i>{c.unit}</i>}
        </label>
      </div>
    )
  } else if (c.kind === 'choice' || c.kind === 'weight' || c.kind === 'font') {
    const options = c.kind === 'choice' ? c.options
      : c.kind === 'weight' ? WEIGHTS.map((w) => ({ value: String(w), label: `${w}${w === 400 ? ' · Regular' : w === 700 ? ' · Bold' : ''}` }))
        : fonts.map((f) => ({ value: f, label: f }))
    const current = c.kind === 'font' ? firstFamily(String(value)) : String(value)
    const list = options.some((o) => o.value === current) ? options : [{ value: current, label: c.kind === 'choice' ? `${current} (custom)` : current }, ...options]
    control = (
      <select className="field st-select" value={current} aria-label={m.name}
        style={c.kind === 'font' ? { fontFamily: `"${current}"` } : undefined}
        onChange={(e) => onChange(c.kind === 'font' ? withFamily(String(value), e.target.value) : c.kind === 'weight' ? Number(e.target.value) : e.target.value)}>
        {list.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    )
  } else {
    control = <input className="field" value={String(value)} spellCheck={false} aria-label={m.name} onChange={(e) => onChange(e.target.value)} />
  }
  return (
    <div className={`st-row${c.kind === 'range' ? ' wide' : ''}`}>
      <div className="st-label"><b>{m.name}</b>{m.hint && <span>{m.hint}</span>}</div>
      {control}
    </div>
  )
}

/** `<input type=color>` needs the six-digit form; styles may write three digits. */
function hex6(c: string): string {
  const m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(c)
  return m ? `#${m[1]}${m[1]}${m[2]}${m[2]}${m[3]}${m[3]}` : c
}
