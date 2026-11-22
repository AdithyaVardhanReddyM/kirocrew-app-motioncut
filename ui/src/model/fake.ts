/**
 * Stand-in data, the same as the design lab's. Used by the local harness, and by
 * the page when a backend route is not there yet (the page says so in a status
 * line). shortcut: remove each block once its spec's route has merged.
 */

import type { Project, ProjectSummary, SetupStatus, StyleSummary } from './types'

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

export const FAKE_PROJECT: Project = {
  id: 'solar',
  title: 'Why solar got cheap',
  ratio: '16:9',
  style: { id: 'data-story', name: 'Data Story', swatch: '#3C6E47' },
  length: 48,
  bpm: 96,
  saved: true,
  scenes: [
    { id: 's1', text: 'Solar got 90% cheaper in ten years.', length: 4, state: 'ready', art: 'title' },
    { id: 's2', text: '$0.38 a watt by 2014.', length: 6, state: 'ready', art: 'num' },
    { id: 's3', text: 'Price per watt, 2010 to 2020.', length: 8, state: 'ready', art: 'bars' },
    { id: 's4', text: 'Installs climbed as prices fell.', length: 9, state: 'building', step: 'Writing the chart', art: 'line' },
    { id: 's5', text: 'Where panels are made.', length: 7, state: 'waiting' },
    { id: 's6', text: '“Cheaper than coal in most places.”', length: 9, state: 'waiting' },
    { id: 's7', text: 'Sources and thanks.', length: 5, state: 'waiting' },
  ],
  variables: [
    { name: '--ground', label: 'Ground', value: '#FBFAF6', kind: 'color' },
    { name: '--text', label: 'Text', value: '#1C1C1C', kind: 'color' },
    { name: '--accent', label: 'Accent', value: '#3C6E47', kind: 'color' },
    { name: '--series', label: 'Series', value: '#9ED3A3', kind: 'color' },
    { name: '--head-font', label: 'Heading font', value: 'Urbanist Black · 64', kind: 'font' },
  ],
  element: { name: 'Bars', text: 'The price of a watt fell every single year.', start: 10, length: 8, ease: 'power3.out' },
  tracks: [
    { name: 'Scenes', kind: 'clips', clips: [
      { id: 'c1', start: 0, end: 4, label: '1 Title', tone: 'n', scene: 's1' },
      { id: 'c2', start: 4, end: 10, label: '2 Number', tone: 'n', scene: 's2' },
      { id: 'c3', start: 10, end: 18, label: '3 Price per watt', tone: 'g', scene: 's3' },
      { id: 'c4', start: 18, end: 27, label: '4 Installs', tone: 'n', scene: 's4' },
      { id: 'c5', start: 27, end: 34, label: '5 Map', tone: 'n', scene: 's5' },
      { id: 'c6', start: 34, end: 43, label: '6 Quote', tone: 'n', scene: 's6' },
      { id: 'c7', start: 43, end: 48, label: '7 End', tone: 'n', scene: 's7' },
    ] },
    { name: 'Headline', kind: 'clips', clips: [
      { id: 'h1', start: 0, end: 4, label: 'Solar got 90%…', tone: 'l' },
      { id: 'h2', start: 10.2, end: 17.6, label: 'The price of a watt…', tone: 'l' },
      { id: 'h3', start: 18.3, end: 26, label: 'Installs climbed…', tone: 'l' },
      { id: 'h4', start: 34.4, end: 42.5, label: 'Cheaper than coal…', tone: 'l' },
    ] },
    { name: 'Bars', kind: 'clips', clips: [
      { id: 'b1', start: 11, end: 17.8, label: 'Bars draw in', tone: 'g' },
      { id: 'b2', start: 19, end: 26.5, label: 'Line', tone: 'g' },
    ] },
    { name: 'Labels', kind: 'clips', clips: [
      { id: 'l1', start: 12.5, end: 17.8, label: 'Values count up', tone: 'y' },
      { id: 'l2', start: 4.3, end: 9.6, label: '$0.38', tone: 'y' },
    ] },
    { name: 'Narration', kind: 'wave', clips: [{ id: 'n1', start: 0, end: 48, label: 'Narration', tone: 'b' }] },
    { name: 'Music', kind: 'music', clips: [{ id: 'm1', start: 0, end: 48, label: 'Low Sun · library', tone: 'n' }] },
  ],
  cuts: [4, 10, 18, 27, 34, 43],
  notes: [
    { id: 'n1', text: "Make 2014 the hero bar. It's the turning point.", at: 13.4, scene: 's3', x: 33, y: 60 },
    { id: 'n2', text: 'Circled: labels sit too close to the bars.', at: 15.1, scene: 's3', x: 70, y: 40, drawing: { x: 59, y: 39, w: 14, h: 20 } },
    { id: 'n3', text: 'Hold the title half a second longer.', at: 3.2, scene: 's1', x: 50, y: 30 },
  ],
  renders: [
    { id: 'r2', format: 'mp4', quality: 'high', fps: 60, state: 'running', progress: 0.62, frame: 1786, frames: 2880, message: 'Encoding · about 1 min left' },
    { id: 'r1', format: 'mp4', quality: 'standard', fps: 30, state: 'done', progress: 1, message: '', when: '2 h ago',
      report: { length: '0:48', size: '14.2 MB', checks: 'All clear', frozen: '1 stretch · 0:31' } },
  ],
}
