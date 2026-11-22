import { Art } from '../art/Art'
import type { Note, Scene } from '../model/types'
import { Button, Panel } from '../parts'
import { stamp } from '../pages/format'

/** The chat message "Send to agent" posts: a header, then one block per note. */
export function notesMessage(title: string, notes: Note[], scenes: Scene[]): string {
  const sceneNo = (id: string) => scenes.findIndex((s) => s.id === id) + 1
  const blocks = notes.map((n, i) =>
    `${i + 1}. [${n.id}] at ${stamp(n.at)}, scene ${sceneNo(n.scene)}, spot ${Math.round(n.x)}% x ${Math.round(n.y)}%` +
    `${n.drawing ? ' (circled)' : ''}\n   ${n.text}`,
  )
  return `Notes on "${title}" (${notes.length} open):\n\n${blocks.join('\n\n')}`
}

export function Notes({ notes, scenes, onText, onSend }: {
  notes: Note[]
  scenes: Scene[]
  onText: (id: string, text: string) => void
  onSend: () => void
}) {
  const sceneNo = (id: string) => scenes.findIndex((s) => s.id === id) + 1
  return (
    <Panel as="section" className="tray" aria-label="Notes">
      <div className="row" style={{ marginBottom: 6 }}>
        <h2 className="h2">Notes</h2>
        <span className="muted small">{notes.length ? `${notes.length} open` : 'None open'}</span>
        <span className="grow" />
        <Button kind="primary" icon="send" disabled={!notes.length} onClick={onSend}>Send to agent</Button>
      </div>
      {!notes.length && <p className="status-line">Use Comment or Draw on the preview to leave a note.</p>}
      {notes.map((n, i) => (
        <div key={n.id} className="note">
          <span className="num" aria-hidden="true">{i + 1}</span>
          <div>
            {n.text === '' ? (
              <input className="field" autoFocus placeholder="What should change here?" aria-label={`Note ${i + 1}`}
                onBlur={(e) => e.currentTarget.value.trim() && onText(n.id, e.currentTarget.value.trim())}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.currentTarget.value.trim()) onText(n.id, e.currentTarget.value.trim()) }} />
            ) : (
              <div className="w">{n.text}</div>
            )}
            <div className="at">{stamp(n.at)} · Scene {sceneNo(n.scene)}{n.drawing ? ' · drawing' : ''}</div>
          </div>
          <div className="thumb" aria-hidden="true"><Art art={sceneNo(n.scene) === 3 ? 'bars' : undefined} /></div>
        </div>
      ))}
    </Panel>
  )
}
