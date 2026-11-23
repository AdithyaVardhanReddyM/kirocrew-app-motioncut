import { useEffect, useRef, useState } from 'react'
import type { TlRow, Variable } from '../model/types'
import { Button, Panel, Tabs } from '../parts'
import { groupVariables, round } from './layout'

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
export function Inspector({ row, texts, textsFile, variables, focus, onTiming, onText, onVariables, onAsk }: {
  row: TlRow | null
  /** The element picked on the video: its text field is outlined and scrolled to. */
  focus?: string
  texts: TextSpot[]
  /** The scene file `texts` were read from; text edits go to it. */
  textsFile: string
  variables: Variable[]
  onTiming: (change: TimingChange) => void
  onText: (file: string, id: string, text: string) => void
  /** Resolves false when the write was refused, so the typed values are dropped. */
  onVariables: (values: Record<string, Variable['default']>) => Promise<boolean>
  onAsk: () => void
}) {
  const [tab, setTab] = useState<Tab>('element')
  return (
    <Panel as="aside" className="insp" aria-label="Inspector">
      <Tabs label="Inspect" value={tab} onChange={setTab} options={[
        { value: 'element', label: row ? short(row.id) : 'Element' },
        { value: 'video', label: 'Video' },
      ]} />
      {tab === 'element'
        ? <ElementTab row={row} texts={texts} textsFile={textsFile} focus={focus} onTiming={onTiming} onText={onText} onAsk={onAsk} onMotion={() => setTab('video')} />
        : <VideoTab variables={variables} onVariables={onVariables} />}
    </Panel>
  )
}

const short = (id: string) => (id.length > 18 ? `${id.slice(0, 17)}…` : id)

function ElementTab({ row, texts, textsFile, focus, onTiming, onText, onAsk, onMotion }: {
  row: TlRow | null
  texts: TextSpot[]
  focus?: string
  textsFile: string
  onTiming: (change: TimingChange) => void
  onText: (file: string, id: string, text: string) => void
  onAsk: () => void
  onMotion: () => void
}) {
  if (!row) return <p className="status-line">Click something in the video, a scene, or a clip on the timeline.</p>
  return (
    <>
      <div className="grp">
        <span className="label">Text</span>
        {texts.length
          ? texts.map((t) => <TextSpotField key={`${textsFile}#${t.id}`} spot={t} focus={t.id === focus} onText={(id, text) => onText(textsFile, id, text)} />)
          : (
            <div className="hint">
              <p>These words come from the scene's script.</p>
              <Button kind="quiet" icon="chat" onClick={onAsk}>Ask the agent</Button>
            </div>
          )}
      </div>
      <div className="grp">
        <span className="label">Timing</span>
        <div className="timing">
          {/* Keyed by clip: a value typed on one clip is committed to that clip, even if another is picked first. */}
          <NumberField key={`${row.ref}-start`} label="Start" unit="s" value={row.start} min={0}
            onCommit={(v) => onTiming({ ref: row.ref, start: v })} />
          <NumberField key={`${row.ref}-length`} label="Length" unit="s" value={row.duration} min={0.1}
            onCommit={(v) => onTiming({ ref: row.ref, duration: v })} />
          <button type="button" className="field link" onClick={onMotion}><span>Ease</span>Motion</button>
        </div>
        <p className="faint micro">{row.file === 'index.html' ? 'Film time' : `Inside ${row.file.replace(/^compositions\//, '')}`}</p>
      </div>
    </>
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

/** Variables by group. Changes wait 450 ms, so a colour drag is one write. */
function VideoTab({ variables, onVariables }: {
  variables: Variable[]
  onVariables: (values: Record<string, Variable['default']>) => Promise<boolean>
}) {
  const [draft, setDraft] = useState<Record<string, Variable['default']>>({})
  const timer = useRef(0)
  const pending = useRef<Record<string, Variable['default']>>({})
  useEffect(() => () => clearTimeout(timer.current), [])
  // A fresh read from disk replaces what was typed once it has landed.
  useEffect(() => setDraft((d) => Object.fromEntries(Object.entries(d).filter(([k]) => k in pending.current))), [variables])

  const change = (id: string, value: Variable['default']) => {
    setDraft((d) => ({ ...d, [id]: value }))
    pending.current = { ...pending.current, [id]: value }
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      const values = pending.current
      pending.current = {}
      void onVariables(values).then((ok) => {
        // Refused (a bad colour, say): show what is saved again, unless typed over since.
        if (!ok) setDraft((d) => Object.fromEntries(Object.entries(d).filter(([k]) => k in pending.current || !(k in values))))
      })
    }, 450)
  }
  if (!variables.length) return <p className="status-line">This video has no style variables yet.</p>
  const val = (v: Variable) => (v.id in draft ? draft[v.id] : v.default)
  return (
    <div className="var-groups">
      {groupVariables(variables).map(([group, vars], gi) => (
        <details key={group} open={gi === 0} className="vgroup">
          <summary><span className="label">{group}</span><span className="faint micro">{vars.length}</span></summary>
          {group === 'Colours' ? (
            <div className="swatches">
              {vars.map((v) => (
                <label key={v.id} className="swatch" title={`${v.label} ${val(v)}`}>
                  <span className="sw" style={{ background: String(val(v)) }} />
                  <span className="n">{v.label.replace(/^Colour: /, '')}</span>
                  <input type="color" className="sr" value={hex6(String(val(v)))} aria-label={v.label}
                    onChange={(e) => change(v.id, e.target.value)} />
                </label>
              ))}
            </div>
          ) : (
            <div className="vlist">
              {vars.map((v) => <VarRow key={v.id} v={v} value={val(v)} onChange={(x) => change(v.id, x)} />)}
            </div>
          )}
        </details>
      ))}
    </div>
  )
}

function VarRow({ v, value, onChange }: { v: Variable; value: Variable['default']; onChange: (x: Variable['default']) => void }) {
  if (v.type === 'boolean') {
    return (
      <label className="vrow">
        <span>{v.label}</span>
        <input type="checkbox" className="switch" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
      </label>
    )
  }
  if (v.type === 'number') {
    return (
      <label className="vrow">
        <span>{v.label}</span>
        <input type="number" className="field" value={String(value)} step="any"
          onChange={(e) => e.target.value !== '' && Number.isFinite(Number(e.target.value)) && onChange(Number(e.target.value))} />
      </label>
    )
  }
  return (
    <label className="vrow">
      <span>{v.label}</span>
      <input className="field" value={String(value)} spellCheck={false} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

/** `<input type=color>` needs the six-digit form; styles may write three digits. */
function hex6(c: string): string {
  const m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(c)
  return m ? `#${m[1]}${m[1]}${m[2]}${m[2]}${m[3]}${m[3]}` : c
}
