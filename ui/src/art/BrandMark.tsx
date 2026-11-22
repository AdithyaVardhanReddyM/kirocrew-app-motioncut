import { useId } from 'react'

/** The dissolving pixels (x, y, colour), copied from the icon source. */
const CELLS: [number, number, string][] = [
  [103.9, 95.4, '#ffffff'], [85.3, 95.4, '#dcc8ff'], [48.3, 95.4, '#b892ff'], [11.2, 95.4, '#b892ff'], [103.9, 113.9, '#ffffff'], [66.8, 113.9, '#dcc8ff'], [103.9, 132.5, '#ffffff'], [85.3, 132.5, '#dcc8ff'], [48.3, 132.5, '#b892ff'],
  [103.9, 163.0, '#ffffff'], [66.8, 163.0, '#dcc8ff'], [103.9, 181.5, '#ffffff'], [85.3, 181.5, '#dcc8ff'], [48.3, 181.5, '#b892ff'], [11.2, 181.5, '#b892ff'], [103.9, 200.1, '#ffffff'], [66.8, 200.1, '#dcc8ff'],
  [103.9, 230.6, '#ffffff'], [85.3, 230.6, '#dcc8ff'], [48.3, 230.6, '#b892ff'], [103.9, 249.1, '#ffffff'], [66.8, 249.1, '#dcc8ff'], [103.9, 267.7, '#ffffff'], [85.3, 267.7, '#dcc8ff'], [48.3, 267.7, '#b892ff'], [11.2, 267.7, '#b892ff'],
  [103.9, 298.2, '#ffffff'], [66.8, 298.2, '#dcc8ff'], [103.9, 316.7, '#ffffff'], [85.3, 316.7, '#dcc8ff'], [48.3, 316.7, '#b892ff'], [103.9, 335.3, '#ffffff'], [66.8, 335.3, '#dcc8ff'],
  [103.9, 365.8, '#ffffff'], [85.3, 365.8, '#dcc8ff'], [48.3, 365.8, '#b892ff'], [11.2, 365.8, '#b892ff'], [103.9, 384.3, '#ffffff'], [66.8, 384.3, '#dcc8ff'], [103.9, 402.9, '#ffffff'], [85.3, 402.9, '#dcc8ff'], [48.3, 402.9, '#b892ff'],
]

/**
 * The app icon's mark (assets/icon-source/icon.svg), drawn inline for the page's
 * brand spot: the dissolving film strip, the playhead and the play shape. The
 * icon's own colours are kept, like any logo.
 */
export function BrandMark({ className = 'brand' }: { className?: string }) {
  const id = useId().replace(/:/g, '')
  const m = `mcm${id}`, t = `mct${id}`
  const tri = <polygon points="132,104 132,408 402,256.0" fill="white" stroke="white" strokeWidth="26" strokeLinejoin="round" />
  const strips: [number, number, number, string][] = [
    [92, 93.0, 178, '#ffffff'], [92, 160.6, 178, '#ffffff'], [214, 160.6, 56, '#dcc8ff'], [211, 160.6, 6, '#9046ff'],
    [92, 228.2, 178, '#ffffff'], [92, 295.8, 178, '#ffffff'], [188, 295.8, 82, '#ffffff'], [185, 295.8, 6, '#9046ff'],
    [92, 363.4, 178, '#ffffff'],
  ]
  return (
    <svg className={className} viewBox="0 0 512 512" role="img" aria-label="Motioncut">
      <defs>
        <clipPath id={`r${id}`}><rect width="512" height="512" rx="112" /></clipPath>
        <mask id={m} maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512">
          <rect width="512" height="512" fill="black" />{tri}<rect x="270" y="0" width="512" height="512" fill="black" />
        </mask>
        <mask id={t} maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512">
          <rect width="512" height="512" fill="black" />{tri}<rect x="0" y="0" width="270" height="512" fill="black" />
        </mask>
      </defs>
      <g clipPath={`url(#r${id})`}>
        <rect width="512" height="512" fill="#9046ff" />
        <g transform="translate(264 270) scale(0.9) translate(-256 -256)">
          <g mask={`url(#${m})`}>
            {strips.map(([x, y, w, f], i) => <rect key={i} x={x} y={y} width={w} height="55.6" fill={f} />)}
          </g>
          {CELLS.map(([x, y, f], i) => <rect key={i} x={x} y={y} width="13.7" height="13.7" rx="3.7" fill={f} />)}
          <g transform="translate(30 0)"><g mask={`url(#${t})`}><rect width="512" height="512" fill="#2a0e6e" /></g></g>
          <line x1="285.0" y1="78" x2="285.0" y2="426" stroke="#2a0e6e" strokeWidth="7" strokeLinecap="round" />
          <path d="M264.0 42 h42 a8 8 0 0 1 8 8 v11 a8 8 0 0 1 -3 6.2 l-21 17 a8 8 0 0 1 -10 0 l-21 -17 a8 8 0 0 1 -3 -6.2 v-11 a8 8 0 0 1 8 -8 z" fill="#2a0e6e" />
        </g>
      </g>
    </svg>
  )
}
