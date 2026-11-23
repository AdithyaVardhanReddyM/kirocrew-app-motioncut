/**
 * The dither-pixel motif (D2 · Native+), ported from the design lab's engine.
 *
 * A 4×4 Bayer ordered dither on a square grid in host accent shades. Every cell
 * is a square with a gap; a smooth field decides density and the Bayer matrix
 * decides which cells turn on. At most ONE canvas animates at a time: the most
 * visible registered canvas marked `anim`. Every other canvas draws one still
 * frame. Under `prefers-reduced-motion: reduce` no loop runs at all, and a
 * hidden tab pauses the loop.
 */

import { PIXELS } from '../theme/tokens'

export type PxMode = 'hero' | 'prog' | 'build' | 'ready' | 'mark' | 'skel'

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
const bay = (i: number, j: number) => BAYER[(j & 3) * 4 + (i & 3)]
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smooth = (a: number, b: number, v: number) => {
  const x = clamp((v - a) / (b - a))
  return x * x * (3 - 2 * x)
}

type Colors = Record<'deep' | 'mid' | 'pale' | 'faint' | 'bg' | 'a' | 'b' | 'accent' | 'onAccent', string>

interface Entry {
  cv: HTMLCanvasElement
  mode: PxMode
  anim: boolean
  p: number
}

type Ctx = CanvasRenderingContext2D

function colors(el: Element): Colors {
  const cs = getComputedStyle(el)
  const g = (n: string) => cs.getPropertyValue(n).trim()
  return {
    deep: g('--px-deep'), mid: g('--px-mid'), pale: g('--px-pale'), faint: g('--px-faint'),
    bg: g('--px-bg'), a: g('--hero-a'), b: g('--hero-b'), accent: g('--accent'), onAccent: g('--accent-ink'),
  }
}

const MODES: Record<PxMode, (ctx: Ctx, w: number, h: number, t: number, e: Entry, C: Colors, live: boolean) => void> = {
  /* Home hero: pale-lilac and deep-violet cells drift as two slow waves. */
  hero(ctx, w, h, t, _e, C) {
    const { pitch: P, square: S, quietW, quietH, paleMax, deepMax } = PIXELS.hero
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, C.a)
    g.addColorStop(1, C.b)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    const cols = Math.ceil(w / P), rows = Math.ceil(h / P)
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * P, y = j * P
      const m = smooth(0.28, 1, Math.max(x / quietW, y / quietH)) /* quiet top-left corner for the title */
      const v1 = (0.5 + 0.5 * Math.sin(i * 0.075 - t * 0.22 + Math.sin(j * 0.11 + t * 0.12) * 1.4)) * (0.6 + 0.4 * Math.sin(j * 0.09 + i * 0.02 + t * 0.07))
      if (smooth(0.42, 1, v1) * paleMax * m > bay(i, j)) { ctx.fillStyle = C.pale; ctx.fillRect(x, y, S, S); continue }
      const v2 = 0.5 + 0.5 * Math.sin(i * 0.05 + j * 0.07 + t * 0.15 + 2)
      if (smooth(0.55, 1, v2) * deepMax * m > bay(i + 1, j + 2)) { ctx.fillStyle = C.deep; ctx.fillRect(x, y, S, S) }
    }
  },
  /* Progress strip: cells fill left to right; the edge is dithered and breathes when live. */
  prog(ctx, w, h, t, e, C, live) {
    const { pitch: P, square: S, edge } = PIXELS.prog
    const p = e.p, cols = Math.floor(w / P), rows = Math.max(1, Math.floor((h + 1.5) / P))
    ctx.clearRect(0, 0, w, h)
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const f = (i + 0.5) / cols
      let d = (p - f) / edge + 0.5
      if (live) d += 0.22 * Math.sin(i * 0.45 - t * 2.4 + j) * Math.exp(-(((f - p) / 0.06) ** 2))
      const on = clamp(d) > bay(i, j)
      ctx.fillStyle = on ? (f < p - 0.08 ? C.accent : C.mid) : C.faint
      ctx.fillRect(i * P, j * P, S, S)
    }
  },
  /* Scene still while the agent builds it: fills bottom-up over 8 s, pixel-dissolves into the still over 1 s, holds 3 s. */
  build(ctx, w, h, t, _e, C, live) {
    const { pitch: P, square: S, cycle, fill, still } = PIXELS.build
    const cols = Math.ceil(w / P), rows = Math.ceil(h / P)
    const ph = live ? t % cycle : still * fill / 0.85 - 0.15 * fill / 0.85
    const p = Math.min(1, 0.15 + (ph / fill) * 0.85)
    const d = ph < fill ? 0 : ph < fill + 1 ? ph - fill : 1.01
    ctx.clearRect(0, 0, w, h)
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const b = bay(i, j)
      if (b < d) continue
      ctx.fillStyle = C.bg
      ctx.fillRect(i * P, j * P, P, P)
      const rf = 1 - (j + 0.5) / rows
      const v = clamp((p * 1.15 - rf + 0.1 * Math.sin(i * 0.7 + t * 1.3)) * 3)
      if (d > 0 || v > b) { ctx.fillStyle = b < 0.5 ? C.pale : C.mid; ctx.fillRect(i * P, j * P, S, S) }
    }
  },
  /* Faint still texture fading in from the right of the Ready line. */
  ready(ctx, w, h, _t, _e, C) {
    const { pitch: P, square: S } = PIXELS.ready
    const cols = Math.ceil(w / P), rows = Math.ceil(h / P)
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = C.pale
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++)
      if (smooth(0.15, 1, i / cols) * 0.55 * (0.7 + 0.3 * Math.sin(j * 0.9 + i * 0.13)) > bay(i, j)) ctx.fillRect(i * P, j * P, S, S)
  },
  /* Empty-state mark: a filled accent pixel screen with cut corners and a play triangle in the
     accent ink, built cell by cell so it stays crisp at any size. Still. */
  mark(ctx, w, h, _t, _e, C) {
    const { pitch: P, square: S } = PIXELS.mark
    const cols = Math.floor(w / P), rows = Math.floor(h / P)
    const ox = Math.floor((w - (cols * P - (P - S))) / 2), oy = Math.floor((h - (rows * P - (P - S))) / 2)
    // Odd triangle height, rows - 4 at most, about 0.85 of it wide (a play button's proportions).
    const th = Math.max(3, (rows - 4) | 1), tw = Math.round(th * 0.85), half = (th + 1) / 2
    const rowW = (k: number) => Math.round(((Math.min(k, th - 1 - k) + 1) * tw) / half)
    // Nudged right by a sixth of its width: a triangle's mass sits left of its box.
    const ty = Math.floor((rows - th) / 2), tx = Math.floor((cols - tw) / 2) + Math.round(tw / 6)
    ctx.clearRect(0, 0, w, h)
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      if ((i === 0 || i === cols - 1) && (j === 0 || j === rows - 1)) continue
      const k = j - ty
      const inTri = k >= 0 && k < th && i >= tx && i < tx + rowW(k)
      ctx.fillStyle = inTri ? C.onAccent : C.accent
      ctx.fillRect(ox + i * P, oy + j * P, S, S)
    }
  },
  /* Skeleton poster: very faint still cells. Loading has no motion of its own. */
  skel(ctx, w, h, _t, _e, C) {
    const { pitch: P, square: S } = PIXELS.skel
    const cols = Math.ceil(w / P), rows = Math.ceil(h / P)
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = C.faint
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++)
      if (0.12 + 0.45 * (1 - j / rows) * (i / cols) > bay(i, j)) ctx.fillRect(i * P, j * P, S, S)
  },
}

