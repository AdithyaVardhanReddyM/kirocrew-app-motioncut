import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type ReactNode } from 'react'
import { editor, fileUrl } from '../model/api'
import type { ProjectFile, ProjectFiles } from '../model/types'
import { Button, Icon, Panel, Segmented, StatusLine, type IconName } from '../parts'
import { clock } from '../pages/format'
import { bytes } from './layout'

type View = 'folders' | 'media'

const MEDIA = new Set<ProjectFile['kind']>(['image', 'video', 'audio'])
const ICON: Partial<Record<ProjectFile['kind'], IconName>> = { image: 'image', video: 'film', audio: 'music', font: 'font' }
const LABEL: Record<string, string> = { assets: 'assets', audio: 'audio', compositions: 'scenes', renders: 'renders' }

/** Folders as a tree: each folder's own files and the folders inside it. */
interface Folder {
  path: string
  name: string
  folders: Folder[]
  files: ProjectFile[]
  /** Files at any depth below. */
  count: number
}

export function tree(data: ProjectFiles): Folder[] {
  const nodes = new Map<string, Folder>()
  const node = (path: string): Folder => {
    let n = nodes.get(path)
    if (!n) {
      n = { path, name: path.split('/').pop() ?? path, folders: [], files: [], count: 0 }
      nodes.set(path, n)
      const parent = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : ''
      if (parent) node(parent).folders.push(n)
    }
    return n
  }
  for (const f of data.folders) node(f)
  for (const f of data.files) {
    const dir = f.path.slice(0, f.path.lastIndexOf('/'))
    if (!dir) continue
    node(dir).files.push(f)
    for (let d = dir; d; d = d.includes('/') ? d.slice(0, d.lastIndexOf('/')) : '') node(d).count++
  }
  return data.folders.filter((f) => !f.includes('/')).map((f) => nodes.get(f)!).filter(Boolean)
}

/** The chat line that hands a file to the agent. */
export function askLine(f: ProjectFile): string {
  const what = f.kind === 'video' ? 'clip' : f.kind === 'audio' ? 'sound' : f.kind === 'image' ? 'picture' : 'file'
  return `Use the ${what} ${f.path} in the video: `
}

/**
 * The Files panel: what is in the project folder, as the agent sees it. Pictures,
 * clips and sounds added here land in `assets/`, where `project_read` lists them for
 * the agent; "Use in video" opens the project's chat with the file's path.
 */
