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

// ── spec 03: the editor's wire shapes (design.md "Routes for the UI") ──────

/** A scene mounted in index.html (spec 02 `hosts`). */
export interface Host {
  id: string
  src: string
  start: number
  duration: number
}

/** `GET projects/{id}` (spec 02 `projects.read`). */
export interface ProjectRead {
  project: { id?: string; title?: string; ratio?: string; style?: string; chat?: { slotKey?: string } | null }
  duration: number
  scenes: Host[]
  sceneFiles: string[]
  openNotes: Note[]
}

/** One timed element. `start`/`duration` are in its own file's time; `absStart`/`absEnd` in the film's. */
export interface TlRow {
  id: string
  ref: string
  kind: string
  trackKind: string
  start: number
  duration: number
  end: number
  absStart: number
  absEnd: number
  file: string
  trackIndex: number
  src: string | null
  nested: boolean
  label: string | null
}

export interface Timeline {
  duration: number | null
  tracks: { kind: string; rows: TlRow[] }[]
  cuts: number[]
  /** Spec 04 fills these; null until then. */
  beats: number[] | null
  waveform: number[] | null
  undo: { what: string; at: string } | null
}

export interface Variable {
  id: string
  type: 'color' | 'number' | 'string' | 'boolean'
  label: string
  default: string | number | boolean
}

export interface Note {
  id: string
  /** Seconds into the video. */
  time: number
  /** Percent of the frame. */
  spot: { x: number; y: number }
  circle: { x: number; y: number; r: number } | null
  text: string
  /** Project path of the still, once taken. */
  still: string | null
  stillJob: string | null
  status: 'open' | 'done'
  createdAt: string
  sentAt: string | null
  reply: string | null
  doneAt: string | null
}

export type RenderFormat = 'mp4' | 'webm' | 'gif' | 'png'
export type RenderQuality = 'draft' | 'standard' | 'high'

/** Spec 02 job state (`jobs/<id>.json`). */
export interface Job {
  id: string
  kind?: string
  state: 'queued' | 'running' | 'done' | 'failed' | 'cancelled' | 'unknown'
  progress?: number
  message?: string
  args?: { format?: RenderFormat; quality?: RenderQuality; fps?: number }
  createdAt?: string
}

export interface RenderChecks {
  duration?: number
  sizeBytes?: number
  width?: number
  height?: number
  fps?: number
  hasAudio?: boolean
  frozen?: { start: number; end: number; duration: number }[]
  silent?: { start: number; end: number; duration: number }[]
  maxVolumeDb?: number | null
  clipped?: boolean
  error?: string
}

/** `renders/<n>.report.json` plus its full path. */
export interface RenderReport {
  n: number
  file: string
  path: string
  format: RenderFormat
  quality: RenderQuality
  fps: number
  sizeBytes: number
  duration: number
  ratio?: string
  endedAt?: string
  checks?: RenderChecks
}
