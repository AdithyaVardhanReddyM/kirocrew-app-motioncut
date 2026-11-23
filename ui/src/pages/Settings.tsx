import { useEffect, useMemo, useRef, useState } from 'react'
import { voice } from '../model/api'
import type { KeyCheck, MusicSource, Narration, Voice, VoiceSettings, VoiceSettingsRead } from '../model/types'
import { Button, Field, Panel, PasswordField, Segmented, Select, Slider, StatusLine } from '../parts'

const msg = (e: unknown) => (e instanceof Error ? e.message : String(e))

/** Local voice ids are like `af_heart`: accent letter, gender letter, name. */
export function voiceLabel(v: { id: string; name?: string }): string {
  if (v.name && v.name !== v.id) return v.name
  const m = /^([ab])([fm])_([a-z]+)$/i.exec(v.id)
  if (!m) return v.name || v.id
  const name = m[3][0].toUpperCase() + m[3].slice(1)
  return `${name} · ${m[1].toLowerCase() === 'a' ? 'US' : 'UK'} ${m[2].toLowerCase() === 'f' ? 'female' : 'male'}`
}

const NARRATION: { value: Narration; label: string }[] = [
  { value: 'local', label: 'Local' }, { value: 'elevenlabs', label: 'ElevenLabs' }, { value: 'off', label: 'Off' },
]
const SOURCES: { value: MusicSource; label: string }[] = [
  { value: 'library', label: 'Library' }, { value: 'elevenlabs', label: 'ElevenLabs' }, { value: 'off', label: 'Off' },
]

/** One settings row: a name and a line on the left, the control on the right. */
function Row({ name, desc, children }: { name: string; desc?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="set-row">
      <div className="set-l"><div className="name">{name}</div>{desc && <div className="desc">{desc}</div>}</div>
      <div className="set-c">{children}</div>
    </div>
  )
}

/**
 * Settings → Voice and music (spec 04). Each change is saved at once (sliders
 * after a short pause). The ElevenLabs key field is write-only: it always starts
 * empty and is cleared after a save, and no route sends the key back.
 */
