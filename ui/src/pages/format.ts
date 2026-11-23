/** 48 → "0:48", 130 → "2:10". */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Minutes and the seconds left, rounded to hundredths first so 59.996 is 1:00.00, not 0:60.00. */
function split(seconds: number): [number, string] {
  const cs = Math.round(Math.max(0, Number.isFinite(seconds) ? seconds : 0) * 100)
  const m = Math.floor(cs / 6000)
  return [m, ((cs - m * 6000) / 100).toFixed(2).padStart(5, '0')]
}

/** 14.2 → "00:14.20" (transport). */
export function timecode(seconds: number): string {
  const [m, s] = split(seconds)
  return `${String(m).padStart(2, '0')}:${s}`
}

/** 13.4 → "0:13.40" (notes, timing). */
export function stamp(seconds: number): string {
  const [m, s] = split(seconds)
  return `${m}:${s}`
}
