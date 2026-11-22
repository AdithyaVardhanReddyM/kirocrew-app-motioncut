import { useEffect, useState } from 'react'
import { BrandMark } from './art/BrandMark'
import { Editor } from './editor/Editor'
import { Home } from './pages/Home'
import { refresh } from './px/pixels'
import { ensureStyles, useMcTheme } from './theme/useMcTheme'

type View = { name: 'home' } | { name: 'editor'; id: string }

function initialView(): View {
  const id = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('project') : null
  return id ? { name: 'editor', id } : { name: 'home' }
}

/** Page root: the app's own CSS, the host theme, and Home ↔ Editor. */
export default function App({ onSettings }: { onSettings?: () => void }) {
  ensureStyles()
  const mode = useMcTheme()
  const [view, setView] = useState<View>(initialView)

  // Pixel canvases read their shades from CSS; redraw after a theme or view change.
  useEffect(() => { requestAnimationFrame(refresh) }, [mode, view])

  return (
    <div className="mc" data-theme={mode}>
      <main className="page">
        <header className="page-head">
          <BrandMark />
          <div>
            <h1>Motioncut</h1>
            <p>Explainer and infographic videos, made in chat, fixed by hand.</p>
          </div>
        </header>
        {view.name === 'home'
          ? <Home onOpen={(id) => setView({ name: 'editor', id })} onSettings={onSettings ?? (() => undefined)} />
          : <Editor id={view.id} onBack={() => setView({ name: 'home' })} />}
      </main>
    </div>
  )
}
