/**
 * Settings, Learn a style and Video tab routes, answered from memory for the
 * local harness. Shapes follow specs 04, 06 and 07 design.md. The draft's
 * sample is the Paper Trail starter (served by vite.harness.config.ts) and its
 * reference stills are frames of that style's sample video (harness/stills).
 */

import type { DraftView, StyleTokens, VoiceSettings } from '../src/model/types'
import paperTrail from '../../styles/paper-trail/tokens.json'
import { fakeEditorRoute } from './fakeEditor'
import { fakeProjects, setFakeProjects, type DraftCard, type StyleCard } from '../src/model/api'
import { FAKE_STYLES } from '../src/model/fake'

const q = new URLSearchParams(location.search)

const voice: { settings: VoiceSettings; hasKey: boolean } = {
  settings: { narration: 'local', music: 'library', sfx: 'library', localVoice: 'af_heart', elevenlabsVoice: '', speed: 1, stability: 0.5, musicFolder: '' },
  hasKey: q.get('key') === 'saved',
}
const LOCAL = ['af_heart', 'af_nova', 'af_sky', 'am_adam', 'am_michael', 'bf_emma', 'bm_george']

/** Every font in fonts/, as `styles_user.bundled_fonts()` lists them. */
const FONTS = [
  { family: 'Bricolage Grotesque', file: 'BricolageGrotesque/BricolageGrotesque.woff2', weights: '200 800' },
  { family: 'Caveat Brush', file: 'CaveatBrush/CaveatBrush.woff2', weights: '400' },
  { family: 'Courier Prime', file: 'CourierPrime/CourierPrime.woff2', weights: '700' },
  { family: 'Instrument Serif', file: 'InstrumentSerif/InstrumentSerif.woff2', weights: '400' },
  { family: 'Inter', file: 'Inter/Inter.woff2', weights: '100 900' },
  { family: 'Sora', file: 'Sora/Sora.woff2', weights: '100 800' },
  { family: 'Urbanist', file: 'Urbanist/Urbanist.woff2', weights: '100 900' },
]
const ROLES = ['display', 'body', 'mono', 'hand'] as const

/** Like `styles_user._fit_fonts`: a type change without `fonts` keeps exactly the fonts the roles use. */
function fitFonts(t: StyleTokens, patch: Record<string, unknown>): StyleTokens {
  const type = (t.type ?? {}) as Record<string, { family?: string } | undefined>
  const used = ROLES.map((r) => type[r]?.family).filter((f): f is string => !!f)
  let fonts = ((t.fonts ?? []) as { family: string }[])
  if ('type' in patch && !('fonts' in patch)) fonts = fonts.filter((f) => used.includes(f.family))
  for (const fam of used) if (!fonts.some((f) => f.family === fam)) { const b = FONTS.find((f) => f.family === fam); if (b) fonts = [...fonts, b] }
  return { ...t, fonts }
}

/** Unsaved drafts (`GET /styles/learn/drafts`) and saved styles (`GET /styles`), in memory. */
let drafts: DraftCard[] = [
  { id: 'draft-kt', title: 'Launch teaser look', from: 'paper-trail', hasVideo: true, measuring: measuringNow(), palette: { bg: '#111111', surface: '#1c1c1a', text: '#f6f5ef', accent: '#c8ff3e' }, updatedAt: '2026-11-23T16:40:00Z' },
  { id: 'draft-blank', title: 'Moodboard copy', from: 'moodboard', hasVideo: false, measuring: false, palette: { bg: '#fcfcfb', surface: '#ffffff', text: '#121212', accent: '#c2f25e' }, updatedAt: '2026-11-23T15:10:00Z' },
]
let mine: StyleCard[] = [
  { id: 'night-ink', name: 'Night Ink', builtIn: false, source: 'learned', palette: { bg: '#111111', surface: '#1c1c1a', text: '#f6f5ef', accent: '#c8ff3e' } },
  { id: 'plain-slate', name: 'Plain Slate', builtIn: false, source: 'custom', palette: { bg: '#e9edf2', surface: '#ffffff', text: '#17233d', accent: '#2157f4' } },
]
function measuringNow() { return new URLSearchParams(location.search).get('measure') === 'running' }