const entries = new Set<Entry>()
let live: Entry | null = null
let t = 0
let last = 0
let raf = 0
let timer: ReturnType<typeof setTimeout> | undefined
let listening = false

const reduceQuery = () =>
  typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null
const reduce = () => !!reduceQuery()?.matches

function draw(e: Entry, time: number, isLive: boolean): void {
  const cv = e.cv
  const w = cv.clientWidth, h = cv.clientHeight
  if (!w || !h) return
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr)
    cv.height = Math.round(h * dpr)
  }
  const ctx = cv.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  MODES[e.mode](ctx, w, h, time, e, colors(cv), isLive)
}

function pickLive(): Entry | null {
  if (reduce()) return null
  let best: Entry | null = null
  let area = 0
  for (const e of entries) {
    if (!e.anim) continue
    const r = e.cv.getBoundingClientRect()
    const a = Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0)) *
      Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0))
    if (a > area) { area = a; best = e }
  }
  return best
}

function loop(now: number): void {
  raf = requestAnimationFrame(loop)
  if (!live || document.hidden || now - last < PIXELS.fpsIntervalMs) return /* ~30 fps is plenty for a slow drift */
  t += Math.min(0.1, (now - last) / 1000)
  last = now
  draw(live, t, true)
}

/** Re-pick the one live canvas and redraw every still. Cheap; call after layout or theme changes. */
export function refresh(): void {
  live = pickLive()
  for (const e of entries) draw(e, t, e === live)
  if (live && !raf) { last = performance.now(); raf = requestAnimationFrame(loop) }
  if (!live && raf) { cancelAnimationFrame(raf); raf = 0 }
}

const later = () => { clearTimeout(timer); timer = setTimeout(refresh, 120) }

function listen(): void {
  if (listening) return
  listening = true
  addEventListener('scroll', later, { passive: true, capture: true })
  addEventListener('resize', later)
  reduceQuery()?.addEventListener?.('change', refresh)
  document.addEventListener('visibilitychange', later)
}

export function register(cv: HTMLCanvasElement, mode: PxMode, anim: boolean, p: number): () => void {
  listen()
  const e: Entry = { cv, mode, anim, p }
  entries.add(e)
  later()
  draw(e, t, false)
  return () => {
    entries.delete(e)
    if (live === e) live = null
    later()
  }
}

/** For recordings and tests: draw one canvas at an exact time. */
export function drawAt(cv: HTMLCanvasElement, time: number): void {
  for (const e of entries) if (e.cv === cv) draw(e, time, true)
}
