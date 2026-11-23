import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Button } from './Button'
import { Px } from './Px'

/**
 * Status line: one plain sentence, shown only when something needs attention.
 * Renders nothing when there is nothing to say. No dot; tone comes from words.
 */
export function StatusLine({ text, problem = false }: { text?: string | null; problem?: boolean }) {
  if (!text) return null
  return <p className="status-line" role="status" data-tone={problem ? 'problem' : undefined}>{text}</p>
}

/**
 * Progress: the D2 pixel strip (cells fill left to right). `anim` lets it be the
 * screen's one moving pattern (setup rows); the render queue keeps it still.
 */
export function Progress({ value, label, anim = false, style }: { value: number; label: string; anim?: boolean; style?: React.CSSProperties }) {
  const p = Math.max(0, Math.min(1, value))
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)}
      style={{ gridColumn: '1 / -1', ...style }}>
      <Px mode="prog" p={p} anim={anim} />
    </div>
  )
}

export function Panel({ as: Tag = 'div', className = '', children, ...rest }: {
  as?: 'div' | 'section' | 'aside'
  className?: string
  children?: ReactNode
} & React.HTMLAttributes<HTMLElement>) {
  return <Tag className={`panel ${className}`} {...rest}>{children}</Tag>
}

/** Empty state: a still pixel mark, a title, one line, one action. */
export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="panel empty">
      <Px mode="mark" />
      <h3 className="h2">{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  )
}

/** Card: poster frame, title and meta lines. A button when it opens something. */
export function Card({ poster, title, meta, foot, onOpen }: {
  poster: ReactNode
  title: string
  meta: ReactNode
  foot?: ReactNode
  onOpen?: () => void
}) {
  const body = (
    <>
      <div className="poster">{poster}</div>
      <div className="meta">
        <div className="t trunc">{title}</div>
        <div className="m">{meta}</div>
        {foot && <div className="r">{foot}</div>}
      </div>
    </>
  )
  return onOpen
    ? <button type="button" className="proj" onClick={onOpen}>{body}</button>
    : <article className="proj">{body}</article>
}

/** A loading card: faint still pixels and three hairline bars. No shimmer. */
export function SkeletonCard() {
  return (
    <article className="proj skel" aria-hidden="true">
      <div className="poster"><Px mode="skel" /></div>
      <div className="meta"><i className="sk" style={{ width: '70%' }} /><i className="sk" style={{ width: '45%' }} /><i className="sk" style={{ width: '58%' }} /></div>
    </article>
  )
}

/** Modal dialog. Escape and the backdrop close it; focus moves in and back. */
export function Dialog({ open, title, onClose, children, footer, theme, wide = false }: {
  open: boolean
  title: string
  onClose: () => void
  children?: ReactNode
  footer?: ReactNode
  theme: 'light' | 'dark'
  /** Room for a grid of choices instead of a line of text. */
  wide?: boolean
}) {
  const box = useRef<HTMLDivElement>(null)
  // Callers pass a new onClose each render; keep the latest in a ref so focus moves only on open.
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    if (!open) return
    const before = document.activeElement as HTMLElement | null
    const first = box.current?.querySelector<HTMLElement>('input, select, textarea') ?? box.current?.querySelector<HTMLElement>('button')
    first?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current()
    addEventListener('keydown', onKey)
    return () => { removeEventListener('keydown', onKey); before?.focus?.() }
  }, [open])
  if (!open) return null
  return createPortal(
    <div className="mc-layer" onMouseDown={(e) => e.target === e.currentTarget && close.current()}>
      <div className="mc" data-theme={theme}>
        <div ref={box} className={wide ? 'panel dialog wide' : 'panel dialog'} role="dialog" aria-modal="true" aria-label={title}>
          <h2 className="h2">{title}</h2>
          {children}
          <div className="foot">{footer ?? <Button onClick={onClose}>Close</Button>}</div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/** A small menu for secondary actions, so they never sit in rows of pills. */
export function Menu({ label, items }: { label: string; items: { label: string; onSelect: () => void }[] }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    box.current?.querySelector<HTMLElement>('.menu-list button')?.focus()
    const off = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false)
    addEventListener('mousedown', off)
    return () => removeEventListener('mousedown', off)
  }, [open])
  return (
    <div ref={box} className="menu" onKeyDown={(e) => {
      if (e.key === 'Escape') { setOpen(false); box.current?.querySelector<HTMLElement>('button')?.focus() }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const list = [...(box.current?.querySelectorAll<HTMLElement>('.menu-list button') ?? [])]
        if (!list.length) return
        e.preventDefault()
        const i = list.indexOf(document.activeElement as HTMLElement)
        list[(i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length].focus()
      }
    }}>
      <Button kind="quiet" icon="more" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} />
      {open && (
        <div className="panel menu-list" role="menu" aria-label={label}>
          {items.map((it) => (
            <button key={it.label} type="button" role="menuitem" onClick={() => { setOpen(false); it.onSelect() }}>{it.label}</button>
          ))}
        </div>
      )}
    </div>
  )
}
