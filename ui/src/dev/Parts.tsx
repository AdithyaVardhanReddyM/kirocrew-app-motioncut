/**
 * Dev-only: every shared part in light and dark, side by side. Opened from the
 * local harness (`npm run dev`, `?s=parts`); not imported by either bundle.
 */

import { useState } from 'react'
import {
  Button, Card, Dialog, EmptyState, Field, Menu, PasswordField, Progress, Segmented, Select, SkeletonCard, Slider,
  StatusLine, Tabs, TextArea,
} from '../parts'
import { ensureStyles } from '../theme/useMcTheme'

function Board({ theme }: { theme: 'light' | 'dark' }) {
  const [seg, setSeg] = useState('16:9')
  const [tab, setTab] = useState('a')
  const [sel, setSel] = useState('one')
  const [val, setVal] = useState(40)
  const [open, setOpen] = useState(false)
  return (
    <div className="mc" data-theme={theme} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h2 className="h1">Parts · {theme}</h2>
      <div className="row">
        <Button kind="primary" icon="down">Primary</Button>
        <Button>Secondary</Button>
        <Button kind="quiet">Quiet</Button>
        <Button kind="quiet" icon="x" aria-label="Close" />
        <Menu label="More" items={[{ label: 'Rename', onSelect: () => undefined }, { label: 'Duplicate', onSelect: () => undefined }]} />
      </div>
      <Segmented label="Ratio" value={seg} onChange={setSeg} options={['16:9', '9:16', '1:1'].map((v) => ({ value: v, label: v }))} />
      <Tabs label="Tabs" value={tab} onChange={setTab} options={[{ value: 'a', label: 'Scene 3' }, { value: 'b', label: 'Video' }]} />
      <Field label="Title" defaultValue="Why solar got cheap" />
      <TextArea label="Text" defaultValue="The price of a watt fell every single year." />
      <PasswordField label="ElevenLabs key" placeholder="Paste key" />
      <Select label="Voice" value={sel} onChange={setSel} options={[{ value: 'one', label: 'Local · Heart' }, { value: 'two', label: 'ElevenLabs · Rachel' }]} />
      <Slider label="Music level" value={val} min={0} max={100} onChange={setVal} />
      <StatusLine text="FFmpeg failed its hash check. The download was deleted." problem />
      <StatusLine text="" />
      <Progress value={0.54} label="Demo progress" />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <Card poster={<div />} title="A card" meta={<><span>0:48</span><span>16:9</span></>} foot="Not rendered yet" onOpen={() => undefined} />
        <SkeletonCard />
      </div>
      <EmptyState title="No videos yet" text="Start with Guided. Your first project shows up here." action={<Button kind="primary" onClick={() => setOpen(true)}>Open dialog</Button>} />
      <Dialog open={open} title="A dialog" onClose={() => setOpen(false)} theme={theme}><p className="muted">One plain sentence.</p></Dialog>
    </div>
  )
}

export default function Parts() {
  ensureStyles()
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', width: '100%' }}>
      <Board theme="light" />
      <Board theme="dark" />
    </div>
  )
}
