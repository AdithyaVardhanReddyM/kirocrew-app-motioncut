import { useEffect, useRef, useState } from 'react'
import { Art, PaletteArt, StyleArt } from '../art/Art'
import { isHarness, learn, openDraft, projects, styles, type DraftCard, type StyleCard } from '../model/api'
import type { ProjectSummary } from '../model/types'
import { useStartChat, type StartMode } from '../host'
import { Button, Card, Dialog, EmptyState, Icon, Menu, Px, SkeletonCard, StatusLine, type IconName } from '../parts'
import { clock } from './format'
import { SetupCard } from './Setup'

const STARTS: { mode: StartMode; k: string; d: string; icon: IconName }[] = [
  { mode: 'guided', k: 'Guided', d: 'An interview first. Then a brief, a storyboard and a style.', icon: 'route' },
  { mode: 'quick', k: 'Quick', d: 'Paste text, a link or numbers. Get a first cut now.', icon: 'bolt' },
  { mode: 'style', k: 'Learn a style', d: 'Drop in your own video. Save its look as a style.', icon: 'eye' },
]

function Poster({ p }: { p: ProjectSummary }) {
  const [w, h] = p.ratio.split(':').map(Number)
  const [failed, setFailed] = useState(false)
  return (
    <div className="ratio-frame" style={{ aspectRatio: `${w}/${h}`, fontSize: w >= h ? 11 : 9 }}>
      {p.poster && !failed
        ? <img src={p.poster} alt="" loading="lazy" onError={() => setFailed(true)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : <Art art={p.art} />}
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

const kindOf = (s: StyleCard) => (s.builtIn ? 'Built-in' : s.source === 'custom' ? 'Custom' : 'Learned')

/** The sample loop, else the poster still, else a stand-in (a built-in's art or the style's own colours). */
function StyleFace({ s }: { s: StyleCard }) {
  const [failed, setFailed] = useState(false)
  if (s.sample) return <SampleLoop src={s.sample} poster={s.poster} />
  if (s.poster && !failed) return <img src={s.poster} alt="" loading="lazy" onError={() => setFailed(true)} />
  return <StyleArt art={s.art} palette={s.palette} />
}

function StyleTile({ s, busy, onDuplicate, onDelete }: { s: StyleCard; busy: boolean; onDuplicate: () => void; onDelete: () => void }) {
  const items = [{ label: 'Duplicate and tune', onSelect: () => { if (!busy) onDuplicate() } }]
  if (!s.builtIn) items.push({ label: 'Delete', onSelect: onDelete })
  return (
    <article className="style" tabIndex={0} aria-label={`${s.name}, ${kindOf(s).toLowerCase()} style`}>
      <div className="style-menu"><Menu label={`${s.name} actions`} items={items} /></div>
      <div className="sample"><StyleFace s={s} /></div>
      <div className="n">{s.name}<small>{kindOf(s)}</small></div>
    </article>
  )
}

/** One unsaved draft: open it again, or discard it. */
function DraftTile({ d, onOpen, onDiscard }: { d: DraftCard; onOpen: () => void; onDiscard: () => void }) {
  return (
    <div className="style draft-tile">
      <div className="style-menu"><Menu label={`${d.title} actions`} items={[{ label: 'Discard', onSelect: onDiscard }]} /></div>
      <button type="button" className="draft-open" onClick={onOpen} aria-label={`Resume ${d.title}`}>
        <div className="sample">{d.palette.bg ? <PaletteArt palette={d.palette} /> : <Art />}</div>
        <div className="n"><span className="trunc">{d.title}</span><small>{d.measuring ? 'Measuring' : d.hasVideo ? 'From a video' : 'Unsaved'}</small></div>
      </button>
    </div>
  )
}

/** Reopen the draft that was open when Motioncut was left, once per page load. */
let reopened = false

export function Home({ onOpen, onSettings, onLearn, theme }: {
  onOpen: (id: string) => void
  theme: 'light' | 'dark'
  onSettings: () => void
  /** Open Learn a style: the drop screen, or a draft by id. */
  onLearn: (draft?: string) => void
}) {
  const [list, setList] = useState<ProjectSummary[] | null>(null)
  const [styleList, setStyleList] = useState<StyleCard[]>([])
  const [drafts, setDrafts] = useState<DraftCard[]>([])
  const [styleBusy, setStyleBusy] = useState(false)
  const [styleError, setStyleError] = useState('')
  const [styleDone, setStyleDone] = useState('')
  const [doomedStyle, setDoomedStyle] = useState<StyleCard | null>(null)
  const [doomedDraft, setDoomedDraft] = useState<DraftCard | null>(null)
  /** New style asks which style to start from: a draft is always a copy of one. */
  const [picking, setPicking] = useState(false)
  const [demo, setDemo] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const [doomed, setDoomed] = useState<ProjectSummary | null>(null)
  const [deleting, setDeleting] = useState(false)
  const start = useStartChat()

  useEffect(() => {
    let alive = true
    projects.list().then(
      (a) => { if (alive) { setList(a.data); setDemo(a.demo) } },
      (e) => { if (alive) { setList([]); setError((e as Error).message) } },
    )
    styles.list().then((a) => alive && setStyleList(a.data), () => undefined)
    learn.drafts().then((list) => {
      if (!alive) return
      setDrafts(list)
      const last = openDraft.get()
      if (last && !list.some((x) => x.id === last)) openDraft.set('')
      if (last && !reopened && list.some((x) => x.id === last)) {
        reopened = true
        onLearn(last)
      }
      reopened = true
    }, () => undefined)
    return () => { alive = false }
  }, [])

  const go = (mode: StartMode, title: string) => {
    if (mode === 'style') return onLearn()
    start(mode, title).catch((e) => setError((e as Error).message))
  }
  const closeDelete = () => { if (!deleting) setDoomed(null) }
  const remove = () => {
    if (!doomed) return
    const p = doomed
    setDeleting(true)
    projects.remove(p.id).then(
      (r) => {
        setList((l) => l && l.filter((x) => x.id !== p.id))
        setError('')
        setDone(`Deleted “${p.title}”. Its folder stays in Motioncut's deleted-projects folder for ${r.days} days.`)
      },
      (e) => { setDone(''); setError((e as Error).message) },
    ).finally(() => { setDeleting(false); setDoomed(null) })
  }
  /** New style (no base) or Duplicate (a base style): a draft, then its screen. */
  const draft = (from?: string, title?: string) => {
    if (styleBusy) return
    setStyleBusy(true)
    setStyleError('')
    setStyleDone('')
    learn.create(from, title).then((v) => onLearn(v.draft.id), (e) => { setStyleError((e as Error).message); setStyleBusy(false) })
  }
  const closeStyleDelete = () => { if (!styleBusy) { setDoomedStyle(null); setDoomedDraft(null) } }
  const removeStyle = () => {
    const s = doomedStyle
    if (!s) return
    setStyleBusy(true)
    learn.deleteStyle(s.id).then(
      () => { setStyleList((l) => l.filter((x) => x.id !== s.id)); setStyleError(''); setStyleDone(`Deleted the style “${s.name}”.`) },
      (e) => { setStyleDone(''); setStyleError((e as Error).message) },
    ).finally(() => { setStyleBusy(false); setDoomedStyle(null) })
  }
  const discardDraft = () => {
    const d = doomedDraft
    if (!d) return
    setStyleBusy(true)
    learn.discard(d.id).then(
      () => {
        setDrafts((l) => l.filter((x) => x.id !== d.id))
        if (openDraft.get() === d.id) openDraft.set('')
        setStyleError('')
        setStyleDone(`Discarded the draft “${d.title}”.`)
      },
      (e) => { setStyleDone(''); setStyleError((e as Error).message) },
    ).finally(() => { setStyleBusy(false); setDoomedDraft(null) })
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
      <StatusLine text={done} />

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
            <div key={p.id} className="proj-wrap">
              <Card onOpen={() => onOpen(p.id)} poster={<Poster p={p} />} title={p.title}
                meta={<><span className="mono">{clock(p.length)}</span><span>{p.ratio}</span><span>{p.style}</span></>}
                foot={p.lastRender} />
              {(!demo || isHarness()) && (
                <div className="proj-menu"><Menu label={`${p.title} actions`} items={[{ label: 'Delete', onSelect: () => setDoomed(p) }]} /></div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="sec-head">
        <h2 className="h2">Styles</h2>
        <span className="faint small">Each one plays a 5 s sample</span>
        <Button icon="plus" disabled={styleBusy} onClick={() => (styleList.length ? setPicking(true) : draft())}>New style</Button>
      </div>
      <StatusLine text={styleError} problem />
      <StatusLine text={styleDone} />
      {drafts.length > 0 && (
        <section className="drafts" aria-labelledby="mc-drafts-title">
          <h3 className="label" id="mc-drafts-title">Style drafts, not saved yet</h3>
          <div className="grid-style">
            {drafts.map((d) => <DraftTile key={d.id} d={d} onOpen={() => onLearn(d.id)} onDiscard={() => setDoomedDraft(d)} />)}
          </div>
        </section>
      )}
      <div className="grid-style">
        {styleList.map((s) => (
          <StyleTile key={s.id} s={s} busy={styleBusy} onDuplicate={() => draft(s.id, `${s.name} copy`)} onDelete={() => setDoomedStyle(s)} />
        ))}
      </div>

      <Dialog open={picking} wide title="Start a new style from" theme={theme} onClose={() => setPicking(false)}
        footer={<Button onClick={() => setPicking(false)}>Cancel</Button>}>
        <p className="muted">Pick the look closest to what you want. You can change its colours, type and motion next, or describe the look to the stylist in chat.</p>
        <div className="pick-style">
          {styleList.map((s) => (
            <button key={s.id} type="button" className="style pick-tile" disabled={styleBusy}
              onClick={() => { setPicking(false); draft(s.id, 'New style') }}>
              <div className="sample"><StyleFace s={s} /></div>
              <div className="n"><span className="trunc">{s.name}</span><small>{kindOf(s)}</small></div>
            </button>
          ))}
        </div>
      </Dialog>
      <Dialog open={doomed !== null} title={`Delete “${doomed?.title ?? ''}”?`} theme={theme} onClose={closeDelete}
        footer={<><Button onClick={closeDelete} disabled={deleting}>Cancel</Button><Button kind="primary" onClick={remove} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete'}</Button></>}>
        <p className="muted">It leaves your projects now. Its folder, renders included, is kept for 30 days in Motioncut's deleted-projects folder, then cleared. Its chat stays.</p>
      </Dialog>
      <Dialog open={doomedStyle !== null} title={`Delete the style “${doomedStyle?.name ?? ''}”?`} theme={theme} onClose={closeStyleDelete}
        footer={<><Button onClick={closeStyleDelete} disabled={styleBusy}>Cancel</Button><Button kind="primary" onClick={removeStyle} disabled={styleBusy}>{styleBusy ? 'Deleting…' : 'Delete'}</Button></>}>
        <p className="muted">It is deleted from this Mac now, with its stills and any video kept with it. This cannot be undone. Videos already made in it keep their look.</p>
      </Dialog>
      <Dialog open={doomedDraft !== null} title={`Discard “${doomedDraft?.title ?? ''}”?`} theme={theme} onClose={closeStyleDelete}
        footer={<><Button onClick={closeStyleDelete} disabled={styleBusy}>Keep it</Button><Button kind="primary" onClick={discardDraft} disabled={styleBusy}>{styleBusy ? 'Discarding…' : 'Discard'}</Button></>}>
        <p className="muted">{doomedDraft?.hasVideo
          ? 'The draft and the copy of its video are deleted from this Mac now. This cannot be undone. The video file you dropped is not touched.'
          : 'The draft is deleted from this Mac now. This cannot be undone.'}</p>
      </Dialog>
    </>
  )
}
