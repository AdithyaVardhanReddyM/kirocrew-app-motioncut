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

/**
 * The inspector. Element: the selected clip's words (text-only elements) and its
 * start and length, written through the timeline route. Video: the style's
 * variables, changed in one place for the whole video.
 */
export function Inspector({ row, texts, variables, onTiming, onText, onVariables, onAsk }: {
  row: TlRow | null
  texts: TextSpot[]
  variables: Variable[]
  onTiming: (change: { start?: number; duration?: number }) => void
  onText: (id: string, text: string) => void
  onVariables: (values: Record<string, Variable['default']>) => void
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
        ? <ElementTab row={row} texts={texts} onTiming={onTiming} onText={onText} onAsk={onAsk} onMotion={() => setTab('video')} />
        : <VideoTab variables={variables} onVariables={onVariables} />}
    </Panel>
  )
}

const short = (id: string) => (id.length > 18 ? `${id.slice(0, 17)}…` : id)

function ElementTab({ row, texts, onTiming, onText, onAsk, onMotion }: {
  row: TlRow | null
  texts: TextSpot[]
  onTiming: (change: { start?: number; duration?: number }) => void
  onText: (id: string, text: string) => void
  onAsk: () => void
  onMotion: () => void
}) {
  if (!row) return <p className="status-line">Pick a scene or a clip on the timeline.</p>
  return (
    <>
      <div className="grp">
        <span className="label">Text</span>
        {texts.length
          ? texts.map((t) => <TextSpotField key={`${row.ref}-${t.id}`} spot={t} onText={onText} />)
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
          <NumberField label="Start" unit="s" value={row.start} min={0} onCommit={(v) => onTiming({ start: v })} />
          <NumberField label="Length" unit="s" value={row.duration} min={0.1} onCommit={(v) => onTiming({ duration: v })} />
          <button type="button" className="field link" onClick={onMotion}><span>Ease</span>Motion</button>
        </div>
        <p className="faint micro">{row.file === 'index.html' ? 'Film time' : `Inside ${row.file.replace(/^compositions\//, '')}`}</p>
      </div>
    </>
  )
}

function TextSpotField({ spot, onText }: { spot: TextSpot; onText: (id: string, text: string) => void }) {
  const [v, setV] = useState(spot.text)
  useEffect(() => setV(spot.text), [spot.text])
  return (
    <label className="tspot">
      <span className="faint micro mono">#{spot.id}</span>
      <textarea className="field" rows={v.length > 40 ? 2 : 1} value={v} onChange={(e) => setV(e.target.value)}
        onBlur={() => v.trim() && v !== spot.text && onText(spot.id, v.trim())}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.blur() } }} />
    </label>
  )
}

/** A number that commits on Enter or blur, not per keystroke (each commit is one edit). */
function NumberField({ label, unit, value, min, step = 0.1, onCommit }: {
  label: string
  unit?: string
  value: number
  min?: number
  step?: number
  onCommit: (v: number) => void
}) {
  const [v, setV] = useState(String(round(value)))
  useEffect(() => setV(String(round(value))), [value])
  const commit = () => {
    const n = Number(v)
    if (Number.isFinite(n) && n !== round(value) && (min === undefined || n >= min)) onCommit(round(n))
    else setV(String(round(value)))
  }
  return (
    <label className="field num">
      <span>{label}</span>
      <input type="number" inputMode="decimal" value={v} step={step} min={min} aria-label={label}
        onChange={(e) => setV(e.target.value)} onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
      {unit && <i>{unit}</i>}
    </label>
  )
}

/** Variables by group. Changes wait 450 ms, so a colour drag is one write. */
function VideoTab({ variables, onVariables }: {
  variables: Variable[]
  onVariables: (values: Record<string, Variable['default']>) => void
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
      onVariables(values)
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
