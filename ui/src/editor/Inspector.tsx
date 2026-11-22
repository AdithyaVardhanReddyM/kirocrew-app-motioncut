import { useState } from 'react'
import type { Project, Scene } from '../model/types'
import { Panel, Select, Tabs, TextArea } from '../parts'
import { stamp } from '../pages/format'

type Tab = 'scene' | 'element' | 'video'

/** Text, the style's variables and timing for the selected scene or element. */
export function Inspector({ project, scene, index, onText, onVariable }: {
  project: Project
  scene: Scene | undefined
  index: number
  onText: (text: string) => void
  onVariable: (name: string, value: string) => void
}) {
  const [tab, setTab] = useState<Tab>('scene')
  const el = project.element
  const colors = project.variables.filter((v) => v.kind === 'color')
  const fonts = project.variables.filter((v) => v.kind === 'font')
  const text = tab === 'element' && el ? el.text : tab === 'scene' ? (el?.text ?? scene?.text ?? '') : project.title
  return (
    <Panel as="aside" className="insp" aria-label="Inspector">
      <Tabs label="Inspect" value={tab} onChange={setTab} options={[
        { value: 'scene', label: `Scene ${index + 1}` },
        ...(el ? [{ value: 'element' as const, label: el.name }] : []),
        { value: 'video', label: 'Video' },
      ]} />
      <TextArea label="Text" value={text} rows={2} onChange={(e) => onText(e.target.value)} />
      <div className="grp">
        <span className="label">Style variables</span>
        <div className="vars">
          {colors.map((v) => (
            <label key={v.name} className="var">
              <span className="sw" style={{ background: v.value }} />
              {v.label}
              <span className="v">{v.value.replace('#', '')}</span>
              <input type="color" className="sr" value={v.value} aria-label={`${v.label} colour`}
                onChange={(e) => onVariable(v.name, e.target.value.toUpperCase())} />
            </label>
          ))}
        </div>
        {fonts.map((f) => (
          <Select key={f.name} label={f.label} hideLabel value={f.value} onChange={(v) => onVariable(f.name, v)}
            options={[f.value, 'Urbanist Bold · 56', 'Inter Bold · 56'].filter((x, i, a) => a.indexOf(x) === i).map((x) => ({ value: x, label: x }))} />
        ))}
      </div>
      {el && tab !== 'video' && (
        <div className="grp">
          <span className="label">Timing</span>
          <div className="timing">
            <div className="field"><span>Start</span><span className="mono">{stamp(el.start)}</span></div>
            <div className="field"><span>Length</span><span className="mono">{el.length.toFixed(2)} s</span></div>
            <div className="field"><span>Ease</span>{el.ease}</div>
          </div>
        </div>
      )}
    </Panel>
  )
}
