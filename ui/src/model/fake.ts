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
    { id: 'voice', label: 'Voice and music', state: 'optional', version: '', size_mb: 0, message: 'Narration, music and sound effects. Add your ElevenLabs key in Settings.', progress: 0, optional: true, actions: [] },
    { id: 'local-voices', label: 'Local voices', state: 'optional', version: '', size_mb: 0, message: 'Coming soon', progress: 0, optional: true, actions: [] },
    { id: 'captions', label: 'Captions', state: 'optional', version: '', size_mb: 0, message: 'Coming soon', progress: 0, optional: true, actions: [] },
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
  { id: 'week', title: 'Your first week', length: 130, ratio: '16:9', style: 'Moodboard', lastRender: 'Rendered Nov 18 · MP4 standard', art: 'board' },
  { id: 'rain', title: 'The keyboard mistake', length: 24, ratio: '9:16', style: 'Paper Trail', lastRender: 'Draft · 3 open notes', art: 'paper' },
]

/** The four built-in styles shipped in styles/ (spec 05). Only these are shown. */
export const BUILTIN_STYLE_IDS = ['moodboard', 'product-walkthrough', 'data-story', 'paper-trail'] as const

/** The app's API root (the same as `API_BASE` in api.ts, which imports this file). */
const API = '/api/apps/motioncut'

export const FAKE_STYLES: StyleSummary[] = [
  { id: 'moodboard', name: 'Moodboard', builtIn: true, sample: `${API}/styles/moodboard/sample.mp4`, poster: `${API}/styles/moodboard/thumb.png`, art: 'board' },
  { id: 'product-walkthrough', name: 'Product Walkthrough', builtIn: true, sample: `${API}/styles/product-walkthrough/sample.mp4`, poster: `${API}/styles/product-walkthrough/thumb.png`, art: 'ui' },
  { id: 'data-story', name: 'Data Story', builtIn: true, sample: `${API}/styles/data-story/sample.mp4`, poster: `${API}/styles/data-story/thumb.png`, art: 'bars' },
  { id: 'paper-trail', name: 'Paper Trail', builtIn: true, sample: `${API}/styles/paper-trail/sample.mp4`, poster: `${API}/styles/paper-trail/thumb.png`, art: 'paper' },
]

