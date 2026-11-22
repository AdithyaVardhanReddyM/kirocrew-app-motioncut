import { useRef, type KeyboardEvent } from 'react'

export interface Option<T extends string> {
  value: T
  label: string
}

/** Arrow keys move between options in a group (shared by Segmented and Tabs). */
function arrowKeys<T extends string>(options: Option<T>[], value: T, onChange: (v: T) => void, box: HTMLElement | null) {
  return (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const i = Math.max(0, options.findIndex((o) => o.value === value))
    const next = (i + step + options.length) % options.length
    onChange(options[next].value)
    ;(box?.querySelectorAll('button')[next] as HTMLButtonElement | undefined)?.focus()
  }
}

/** A small segmented switch (ratio, format, quality, fps). One value at a time. */
export function Segmented<T extends string>({ label, options, value, onChange }: {
  label: string
  options: Option<T>[]
  value: T
  onChange: (v: T) => void
}) {
  const box = useRef<HTMLDivElement>(null)
  return (
    <div ref={box} className="seg-ui" role="radiogroup" aria-label={label} onKeyDown={arrowKeys(options, value, onChange, box.current)}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value}
          tabIndex={o.value === value ? 0 : -1} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Tabs with the D2 dotted pixel underline on the active one. */
export function Tabs<T extends string>({ label, options, value, onChange }: {
  label: string
  options: Option<T>[]
  value: T
  onChange: (v: T) => void
}) {
  const box = useRef<HTMLDivElement>(null)
  return (
    <div ref={box} className="tabs" role="tablist" aria-label={label} onKeyDown={arrowKeys(options, value, onChange, box.current)}>
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={o.value === value}
          tabIndex={o.value === value ? 0 : -1} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
