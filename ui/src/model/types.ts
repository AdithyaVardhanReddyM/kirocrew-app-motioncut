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
export type ArtKey = 'bars' | 'big' | 'type' | 'ui' | 'notes' | 'board' | 'line' | 'paper'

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
  /** Tied to a chat already (its Video tab shows it). */
  linked?: boolean
  updatedAt?: string
}

export interface StyleSummary {
  id: string
  name: string
  builtIn: boolean
  /** Looping 5 s sample (spec 05 part B); absent until samples are rendered. */
  sample?: string
  /** Its poster frame, shown before the loop plays. */
  poster?: string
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
  /** A Draw mark, points in percent of the frame. */
  stroke?: [number, number][] | null
  /** The element the note is on (`#id`), when the editor could tell. */
  target?: string | null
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
  /** `end` and `duration` are null when the stretch runs to the end of the video. */
  frozen?: { start: number; end: number | null; duration: number | null }[]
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

// ── spec 04: Settings → Voice and music (design.md "Screen contract") ──────

export type Narration = 'local' | 'elevenlabs' | 'off'
export type MusicSource = 'library' | 'elevenlabs' | 'off'

export interface VoiceSettings {
  narration: Narration
  music: MusicSource
  sfx: MusicSource
  localVoice: string
  elevenlabsVoice: string
  /** 0.7 to 1.2. */
  speed: number
  /** 0 to 1. */
  stability: number
  musicFolder: string
}

export interface VoiceSettingsRead {
  settings: VoiceSettings
  choices: Record<'narration' | 'music' | 'sfx', string[]>
  /** Whether a key is saved. The key itself never comes back. `memoryOnly`: this host cannot
   *  hide a key file from agents, so the key lives in the backend's memory until a restart. */
  elevenlabs: { hasKey: boolean; canSave: boolean; reason: string; memoryOnly?: boolean; note?: string }
  musicNote: string
  /** The saved music folder is not on this Mac right now (kept, not cleared). */
  musicFolderMissing?: boolean
}

export interface Voice {
  id: string
  name: string
  preview: string
}

export interface KeyCheck {
  ok: boolean
  plan: string
  charsLeft: number
}

// ── spec 06: Learn a style (design.md "Screen contract") ───────────────────

/** The parts of `tokens.json` the token editor writes. Everything else passes through. */
export interface StyleTokens {
  id?: string
  name?: string
  palette?: Record<string, string | string[]>
  type?: { display?: { family?: string; weight?: number }; body?: { family?: string; weight?: number } }
  motion?: { ease_out?: string; energy?: number; shot_len?: number; stagger?: number }
  shape?: { radius?: number }
  measured?: string[]
  [k: string]: unknown
}

/** A partial `tokens.json`: objects merge, lists replace. */
export type TokenPatch = Record<string, unknown>

export interface DraftJob {
  id: string
  kind: string
  state: Job['state']
  progress?: number
  message?: string
}

export interface DraftView {
  draft: { id: string; title: string; chat?: { slotKey?: string } | null; from?: string; reference?: string; saved?: string | null; hasVideo: boolean }
  tokens: StyleTokens
  analysis: {
    size?: (number | null)[]
    fps?: number | null
    duration?: number | null
    shots?: number
    shotSeconds?: { mean: number; median: number; min: number; max: number } | null
    cutsPerMinute?: number | null
    palette?: (string | { hex?: string; share?: number })[]
    eases?: string[]
    bpm?: number | null
    wpm?: number | null
  } | null
  analysisErrors: unknown
  stills: { file: string; time: number }[]
  contact: boolean
  analyzeJob: DraftJob | null
  compareJob: DraftJob | null
  compare: string[]
  changed: number
}

/** One file in the editor's Files panel (`GET /projects/{id}/files`). */
export interface ProjectFile {
  /** Project-relative, like `assets/logo.svg`. */
  path: string
  name: string
  kind: 'image' | 'video' | 'audio' | 'font' | 'scene' | 'script' | 'data' | 'style' | 'text' | 'captions' | 'file'
  size: number
  /** Unix seconds. */
  modified: number
}

export interface ProjectFiles {
  folders: string[]
  files: ProjectFile[]
  upload: { maxBytes: number; types: string[] }
}

/** One field of a scene (what its block declares, as this video fills it). */
export interface SceneField {
  id: string
  type: 'string' | 'number' | 'boolean' | 'color'
  label: string
  value: string | number | boolean
  /** Used as a picture's `src`: a path in assets/. */
  picture: boolean
  maxLength?: number
  min?: number
  max?: number
  step?: number
}

export interface SceneFields {
  scene: string
  src: string
  fields: SceneField[]
}