let tokens: StyleTokens = { ...(paperTrail as StyleTokens), source: 'custom', measured: ['palette.bg', 'palette.text', 'palette.accent', 'motion.shot_len', 'motion.shot_range', 'motion.ease_out'] }
let changed = 1
const measuring = q.get('measure') === 'running'

function view(id: string): DraftView {
  if (id.includes('blank')) {
    return {
      draft: { id, title: 'Moodboard copy', chat: null, from: 'moodboard', saved: null, hasVideo: false },
      tokens: { ...tokens, name: 'Moodboard', measured: undefined }, analysis: null, analysisErrors: null, stills: [], contact: false,
      analyzeJob: null, compareJob: null, compare: [], changed,
    }
  }
  return {
    draft: { id, title: 'Launch teaser look', chat: null, from: 'paper-trail', reference: 'teaser.mp4', saved: null, hasVideo: true },
    tokens,
    analysis: measuring ? null : {
      size: [1920, 1080], fps: 30, duration: 31.4, shots: 18,
      shotSeconds: { mean: 1.7, median: 1.4, min: 0.6, max: 4.2 }, cutsPerMinute: 34.4,
      palette: [{ hex: '#111111', share: 0.52 }, { hex: '#f6f5ef', share: 0.2 }, { hex: '#c8ff3e', share: 0.14 }, { hex: '#7fd8ff', share: 0.08 }, { hex: '#333333', share: 0.06 }],
      eases: ['expo.out', 'power4.out'], bpm: 124, wpm: null,
    },
    analysisErrors: null,
    stills: measuring ? [] : [0.6, 1.8, 3.0, 4.3].map((time, i) => ({ file: `ref-0${i + 1}.jpg`, time })),
    contact: !measuring,
    analyzeJob: { id: 'job-an1', kind: 'style_analyze', state: measuring ? 'running' : 'done', progress: measuring ? 0.46 : 1, message: measuring ? 'Finding cuts and colours' : 'Measured: 18 shot(s), 4 still(s)' },
    compareJob: null,
    compare: [],
    changed,
  }
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const deep = (a: Record<string, unknown>, b: Record<string, unknown>): Record<string, unknown> => {
  const out = { ...a }
  for (const [k, v] of Object.entries(b)) out[k] = isObj(v) && isObj(out[k]) ? deep(out[k] as Record<string, unknown>, v) : v
  return out
}

export function fakeRoutes(method: string, path: string, body?: unknown): unknown {
  const b = (body ?? {}) as Record<string, unknown>
  const [p, query] = path.split('?')
  if (p === '/settings/voice' && method === 'GET') {
    return {
      settings: voice.settings, choices: { narration: ['local', 'elevenlabs', 'off'], music: ['library', 'elevenlabs', 'off'], sfx: ['library', 'elevenlabs', 'off'] },
      elevenlabs: {
        hasKey: voice.hasKey, canSave: q.get('key') !== 'refused', reason: q.get('key') === 'refused' ? 'This Kiro Crew cannot store keys yet.' : '',
        memoryOnly: q.get('key') === 'memory',
        note: q.get('key') === 'memory' ? 'This Kiro Crew cannot hide key files from agents yet (needs App Kit level 10), so the key is kept in memory only and never written to disk. Paste it again after Kiro Crew restarts.' : '',
      },
      musicNote: 'What you may do with generated music depends on your ElevenLabs plan.',
    }
  }
  if (p === '/settings/voice' && method === 'PUT') { voice.settings = { ...voice.settings, ...(b as Partial<VoiceSettings>) }; return { settings: voice.settings } }
  if (p === '/settings/voice/voices') {
    const el = new URLSearchParams(query).get('provider') === 'elevenlabs'
    return { provider: el ? 'elevenlabs' : 'local', default: el ? voice.settings.elevenlabsVoice : voice.settings.localVoice,
      voices: el ? [{ id: 'rachel01', name: 'Rachel', preview: '' }, { id: 'adam02', name: 'Adam', preview: '' }] : LOCAL.map((id) => ({ id, name: id, preview: '' })) }
  }
  if (p === '/settings/elevenlabs/key' && method === 'POST') {
    if (String(b.key ?? '').length < 8) throw new Error('That key was refused by ElevenLabs')
    voice.hasKey = true
    return { ok: true, plan: 'creator', charsLeft: 98_120 }
  }
  if (p === '/settings/elevenlabs/key' && method === 'DELETE') { voice.hasKey = false; return { ok: true } }
  if (p === '/settings/elevenlabs/test') return { ok: true, plan: 'creator', charsLeft: 98_120 }

  if (p === '/styles' && method === 'GET') return [...FAKE_STYLES, ...mine]
  const gone = /^\/styles\/mine\/([^/]+)$/.exec(p)
  if (gone && method === 'DELETE') {
    if (!mine.some((s) => s.id === gone[1])) throw new Error(`No saved style '${gone[1]}'`)
    mine = mine.filter((s) => s.id !== gone[1])
    return { deleted: gone[1] }
  }
  if (p === '/styles/learn/fonts') return { fonts: FONTS, eases: ['none', 'power2.out', 'power3.out', 'power4.out', 'expo.out', 'back.out(1.7)', 'sine.inOut'] }
  if (p === '/styles/learn/drafts') return { drafts }
  if (p === '/styles/learn') return { ...view('draft-kt'), job: 'job-an1' }
  if (p === '/styles/learn/new') return view(b.from ? 'draft-blank' : 'draft-blank-new')
  const d = /^\/styles\/learn\/([^/]+)(\/.*)?$/.exec(p)
  if (d) {
    const sub = d[2] ?? ''
    if (sub === '' && method === 'GET') return view(d[1])
    if (sub === '' && method === 'DELETE') {
      if (drafts.find((x) => x.id === d[1])?.measuring) throw new Error('Measuring is still running. Wait for it or cancel it first.')
      drafts = drafts.filter((x) => x.id !== d[1])
      return { deleted: d[1] }
    }
    if (sub === '/tokens') { const patch = b.tokens as Record<string, unknown>; tokens = fitFonts(deep(tokens, patch) as StyleTokens, patch); changed++; return { tokens, changed } }
    if (sub === '/compare' || sub === '/analyze') return { job: 'job-c1' }
    if (sub === '/save') {
      const name = String(b.name ?? '').trim().replace(/\s+/g, ' ')
      if ([...FAKE_STYLES, ...mine].some((s) => s.name.toLowerCase() === name.toLowerCase())) throw new Error(`There is already a style called “${name}”. Pick another name.`)
      const blank = d[1].includes('blank')
      const style: StyleCard = { id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, builtIn: false, source: blank ? 'custom' : 'learned', palette: tokens.palette as StyleCard['palette'] }
      mine = [...mine, style]
      drafts = drafts.filter((x) => x.id !== d[1])
      return { style: { id: style.id, name, source: style.source, summary: 'Dark black background, green accent, Bricolage Grotesque titles; fast pace, about 1.4 s a shot.', stills: blank ? 0 : 4, keptVideo: !blank && !!b.keepVideo } }
    }
    if (sub === '/video') return { deleted: true }
  }
  if (/^\/projects\/draft-[^/]+\/jobs\/[^/]+\/cancel$/.test(p)) return { cancelled: true }
  if (p.startsWith('/projects/by-chat/')) {
    return { project: q.get('chat') === 'empty' ? null : fakeEditorRoute('GET', '/projects/week') }
  }
  if (/^\/projects\/draft-[^/]+\/changed$/.test(p)) return { changed }
  if (/^\/projects\/[^/]+\/chat$/.test(p)) return { project: {} }
  const del = /^\/projects\/([^/]+)$/.exec(p)
  if (del && method === 'DELETE') {
    const id = decodeURIComponent(del[1])
    if (q.get('delete') === 'busy') throw new Error('A render is still running in this project. Cancel it or let it finish first.')
    setFakeProjects(fakeProjects.filter((x) => x.id !== id))
    return { deleted: id, bin: `${id}-20261123T164000Z`, days: 30 }
  }
  return fakeEditorRoute(method, p, body)
}