export function Settings({ onBack }: { onBack: () => void }) {
  const [read, setRead] = useState<VoiceSettingsRead | null>(null)
  const [conf, setConf] = useState<VoiceSettings | null>(null)
  const [voices, setVoices] = useState<Voice[]>([])
  const [key, setKey] = useState('')
  const [account, setAccount] = useState<KeyCheck | null>(null)
  const [keyBusy, setKeyBusy] = useState(false)
  const [status, setStatus] = useState<{ text: string; problem: boolean } | null>(null)
  const [loadError, setLoadError] = useState('')
  const [confirmRemove, setConfirmRemove] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  /** What the backend last confirmed, and changes not sent yet (merged, so none is dropped). */
  const saved = useRef<VoiceSettings | null>(null)
  const pending = useRef<Partial<VoiceSettings>>({})
  const fail = (e: unknown) => setStatus({ text: msg(e), problem: true })

  useEffect(() => {
    voice.read().then((r) => { setRead(r); setConf(r.settings); saved.current = r.settings }, (e) => setLoadError(msg(e)))
  }, [])

  const provider = conf?.narration === 'elevenlabs' ? 'elevenlabs' : 'local'
  const hasKey = !!read?.elevenlabs.hasKey
  useEffect(() => {
    if (!conf || conf.narration === 'off' || (provider === 'elevenlabs' && !hasKey)) { setVoices([]); return }
    let alive = true
    voice.voices(provider).then((v) => alive && setVoices(v.voices), () => alive && setVoices([]))
    return () => { alive = false }
  }, [provider, hasKey, conf?.narration])

  const flush = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    const changes = pending.current
    pending.current = {}
    if (!Object.keys(changes).length) return
    voice.save(changes).then(
      (a) => {
        saved.current = a.settings
        setConf({ ...a.settings, ...pending.current })
        setStatus({ text: 'Saved.', problem: false })
      },
      (e) => {
        // Show what is really stored, keeping any change made since.
        if (saved.current) setConf({ ...saved.current, ...pending.current })
        fail(e)
      },
    )
  }
  const save = (changes: Partial<VoiceSettings>, wait = 0) => {
    setConf((c) => (c ? { ...c, ...changes } : c))
    pending.current = { ...pending.current, ...changes }
    if (timer.current) clearTimeout(timer.current)
    if (wait) timer.current = setTimeout(flush, wait)
    else flush()
  }
  // Leaving the page sends a slider change still waiting out its pause.
  const flushRef = useRef(flush)
  flushRef.current = flush
  useEffect(() => () => flushRef.current(), [])

  const saveKey = async () => {
    const k = key.trim()
    if (!k) return
    setKeyBusy(true)
    try {
      const a = await voice.saveKey(k)
      setAccount(a)
      setRead((r) => (r ? { ...r, elevenlabs: { ...r.elevenlabs, hasKey: true } } : r))
      setStatus({ text: 'Key checked and saved.', problem: false })
      setKey('')
    } catch (e) {
      fail(e) // keep what was pasted, so a typo can be fixed
    } finally {
      setKeyBusy(false)
    }
  }
  const testKey = async () => {
    setKeyBusy(true)
    try { setAccount(await voice.testKey()); setStatus({ text: 'The key works.', problem: false }) } catch (e) { fail(e) } finally { setKeyBusy(false) }
  }
  const removeKey = async () => {
    setKeyBusy(true)
    try {
      await voice.removeKey()
      setAccount(null)
      setRead((r) => (r ? { ...r, elevenlabs: { ...r.elevenlabs, hasKey: false } } : r))
      setStatus({ text: 'Key removed.', problem: false })
    } catch (e) { fail(e) } finally { setKeyBusy(false); setConfirmRemove(false) }
  }

  const voiceOptions = useMemo(() => {
    const cur = provider === 'elevenlabs' ? conf?.elevenlabsVoice : conf?.localVoice
    const list = voices.map((v) => ({ value: v.id, label: voiceLabel(v) }))
    if (cur && !list.some((o) => o.value === cur)) list.unshift({ value: cur, label: voiceLabel({ id: cur }) })
    if (!cur) list.unshift({ value: '', label: 'Pick a voice' })
    return list
  }, [voices, provider, conf?.elevenlabsVoice, conf?.localVoice])

  if (loadError) {
    return (
      <div className="ed-missing">
        <StatusLine text={`Settings could not be read. ${loadError}`} problem />
        <Button icon="back" onClick={onBack}>Back to Home</Button>
      </div>
    )
  }
  if (!read || !conf) return null
  const el = read.elevenlabs
  const needKey = !el.hasKey && (conf.narration === 'elevenlabs' || conf.music === 'elevenlabs' || conf.sfx === 'elevenlabs')

  return (
    <div className="settings">
      <div className="crumb-row">
        <Button kind="quiet" icon="back" onClick={onBack}>Home</Button>
      </div>
      <div className="set-head">
        <h2 className="h1">Voice and music</h2>
        <p className="muted small">ElevenLabs uses your own key and plan. Local voices are coming soon. The library has a few sound effects and plays music from your own folder.</p>
      </div>
      {status && (
        <div className="ed-status">
          <StatusLine text={status.text} problem={status.problem} />
          <Button kind="quiet" icon="x" aria-label="Dismiss" onClick={() => setStatus(null)} />
        </div>
      )}

      <Panel as="section" className="set-card" aria-labelledby="set-narr">
        <h3 id="set-narr" className="h2 set-title">Narration</h3>
        <Row name="Voice from" desc={conf.narration === 'local'
          ? 'Local voices are coming soon: Motioncut cannot install them yet. Pick ElevenLabs, or Off for no narration.'
          : conf.narration === 'elevenlabs' ? 'Narration uses your ElevenLabs key and plan.' : 'Videos have no narration.'}>
          <Segmented label="Narration" value={conf.narration} options={NARRATION} onChange={(v) => save({ narration: v })} />
        </Row>
        {conf.narration !== 'off' && (
          <>
            <Row name="Default voice" desc={provider === 'elevenlabs' && !el.hasKey ? 'Add your ElevenLabs key to list its voices.' : 'Agents use this unless you ask for another.'}>
              <Select label="Default voice" hideLabel value={(provider === 'elevenlabs' ? conf.elevenlabsVoice : conf.localVoice) ?? ''}
                options={voiceOptions}
                onChange={(v) => save(provider === 'elevenlabs' ? { elevenlabsVoice: v } : { localVoice: v })} />
            </Row>
            <Row name="Speed" desc={<span className="mono">{conf.speed.toFixed(2)}×</span>}>
              <Slider label="Speed" min={0.7} max={1.2} step={0.05} value={conf.speed} onChange={(v) => save({ speed: v }, 300)} />
            </Row>
            {provider === 'elevenlabs' && (
              <Row name="Stability" desc={<span className="mono">{Math.round(conf.stability * 100)}%</span>}>
                <Slider label="Stability" min={0} max={1} step={0.05} value={conf.stability} onChange={(v) => save({ stability: v }, 300)} />
              </Row>
            )}
          </>
        )}
      </Panel>

      <Panel as="section" className="set-card" aria-labelledby="set-music">
        <h3 id="set-music" className="h2 set-title">Music and sound</h3>
        <Row name="Music from" desc={conf.music === 'elevenlabs' ? read.musicNote
          : conf.music === 'library' ? 'No music comes with Motioncut yet. The library plays tracks from your music folder below.' : 'Videos have no music.'}>
          <Segmented label="Music" value={conf.music} options={SOURCES} onChange={(v) => save({ music: v })} />
        </Row>
        <Row name="Sound effects from" desc={conf.sfx === 'library' ? 'Eight short sounds come with Motioncut and work offline.' : undefined}>
          <Segmented label="Sound effects" value={conf.sfx} options={SOURCES} onChange={(v) => save({ sfx: v })} />
        </Row>
        <Row name="Your music folder" desc={read.musicFolderMissing && conf.musicFolder
          ? <span><b>This folder is not on this Mac right now.</b> Its tracks are skipped until it is back.</span>
          : 'Optional. A full path; its tracks join the library.'}>
          <MusicFolder value={conf.musicFolder} onSave={(v) => save({ musicFolder: v })} />
        </Row>
      </Panel>

      <Panel as="section" className="set-card" aria-labelledby="set-key">
        <h3 id="set-key" className="h2 set-title">ElevenLabs</h3>
        {el.hasKey ? (
          <Row name={el.memoryOnly ? 'Key loaded' : 'Key saved'} desc={account ? `${account.plan} plan · ${account.charsLeft.toLocaleString()} characters left`
            : el.memoryOnly ? 'Held in memory until Kiro Crew restarts. It is never shown again.' : 'Stored on this Mac. It is never shown again.'}>
            <div className="row">
              {confirmRemove ? (
                <>
                  <span className="small muted">{el.memoryOnly ? 'Forget the key now?' : 'Remove the key from this Mac?'}</span>
                  <Button kind="primary" disabled={keyBusy} onClick={() => void removeKey()}>Remove</Button>
                  <Button kind="quiet" disabled={keyBusy} onClick={() => setConfirmRemove(false)}>Keep</Button>
                </>
              ) : (
                <>
                  <Button disabled={keyBusy} onClick={() => void testKey()}>Test</Button>
                  <Button kind="quiet" disabled={keyBusy} onClick={() => setConfirmRemove(true)}>Remove</Button>
                </>
              )}
            </div>
          </Row>
        ) : (
          <div className="set-row key-row">
            <form className="key-form" onSubmit={(e) => { e.preventDefault(); void saveKey() }}>
              <PasswordField label="API key" value={key} placeholder="Paste your ElevenLabs key" disabled={!el.canSave || keyBusy}
                onChange={(e) => setKey(e.target.value)} />
              <Button kind="primary" type="submit" disabled={!el.canSave || keyBusy || !key.trim()}>{keyBusy ? 'Checking' : 'Check and save'}</Button>
            </form>
            {!el.canSave
              ? <StatusLine text={el.reason || 'This Kiro Crew cannot store keys yet.'} />
              : el.memoryOnly
                ? <p className="faint small">{el.note || 'The key is tested first, then kept in memory only. Paste it again after Kiro Crew restarts.'}</p>
                : <p className="faint small">The key is tested first, then kept in the app's private folder. Agents never see it.</p>}
            {needKey && <StatusLine problem text={el.memoryOnly
              ? 'ElevenLabs is picked above but no key is loaded since Kiro Crew started. Those jobs will stop until you paste it.'
              : 'ElevenLabs is picked above but no key is saved. Those jobs will stop until you add one.'} />}
          </div>
        )}
      </Panel>
    </div>
  )
}

function MusicFolder({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const [v, setV] = useState(value)
  useEffect(() => setV(value), [value])
  return (
    <form className="row" onSubmit={(e) => { e.preventDefault(); onSave(v.trim()) }}>
      <Field label="Music folder" className="mono" value={v} placeholder="/Users/you/Music/Motioncut" onChange={(e) => setV(e.target.value)} />
      <Button type="submit" disabled={v.trim() === value}>Save</Button>
    </form>
  )
}
