import { useEffect, useState } from 'react'
import { Art, StyleArt } from '../art/Art'
import { isHarness, projects, styles } from '../model/api'
import type { ProjectSummary, StyleSummary } from '../model/types'
import { useStartChat, type StartMode } from '../host'
import { Button, Card, EmptyState, Icon, Px, SkeletonCard, StatusLine, type IconName } from '../parts'
import { clock } from './format'
import { SetupCard } from './Setup'

const STARTS: { mode: StartMode; k: string; d: string; icon: IconName }[] = [
  { mode: 'guided', k: 'Guided', d: 'An interview first. Then a brief, a storyboard and a style.', icon: 'route' },
  { mode: 'quick', k: 'Quick', d: 'Paste text, a link or numbers. Get a first cut now.', icon: 'bolt' },
  { mode: 'style', k: 'Learn a style', d: 'Drop in your own video. Save its look as a style.', icon: 'eye' },
]

function Poster({ p }: { p: ProjectSummary }) {
  const [w, h] = p.ratio.split(':').map(Number)
  return (
    <div className="ratio-frame" style={{ aspectRatio: `${w}/${h}`, fontSize: w >= h ? 11 : 9 }}>
      {p.poster ? <img src={p.poster} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Art art={p.art} />}
    </div>
  )
}

function StyleTile({ s }: { s: StyleSummary }) {
  return (
    <article className="style" tabIndex={0} aria-label={`${s.name}, ${s.builtIn ? 'built-in' : 'learned'} style`}>
      <div className="sample">
        {s.sample
          ? <video src={s.sample} muted loop playsInline preload="metadata" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onMouseEnter={(e) => void e.currentTarget.play().catch(() => undefined)}
              onMouseLeave={(e) => e.currentTarget.pause()} />
          : <StyleArt art={s.art} />}
      </div>
      <div className="n">{s.name}<small>{s.builtIn ? 'Built-in' : 'Learned'}</small></div>
    </article>
  )
}

export function Home({ onOpen, onSettings }: { onOpen: (id: string) => void; onSettings: () => void }) {
  const [list, setList] = useState<ProjectSummary[] | null>(null)
  const [styleList, setStyleList] = useState<StyleSummary[]>([])
  const [demo, setDemo] = useState(false)
  const [error, setError] = useState('')
  const start = useStartChat(demo)

  useEffect(() => {
    let alive = true
    projects.list().then(
      (a) => { if (alive) { setList(a.data); setDemo(a.demo) } },
      (e) => { if (alive) { setList([]); setError((e as Error).message) } },
    )
    styles.list().then((a) => alive && setStyleList(a.data), () => undefined)
    return () => { alive = false }
  }, [])

  const go = (mode: StartMode, title: string) => {
    start(mode, title).catch((e) => setError((e as Error).message))
  }

  return (
    <>
      <SetupCard onSettings={onSettings} />

      <div className="hero">
        <Px mode="hero" anim />
        <div className="hero-txt">
          <h2 className="hero-t">Start a video</h2>
          <p className="hero-d">Describe it in chat. Watch it build here.</p>
        </div>
      </div>
      <div className="start">
        {STARTS.map((s) => (
          <button key={s.mode} type="button" onClick={() => go(s.mode, s.k)}>
            <span className="ic"><Icon name={s.icon} /></span>
            <span className="txt"><span className="k">{s.k}</span><span className="d">{s.d}</span></span>
          </button>
        ))}
      </div>

      <StatusLine text={error} problem />

      <div className="sec-head">
        <h2 className="h2">Projects</h2>
        {list && list.length > 0 && <span className="faint small">{list.length}</span>}
        {demo && !isHarness() && <span className="faint small">Sample projects</span>}
      </div>
      {list === null ? (
        <div className="skel-grid" aria-label="Loading projects" aria-busy="true"><SkeletonCard /><SkeletonCard /><SkeletonCard /></div>
      ) : list.length === 0 ? (
        <div className="states">
          <EmptyState title="No videos yet" text="Start with Guided. Your first project shows up here."
            action={<Button kind="primary" icon="route" onClick={() => go('guided', 'Guided')}>Start with Guided</Button>} />
        </div>
      ) : (
        <div className="grid-proj">
          {list.map((p) => (
            <Card key={p.id} onOpen={() => onOpen(p.id)} poster={<Poster p={p} />} title={p.title}
              meta={<><span className="mono">{clock(p.length)}</span><span>{p.ratio}</span><span>{p.style}</span></>}
              foot={p.lastRender} />
          ))}
        </div>
      )}

      <div className="sec-head">
        <h2 className="h2">Styles</h2>
        <span className="faint small">Hover to play</span>
        <Button icon="plus" onClick={() => go('style', 'New style')}>New style</Button>
      </div>
      <div className="grid-style">
        {styleList.map((s) => <StyleTile key={s.id} s={s} />)}
      </div>
    </>
  )
}
