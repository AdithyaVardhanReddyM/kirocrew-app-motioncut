/**
 * Local harness: the page inside a mock host frame, on stand-in data.
 *   ?s=home|editor|setup|parts|panel   ?t=light|dark
 *   ?setup=busy|ready                   ?projects=empty
 *   editor: ?render=running  ?agent=busy  (files and player are real, see vite.harness.config.ts)
 *   ?s=settings (?key=saved|refused)    ?s=learn (?measure=running)   ?s=drop   ?s=panel (?chat=empty)
 */

import { createRoot } from 'react-dom/client'
import App from '../src/App'
import Parts from '../src/dev/Parts'
import Panel from '../src/panel/index'
import { setFakeProjects, setFakeRoute, setFakeSetup, useFakeData } from '../src/model/api'
import { fakeRoutes } from './fakeMore'
import { FAKE_SETUP_BUSY, FAKE_SETUP_READY } from '../src/model/fake'
import { BrandMark } from '../src/art/BrandMark'
import { ReadyLine, SetupCard } from '../src/pages/Setup'
import { ensureStyles, useMcTheme } from '../src/theme/useMcTheme'

const q = new URLSearchParams(location.search)
const screen = q.get('s') ?? 'home'
useFakeData(true)
setFakeRoute(fakeRoutes)
setFakeSetup(q.get('setup') === 'busy' || screen === 'setup' ? FAKE_SETUP_BUSY : FAKE_SETUP_READY)
if (q.get('projects') === 'empty') setFakeProjects([])
if (screen === 'editor' && !q.get('project')) history.replaceState(null, '', `${location.pathname}?${q}&project=week`)
if (screen === 'learn' && !q.get('draft')) history.replaceState(null, '', `${location.pathname}?${q}&draft=draft-kt`)
if (screen === 'settings') history.replaceState(null, '', `${location.pathname}?${q}&view=settings`)
if (screen === 'drop') history.replaceState(null, '', `${location.pathname}?${q}&view=learn`)
document.body.dataset.t = q.get('t') === 'dark' ? 'dark' : 'light'

/** The lab's Setup screen: the card while installing, then the collapsed line. */
function SetupScreen() {
  ensureStyles()
  const mode = useMcTheme()
  return (
    <div className="mc" data-theme={mode}>
      <main className="page">
        <header className="page-head"><BrandMark /><div><h1>Motioncut</h1><p>Explainer and infographic videos, made in chat, fixed by hand.</p></div></header>
        <SetupCard onSettings={() => undefined} />
        <ReadyLine text={FAKE_SETUP_READY.readyLine} onDetails={() => undefined} />
      </main>
    </div>
  )
}

const body =
  screen === 'parts' ? <Parts /> : screen === 'panel' ? <div style={{ width: 360 }}><Panel /></div> : screen === 'setup' ? <SetupScreen /> : <App />

createRoot(document.getElementById('root')!).render(
  <div className="host">
    <nav className="host-nav" aria-label="Kiro Crew (mock)"><i /><b /><b /><b /><b /></nav>
    <div className="host-main">{body}</div>
  </div>,
)
