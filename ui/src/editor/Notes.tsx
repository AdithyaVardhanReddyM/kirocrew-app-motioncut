import { useState } from 'react'
import type { Note } from '../model/types'
import { Button, Panel } from '../parts'
import { stamp } from '../pages/format'
import type { Draft } from './Preview'

/**
 * The notes tray. Comment or Draw on the preview starts a draft here; Enter
 * saves it. Clicking a note jumps the player to its moment. Send to agent posts
 * every open note to the project's chat; the agent closes each with
 * `note_done`, and its reply shows under the note.
 */
export function Notes({ notes, draft, stillUrl, onSave, onCancel, onJump, onRemove, onSend }: {
  notes: Note[]
  draft: Draft | null
  stillUrl: (rel: string) => string
  onSave: (text: string) => void
  onCancel: () => void
  onJump: (n: Note) => void
  onRemove: (n: Note) => void
  onSend: () => void
}) {
  const open = notes.filter((n) => n.status === 'open').sort((a, b) => a.time - b.time)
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
      {draft && <DraftRow draft={draft} onSave={onSave} onCancel={onCancel} />}
      {!open.length && !draft && <p className="status-line">Use Comment or Draw on the preview to leave a note.</p>}
      {open.map((n, i) => (
        <div key={n.id} className="note">
          <span className="num" aria-hidden="true">{i + 1}</span>
          <button type="button" className="note-body" onClick={() => onJump(n)} aria-label={`Jump to ${stamp(n.time)}: ${n.text}`}>
            <div className="w">{n.text}</div>
            <div className="at">{stamp(n.time)}{n.circle ? ' · circled' : ''}{n.sentAt ? ' · sent' : ''}</div>
          </button>
          <div className="note-side">
            <div className="thumb" aria-hidden="true">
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

function DraftRow({ draft, onSave, onCancel }: { draft: Draft; onSave: (text: string) => void; onCancel: () => void }) {
  const [text, setText] = useState('')
  return (
    <div className="note draft">
      <span className="num" aria-hidden="true">+</span>
      <div>
        <input className="field" autoFocus placeholder="What should change here?" aria-label="New note" value={text}
          maxLength={2000} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onCancel()
            if (e.key === 'Enter' && !e.nativeEvent.isComposing && text.trim()) onSave(text.trim())
          }} />
        <div className="at">{stamp(draft.time)}{draft.circle ? ' · circled' : ''} · Enter saves, Esc drops</div>
      </div>
      <div className="note-side">
        <Button kind="quiet" disabled={!text.trim()} onClick={() => onSave(text.trim())}>Save</Button>
      </div>
    </div>
  )
}
