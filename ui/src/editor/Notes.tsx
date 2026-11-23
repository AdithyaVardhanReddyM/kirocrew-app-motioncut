import { useEffect, useRef, useState } from 'react'
import type { Note, Ratio } from '../model/types'
import { Button, Panel } from '../parts'
import { stamp } from '../pages/format'
import { openNotes, thumbBox } from './layout'
import type { Draft } from './Preview'

/**
 * The notes tray. Comment or Draw on the preview starts a draft here; Enter
 * saves it. Clicking a note jumps the player to its moment. Send to agent posts
 * every open note to the project's chat; the agent closes each with
 * `note_done`, and its reply shows under the note.
 */
export function Notes({ notes, draft, ratio, saving, stillUrl, onSave, onCancel, onJump, onRemove, onSend }: {
  notes: Note[]
  draft: Draft | null
  ratio: Ratio
  /** A note is being saved: Enter and Save wait, so it is saved once. */
  saving: boolean
  stillUrl: (rel: string) => string
  onSave: (text: string) => void
  onCancel: () => void
  onJump: (n: Note) => void
  onRemove: (n: Note) => void
  onSend: () => void
}) {
  const open = openNotes(notes)
  const box = thumbBox(ratio, 54)
  const done = notes.filter((n) => n.status === 'done')
  const unsent = open.filter((n) => !n.sentAt).length
  const [showDone, setShowDone] = useState(false)
  return (
    <Panel as="section" className="tray" aria-label="Notes">
      <div className="row" style={{ marginBottom: 6 }}>
        <h2 className="h2">Notes</h2>
        <span className="muted small">{open.length ? `${open.length} open${unsent && unsent < open.length ? ` · ${unsent} new` : ''}` : 'None open'}</span>
        <span className="grow" />
        <Button kind="primary" icon="send" disabled={!open.length} onClick={onSend}>Send to agent</Button>
      </div>
      {draft && <DraftRow draft={draft} saving={saving} onSave={onSave} onCancel={onCancel} />}
      {!open.length && !draft && <p className="status-line">Use Comment or Draw on the preview to leave a note.</p>}
      {open.map((n, i) => (
        <div key={n.id} className="note">
          <span className="num" aria-hidden="true">{i + 1}</span>
          <button type="button" className="note-body" onClick={() => onJump(n)} aria-label={`Jump to ${stamp(n.time)}: ${n.text}`}>
            <div className="w">{n.text}</div>
            <div className="at">{stamp(n.time)}{n.stroke ? ' · drawn' : n.circle ? ' · circled' : ''}{n.target ? ` · on ${n.target}` : ''}{n.sentAt ? ' · sent' : ''}</div>
          </button>
          <div className="note-side">
            <div className="thumb" aria-hidden="true" style={{ ...box, aspectRatio: 'auto' }}>
              {n.still ? <img src={stillUrl(n.still)} alt="" loading="lazy" /> : <span className="faint micro">{n.stillJob ? 'Still…' : ''}</span>}
            </div>
            <Button kind="quiet" icon="x" aria-label={`Remove note ${i + 1}`} onClick={() => onRemove(n)} />
          </div>
        </div>
      ))}
      {done.length > 0 && (
        <div className="done-notes">
          <Button kind="quiet" iconEnd="chev" aria-expanded={showDone} onClick={() => setShowDone((s) => !s)}>
            {done.length} done by the agent
          </Button>
          {showDone && done.map((n) => (
            <div key={n.id} className="note done">
              <span className="num ok" aria-hidden="true">✓</span>
              <button type="button" className="note-body" onClick={() => onJump(n)}>
                <div className="w">{n.text}</div>
                {n.reply && <div className="reply">{n.reply}</div>}
                <div className="at">{stamp(n.time)}</div>
              </button>
              <span />
            </div>
          ))}
        </div>
      )}
    </Panel>
  )
}

function DraftRow({ draft, saving, onSave, onCancel }: {
  draft: Draft
  saving: boolean
  onSave: (text: string) => void
  onCancel: () => void
}) {
  const [text, setText] = useState('')
  const field = useRef<HTMLInputElement>(null)
  // Focus without scrolling the page down to the tray: the pin was just placed on the preview.
  useEffect(() => field.current?.focus({ preventScroll: true }), [])
  const save = () => { if (text.trim() && !saving) onSave(text.trim()) }
  return (
    <div className="note draft">
      <span className="num" aria-hidden="true">+</span>
      <div>
        <input ref={field} className="field" placeholder="What should change here?" aria-label="New note" value={text}
          maxLength={2000} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onCancel()
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) save()
          }} />
        <div className="at">{stamp(draft.time)}{draft.stroke ? ' · drawn' : draft.circle ? ' · circled' : ''}{draft.target ? ` · on ${draft.target}` : ''} · Enter saves, Esc drops</div>
      </div>
      <div className="note-side">
        <Button kind="quiet" disabled={!text.trim() || saving} onClick={save}>{saving ? 'Saving' : 'Save'}</Button>
      </div>
    </div>
  )
}
