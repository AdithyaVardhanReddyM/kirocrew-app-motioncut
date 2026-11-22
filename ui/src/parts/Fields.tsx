import { forwardRef, useId, useState, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { Button } from './Button'
import { Icon } from './icons'

/** A label above a control. */
function Labelled({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="grp">
      <label className="label" htmlFor={id}>{label}</label>
      {children}
    </div>
  )
}

export const Field = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { label: string }>(
  function Field({ label, className = '', ...rest }, ref) {
    const id = useId()
    return <Labelled label={label} id={id}><input ref={ref} id={id} className={`field ${className}`} {...rest} /></Labelled>
  },
)

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }>(
  function TextArea({ label, className = '', ...rest }, ref) {
    const id = useId()
    return <Labelled label={label} id={id}><textarea ref={ref} id={id} className={`field ${className}`} {...rest} /></Labelled>
  },
)

/** A secret field: hidden by default, with a Show / Hide switch. */
export const PasswordField = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { label: string }>(
  function PasswordField({ label, className = '', ...rest }, ref) {
    const id = useId()
    const [shown, setShown] = useState(false)
    return (
      <Labelled label={label} id={id}>
        <div className="pass">
          <input ref={ref} id={id} type={shown ? 'text' : 'password'} autoComplete="off" spellCheck={false}
            className={`field ${className}`} {...rest} />
          <Button kind="quiet" onClick={() => setShown((s) => !s)} aria-pressed={shown}>{shown ? 'Hide' : 'Show'}</Button>
        </div>
      </Labelled>
    )
  },
)

export function Select({ label, value, options, onChange, hideLabel = false }: {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (v: string) => void
  hideLabel?: boolean
}) {
  const id = useId()
  const control = (
    <div className="select-wrap">
      <select id={id} className="field" value={value} aria-label={hideLabel ? label : undefined}
        onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <Icon name="chev" />
    </div>
  )
  return hideLabel ? control : <Labelled label={label} id={id}>{control}</Labelled>
}

export function Slider({ label, value, min, max, step = 1, onChange }: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
}) {
  const id = useId()
  return (
    <Labelled label={label} id={id}>
      <input id={id} type="range" className="slider" value={value} min={min} max={max} step={step}
        onChange={(e) => onChange(Number(e.target.value))} />
    </Labelled>
  )
}
