import { useEffect, useRef } from 'react'
import { register, type PxMode } from '../px/pixels'

/**
 * One dither-pixel canvas. Decorative only (`aria-hidden`). `anim` marks it as a
 * candidate for the single moving pattern; the engine decides which one moves.
 */
export function Px({ mode, anim = false, p = 0, className = '', style }: {
  mode: PxMode
  anim?: boolean
  /** 0..1, for `prog`. */
  p?: number
  className?: string
  style?: React.CSSProperties
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!ref.current) return
    return register(ref.current, mode, anim, p)
  }, [mode, anim, p])
  return <canvas ref={ref} className={`px px-${mode} ${className}`} style={style} aria-hidden="true" />
}
