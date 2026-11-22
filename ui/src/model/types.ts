/**
 * Wire shapes the screens read. Setup follows spec 01's design ("setup/status");
 * the project, style and editor shapes are this UI's reading of specs 02, 03 and
 * 05 and are confirmed when those routes land.
 */

export type RowState = 'missing' | 'installing' | 'ready' | 'failed' | 'cancelled' | 'optional'
export type RowAction = 'install' | 'retry' | 'cancel' | 'use-system'

export interface SetupRow {
  id: string
  label: string
  state: RowState
  version: string
  size_mb: number
  message: string
  progress: number
  optional: boolean
  actions: RowAction[]
}

export interface SetupStatus {
  ready: boolean
  readyLine: string
  rows: SetupRow[]
  test: { state: string; progress: number; message: string; output: string }
}

/** Key of a built-in sample still (`src/art`); a real project sends `poster` instead. */
export type ArtKey = 'bars' | 'big' | 'type' | 'ui' | 'notes' | 'line'

export interface ProjectSummary {
  id: string
  title: string
  /** Seconds. */
  length: number
  ratio: Ratio
  style: string
  /** One plain line: "Rendered 2 h ago · MP4 high", "Not rendered yet". */
  lastRender: string
  poster?: string
  art?: ArtKey
}

export interface StyleSummary {
  id: string
  name: string
  builtIn: boolean
  /** Looping 5 s sample (spec 05 part B); absent until samples are rendered. */
  sample?: string
  art?: ArtKey
}

export type Ratio = '16:9' | '9:16' | '1:1' | '4:5'

export interface Scene {
  id: string
  text: string
  /** Seconds. */
  length: number
  state: 'ready' | 'building' | 'waiting'
  /** What the agent is doing on a building scene: "Writing the chart", "Checking". */
  step?: string
  still?: string
  art?: 'title' | 'num' | 'bars' | 'line'
}

export interface Variable {
  name: string
  label: string
  value: string
  kind: 'color' | 'font'
}

export type Tone = 'g' | 'y' | 'b' | 'l' | 'n'

export interface Clip {
  id: string
  start: number
  end: number
  label: string
  tone: Tone
  scene?: string
}

export interface Track {
  name: string
  kind: 'clips' | 'wave' | 'music'
  clips: Clip[]
}

export interface Note {
  id: string
  text: string
  /** Seconds into the video. */
  at: number
  scene: string
  /** Spot as percent of the frame. */
  x: number
  y: number
  /** A circled area, as percent of the frame. */
  drawing?: { x: number; y: number; w: number; h: number }
}

export type RenderFormat = 'mp4' | 'webm' | 'gif' | 'png'
export type RenderQuality = 'draft' | 'standard' | 'high'

export interface RenderJob {
  id: string
  format: RenderFormat
  quality: RenderQuality
  fps: 30 | 60
  state: 'queued' | 'running' | 'done' | 'failed' | 'cancelled'
  progress: number
  frame?: number
  frames?: number
  message: string
  when?: string
  report?: { length: string; size: string; checks: string; frozen: string }
}

export interface Project {
  id: string
  title: string
  ratio: Ratio
  style: { id: string; name: string; swatch: string }
  slotKey?: string
  /** Seconds. */
  length: number
  previewUrl?: string
  bpm?: number
  scenes: Scene[]
  variables: Variable[]
  element?: { name: string; text: string; start: number; length: number; ease: string }
  tracks: Track[]
  cuts: number[]
  notes: Note[]
  renders: RenderJob[]
  saved: boolean
}