export function Files({ id, head, version, onUse }: {
  id: string
  /** The Scenes / Files switch. */
  head: ReactNode
  /** Bumped when the project changed on disk; the list is read again. */
  version: number
  onUse: (message: string) => void
}) {
  const [data, setData] = useState<ProjectFiles | null>(null)
  const [problem, setProblem] = useState('')
  const [view, setView] = useState<View>('folders')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<Record<string, boolean>>({ assets: true })
  const [sel, setSel] = useState('')
  const [folder, setFolder] = useState('assets')
  const [busy, setBusy] = useState('')
  const [note, setNote] = useState<{ text: string; problem: boolean } | null>(null)
  const [over, setOver] = useState(false)
  const [sure, setSure] = useState('')
  const [lengths, setLengths] = useState<Record<string, number>>({})
  const input = useRef<HTMLInputElement>(null)

  const load = useCallback(() => editor.files(id).then((d) => { setData(d); setProblem('') }, (e: unknown) => setProblem(e instanceof Error ? e.message : String(e))), [id])
  useEffect(() => { void load() }, [load, version])

  const add = async (list: FileList | File[] | null) => {
    const files = Array.from(list ?? [])
    if (!files.length || busy) return
    const max = data?.upload.maxBytes ?? Infinity
    const big = files.find((f) => f.size > max)
    if (big) { setNote({ text: `${big.name} is over ${bytes(max)}.`, problem: true }); return }
    setBusy(files.length === 1 ? `Adding ${files[0].name}` : `Adding ${files.length} files`)
    setNote(null)
    try {
      const a = await editor.addFiles(id, files, folder)
      await load()
      const first = a.added[0]
      if (first) {
        setSel(first.path)
        setOpen((o) => ({ ...o, [first.path.slice(0, first.path.lastIndexOf('/'))]: true, assets: true }))
      }
      setNote({ text: `${a.added.length === 1 ? `Added ${a.added[0].path}` : `Added ${a.added.length} files to ${folder}/`}. The agent sees it in assets.`, problem: false })
    } catch (e) {
      setNote({ text: e instanceof Error ? e.message : String(e), problem: true })
    } finally {
      setBusy('')
      if (input.current) input.current.value = ''
    }
  }

  const remove = async (f: ProjectFile) => {
    if (sure !== f.path) { setSure(f.path); return }
    setSure('')
    try {
      await editor.removeFile(id, f.path)
      setSel('')
      setNote({ text: `Removed ${f.path}.`, problem: false })
      await load()
    } catch (e) {
      setNote({ text: e instanceof Error ? e.message : String(e), problem: true })
    }
  }

  const drop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    if (e.dataTransfer.files?.length) void add(e.dataTransfer.files)
  }

  const roots = useMemo(() => (data ? tree(data) : []), [data])
  const needle = q.trim().toLowerCase()
  const match = (f: ProjectFile) => !needle || f.path.toLowerCase().includes(needle)
  const media = useMemo(() => (data?.files ?? []).filter((f) => MEDIA.has(f.kind) && !f.path.startsWith('renders/') || f.path.startsWith('renders/') && f.kind === 'video'), [data])
  const total = data?.files.length ?? 0
  const picked = data?.files.find((f) => f.path === sel) ?? null

  const row = (f: ProjectFile, depth: number) => (
    <li key={f.path}>
      <button type="button" className={`f-row${sel === f.path ? ' sel' : ''}`} style={{ paddingLeft: 8 + depth * 14 }}
        aria-pressed={sel === f.path} title={f.path}
        onClick={() => { setSel(sel === f.path ? '' : f.path); setSure('') }}
        draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', f.path); e.dataTransfer.effectAllowed = 'copy' }}>
        <Thumb id={id} f={f} onLength={(s) => setLengths((m) => (m[f.path] === s ? m : { ...m, [f.path]: s }))} />
        <span className="trunc f-name">{f.name}</span>
        <span className="f-meta mono">{lengths[f.path] ? clock(lengths[f.path]) : bytes(f.size)}</span>
      </button>
    </li>
  )

  const folderRow = (n: Folder, depth: number): ReactNode => {
    const files = n.files.filter(match)
    const kids = n.folders.map((c) => ({ c, show: !needle || c.count > 0 }))
    const isOpen = !!needle || !!open[n.path]
    if (needle && !files.length && !kids.some((k) => k.show && k.c.count)) return null
    const assets = n.path === 'assets' || n.path.startsWith('assets/')
    return (
      <li key={n.path}>
        <button type="button" className={`f-row f-dir${assets && folder === n.path ? ' target' : ''}`} style={{ paddingLeft: 4 + depth * 14 }}
          aria-expanded={isOpen}
          onClick={() => { setOpen((o) => ({ ...o, [n.path]: !o[n.path] })); if (assets) setFolder(n.path) }}>
          <span className={`f-chev${isOpen ? ' open' : ''}`}><Icon name="fwd" /></span>
          <Icon name="folder" />
          <span className="trunc f-name">{depth ? n.name : LABEL[n.name] ?? n.name}</span>
          <span className="f-meta mono">{n.count}</span>
        </button>
        {isOpen && (
          <ul>
            {n.folders.map((c) => folderRow(c, depth + 1))}
            {files.map((f) => row(f, depth + 1))}
            {!n.folders.length && !n.files.length && assets && (
              <li className="f-empty faint micro" style={{ paddingLeft: 26 + depth * 14 }}>Drop pictures, clips or sounds here</li>
            )}
          </ul>
        )}
      </li>
    )
  }

  return (
    <Panel as="aside" className={`scenes files${over ? ' drop' : ''}`} aria-label="Files"
      onDragOver={(e: DragEvent) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setOver(true) } }}
      onDragLeave={(e: DragEvent) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false) }}
      onDrop={drop}>
      {head}
      <div className="f-bar">
        <label className="f-search">
          <Icon name="search" />
          <input type="search" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search files" />
        </label>
        <Button kind="primary" icon="plus" aria-label={`Add files to ${folder}/`} title={`Add files to ${folder}/`}
          disabled={!!busy} onClick={() => input.current?.click()} />
        <input ref={input} type="file" multiple hidden accept={data?.upload.types.join(',')}
          onChange={(e) => void add(e.currentTarget.files)} />
      </div>
      <div className="row f-head">
        <span className="small">This project <span className="faint">{total}</span></span>
        <span className="grow" />
        <Segmented label="Show" value={view} onChange={setView} options={[{ value: 'folders', label: 'Folders' }, { value: 'media', label: 'All media' }]} />
      </div>
      {busy && <StatusLine text={busy} />}
      {note && <StatusLine text={note.text} problem={note.problem} />}
      {problem && !data && <StatusLine text={`The files could not be read. ${problem}`} problem />}
      <ul className="f-tree" aria-label={view === 'folders' ? 'Project folders' : 'All media'}>
        {view === 'folders' ? roots.map((n) => folderRow(n, 0)) : media.filter(match).map((f) => row(f, 0))}
        {view === 'media' && !media.filter(match).length && <li className="status-line">No pictures, clips or sounds yet.</li>}
      </ul>
      {picked && (
        <div className="f-pick">
          <div className="trunc small mono" title={picked.path}>{picked.path}</div>
          <div className="row" style={{ gap: 6 }}>
            <Button kind="primary" icon="chat" onClick={() => onUse(askLine(picked))}>Use in video</Button>
            {picked.path.startsWith('assets/') && (
              <Button kind="quiet" icon="trash" onClick={() => void remove(picked)}>{sure === picked.path ? 'Remove for good' : 'Remove'}</Button>
            )}
          </div>
        </div>
      )}
      <button type="button" className="f-ask" onClick={() => onUse(picked ? askLine(picked) : 'I added files to assets/ in the Files panel. Use them in the video: ')}>
        <Icon name="chat" /> Ask the agent to use a file
      </button>
      {over && <div className="f-drop" aria-hidden="true">Drop to add to {folder}/</div>}
    </Panel>
  )
}

/** A small still: the picture itself, a clip's first frame, else the kind's icon. */
function Thumb({ id, f, onLength }: { id: string; f: ProjectFile; onLength: (s: number) => void }) {
  const url = `${fileUrl(id, f.path)}?m=${f.modified}`
  if (f.kind === 'image') return <span className="f-thumb"><img src={url} alt="" loading="lazy" /></span>
  if (f.kind === 'video') {
    return (
      <span className="f-thumb">
        <video src={`${url}#t=0.1`} muted preload="metadata" playsInline
          onLoadedMetadata={(e) => Number.isFinite(e.currentTarget.duration) && onLength(e.currentTarget.duration)} />
      </span>
    )
  }
  if (f.kind === 'audio') {
    return (
      <span className="f-thumb icon">
        <Icon name="music" />
        <audio src={url} preload="metadata" onLoadedMetadata={(e) => Number.isFinite(e.currentTarget.duration) && onLength(e.currentTarget.duration)} />
      </span>
    )
  }
  return <span className="f-thumb icon"><Icon name={ICON[f.kind] ?? 'file'} /></span>
}
