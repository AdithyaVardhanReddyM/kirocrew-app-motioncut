/**
 * Stand-in data, the same as the design lab's. Used by the local harness, and by
 * the page when a backend route is not there yet (the page says so in a status
 * line). shortcut: remove each block once its spec's route has merged.
 */

import type { ProjectSummary, SetupStatus, StyleSummary } from './types'

export const FAKE_SETUP_BUSY: SetupStatus = {
  ready: false,
  readyLine: '',
  rows: [
    { id: 'engine', label: 'Video engine', state: 'ready', version: '0.9.81', size_mb: 60, message: '', progress: 0, optional: false, actions: [] },
    { id: 'ffmpeg', label: 'FFmpeg', state: 'installing', version: '9.1', size_mb: 78, message: 'Downloading · 42 of 78 MB', progress: 0.54, optional: false, actions: ['cancel'] },
    { id: 'browser', label: 'Browser', state: 'missing', version: '', size_mb: 96, message: "No Chrome found. Installs Chrome's headless shell for rendering.", progress: 0, optional: false, actions: ['install'] },
    { id: 'node', label: 'Node', state: 'ready', version: '22.11', size_mb: 0, message: 'Found Node 22.11 at /opt/homebrew/bin/node.', progress: 0, optional: false, actions: [] },
    { id: 'voice', label: 'Voice and music', state: 'optional', version: '', size_mb: 0, message: 'Using local voices. Connect ElevenLabs in Settings.', progress: 0, optional: true, actions: [] },
    { id: 'local-voices', label: 'Local voices', state: 'optional', version: '', size_mb: 312, message: 'Kokoro voice model, for narration without ElevenLabs.', progress: 0, optional: true, actions: ['install'] },
    { id: 'captions', label: 'Captions', state: 'optional', version: '', size_mb: 148, message: 'Whisper model for word timings on your own audio.', progress: 0, optional: true, actions: ['install'] },
  ],
  test: { state: 'idle', progress: 0, message: '', output: '' },
}

export const FAKE_SETUP_READY: SetupStatus = {
  ...FAKE_SETUP_BUSY,
  ready: true,
  readyLine: 'Ready · HyperFrames 0.9.81 · FFmpeg 9.1',
  rows: FAKE_SETUP_BUSY.rows.map((r) =>
    r.optional ? r : { ...r, state: 'ready', progress: 0, actions: [], message: r.id === 'node' ? r.message : '' },
  ),
}

export const FAKE_PROJECTS: ProjectSummary[] = [
  { id: 'solar', title: 'Why solar got cheap', length: 48, ratio: '16:9', style: 'Data Story', lastRender: 'Rendered 2 h ago · MP4 high', art: 'bars' },
  { id: 'q3', title: 'Q3 in 60 seconds', length: 60, ratio: '9:16', style: 'Data Story', lastRender: 'Rendered yesterday · MP4 standard', art: 'big' },
  { id: 'sync', title: 'How our sync works', length: 92, ratio: '16:9', style: 'Product Walkthrough', lastRender: 'Not rendered yet', art: 'ui' },
  { id: 'week', title: 'Your first week', length: 130, ratio: '16:9', style: 'Desk Notes', lastRender: 'Rendered Nov 18 · MP4 standard', art: 'notes' },
  { id: 'rain', title: 'Ten words for rain', length: 24, ratio: '4:5', style: 'Kinetic Type', lastRender: 'Draft · 3 open notes', art: 'type' },
]

/** The four built-in styles shipped in styles/ (spec 05). Only these are shown. */
export const BUILTIN_STYLE_IDS = ['desk-notes', 'product-walkthrough', 'data-story', 'kinetic-type'] as const

export const FAKE_STYLES: StyleSummary[] = [
  { id: 'desk-notes', name: 'Desk Notes', builtIn: true, art: 'notes' },
  { id: 'product-walkthrough', name: 'Product Walkthrough', builtIn: true, art: 'ui' },
  { id: 'data-story', name: 'Data Story', builtIn: true, art: 'bars' },
  { id: 'kinetic-type', name: 'Kinetic Type', builtIn: true, art: 'type' },
]

