import { useEffect, useRef, useState } from 'react'
import { Art, StyleArt } from '../art/Art'
import { isHarness, learn, projects, styles } from '../model/api'
import type { ProjectSummary, StyleSummary } from '../model/types'
import { useStartChat, type StartMode } from '../host'
import { Button, Card, EmptyState, Icon, Menu, Px, SkeletonCard, StatusLine, type IconName } from '../parts'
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

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** A style's 5 s loop: plays on its own while on screen; with reduced motion, only on hover. */
function SampleLoop({ src, poster }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v || reducedMotion() || typeof IntersectionObserver !== 'function') return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) void v.play().catch(() => undefined); else v.pause() }, { threshold: 0.25 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  const hover = reducedMotion()
  return (
    <video ref={ref} src={src} poster={poster} muted loop playsInline preload="auto" aria-hidden="true"
      onMouseEnter={hover ? (e) => void e.currentTarget.play().catch(() => undefined) : undefined}
      onMouseLeave={hover ? (e) => e.currentTarget.pause() : undefined} />
  )
}

function StyleTile({ s, onDuplicate }: { s: StyleSummary; onDuplicate: () => void }) {
  return (
    <article className="style" tabIndex={0} aria-label={`${s.name}, ${s.builtIn ? 'built-in' : 'learned'} style`}>
      <div className="style-menu"><Menu label={`${s.name} actions`} items={[{ label: 'Duplicate and tune', onSelect: onDuplicate }]} /></div>
      <div className="sample">
        {s.sample ? <SampleLoop src={s.sample} poster={s.poster} /> : <StyleArt art={s.art} />}
      </div>
      <div className="n">{s.name}<small>{s.builtIn ? 'Built-in' : 'Learned'}</small></div>
    </article>
  )
}

export function Home({ onOpen, onSettings, onLearn }: {
  onOpen: (id: string) => void
  onSettings: () => void
  /** Open Learn a style: the drop screen, or a draft by id. */
  onLearn: (draft?: string) => void
}) {
  const [list, setList] = useState<ProjectSummary[] | null>(null)
  const [styleList, setStyleList] = useState<StyleSummary[]>([])
  const [demo, setDemo] = useState(false)
  const [error, setError] = useState('')
  const start = useStartChat()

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
    if (mode === 'style') return onLearn()
    start(mode, title).catch((e) => setError((e as Error).message))
  }
  /** New style (no base) or Duplicate (a base style): a draft, then its screen. */
  const draft = (from?: string, title?: string) => {
    learn.create(from, title).then((v) => onLearn(v.draft.id), (e) => setError((e as Error).message))
  }

  return (
    <>
      <SetupCard onSettings={onSettings} />

      <section className="hero" aria-labelledby="mc-start-title">
        <Px mode="hero" anim />
        <div className="hero-txt">
          <h2 className="hero-t" id="mc-start-title">Start a video</h2>
          <p className="hero-d">Pick a way in. A chat opens, and the video builds here as you talk.</p>
        </div>
        <div className="start">
          {STARTS.map((s) => (
            <button key={s.mode} type="button" onClick={() => go(s.mode, s.k)}>
              <span className="ic"><Icon name={s.icon} /></span>
              <span className="txt"><span className="k">{s.k}</span><span className="d">{s.d}</span></span>
              <span className="go" aria-hidden="true"><Icon name="fwd" /></span>
            </button>
          ))}
        </div>
      </section>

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
          <EmptyState title="No videos yet" text="Your projects show up here. Guided is the easiest way to make the first one."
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
        <span className="faint small">Each one plays a 5 s sample</span>
        <Button icon="plus" onClick={() => draft()}>New style</Button>
      </div>
      <div className="grid-style">
        {styleList.map((s) => <StyleTile key={s.id} s={s} onDuplicate={() => draft(s.id, `${s.name} copy`)} />)}
      </div>
    </>
  )
}
