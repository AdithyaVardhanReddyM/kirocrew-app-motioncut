import { useEffect, useState } from 'react'
import { BrandMark } from './art/BrandMark'
import { Editor } from './editor/Editor'
import { LearnDraft, LearnDrop } from './learn/Learn'
import { Home } from './pages/Home'
import { Settings } from './pages/Settings'
import { Button, StatusLine } from './parts'
import { refresh } from './px/pixels'
import { ensureStyles, useMcTheme } from './theme/useMcTheme'

type View =
  | { name: 'home' }
  | { name: 'editor'; id: string }
  | { name: 'settings' }
  | { name: 'learn'; draft?: string }

function initialView(): View {
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams()
  const id = q.get('project')
  if (id) return { name: 'editor', id }
  if (q.get('draft')) return { name: 'learn', draft: q.get('draft')! }
  if (q.get('view') === 'settings') return { name: 'settings' }
  if (q.get('view') === 'learn') return { name: 'learn' }
  return { name: 'home' }
}

/** Page root: the app's own CSS, the host theme, and Home, Editor, Settings, Learn a style. */
export default function App() {
  ensureStyles()
  const mode = useMcTheme()
  const [view, setView] = useState<View>(initialView)
  const [saved, setSaved] = useState('')
  const home = () => setView({ name: 'home' })

  // Pixel canvases read their shades from CSS; redraw after a theme or view change.
  useEffect(() => { requestAnimationFrame(refresh) }, [mode, view])

  // The editor and a style draft are work screens: their own top bar names them, so the brand header steps aside.
  const work = view.name === 'editor' || (view.name === 'learn' && !!view.draft)

  return (
    <div className="mc" data-theme={mode}>
      <main className={`page${view.name === 'home' ? ' page-home' : ''}${work ? ' page-work' : ''}`}>
        {!work && <header className="page-head">
          <BrandMark />
          <div>
            <h1>Motioncut</h1>
            <p>Explainer and infographic videos, made in chat, fixed by hand.</p>
          </div>
          {view.name === 'home' && (
            <Button icon="wave" className="head-act" onClick={() => setView({ name: 'settings' })}>Voice and music</Button>
          )}
        </header>}
        {saved && view.name === 'home' && <StatusLine text={`Saved “${saved}”. It is in Styles below.`} />}
        {view.name === 'home' && (
          <Home theme={mode} onOpen={(id) => setView({ name: 'editor', id })} onSettings={() => setView({ name: 'settings' })}
            onLearn={(draft) => { setSaved(''); setView({ name: 'learn', draft }) }} />
        )}
        {view.name === 'editor' && <Editor id={view.id} onBack={home} />}
        {view.name === 'settings' && <Settings onBack={home} />}
        {view.name === 'learn' && !view.draft && <LearnDrop onBack={home} onDraft={(draft) => setView({ name: 'learn', draft })} />}
        {view.name === 'learn' && view.draft && (
          <LearnDraft key={view.draft} id={view.draft} theme={mode} onBack={home} onSaved={(n) => { setSaved(n); home() }} />
        )}
      </main>
    </div>
  )
}
