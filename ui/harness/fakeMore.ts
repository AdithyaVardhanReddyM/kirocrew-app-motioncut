/**
 * Settings, Learn a style and Video tab routes, answered from memory for the
 * local harness. Shapes follow specs 04, 06 and 07 design.md. The draft's
 * sample is the Paper Trail starter (served by vite.harness.config.ts) and its
 * reference stills are frames of that style's sample video (harness/stills).
 */

import type { DraftView, StyleTokens, VoiceSettings } from '../src/model/types'
import paperTrail from '../../styles/paper-trail/tokens.json'
import { fakeEditorRoute } from './fakeEditor'

const q = new URLSearchParams(location.search)

const voice: { settings: VoiceSettings; hasKey: boolean } = {
  settings: { narration: 'local', music: 'library', sfx: 'library', localVoice: 'af_heart', elevenlabsVoice: '', speed: 1, stability: 0.5, musicFolder: '' },
  hasKey: q.get('key') === 'saved',
}
const LOCAL = ['af_heart', 'af_nova', 'af_sky', 'am_adam', 'am_michael', 'bf_emma', 'bm_george']

const FONTS = [
  { family: 'Bricolage Grotesque', file: 'BricolageGrotesque/BricolageGrotesque.woff2', weights: '200 800' },
  { family: 'Inter', file: 'Inter/Inter.woff2', weights: '100 900' },
  { family: 'Sora', file: 'Sora/Sora.woff2', weights: '100 800' },
  { family: 'Urbanist', file: 'Urbanist/Urbanist.woff2', weights: '100 900' },
]

let tokens: StyleTokens = { ...(paperTrail as StyleTokens), id: 'learned-style', name: 'Learned style', source: 'custom', measured: ['palette.bg', 'palette.text', 'palette.accent', 'motion.shot_len', 'motion.ease_out', 'motion.energy'] }
let changed = 1
const measuring = q.get('measure') === 'running'

function view(id: string): DraftView {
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
      elevenlabs: { hasKey: voice.hasKey, canSave: q.get('key') !== 'refused', reason: q.get('key') === 'refused' ? 'Saving keys needs Kiro Crew App Kit level 10. This one is at 9.' : '' },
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

  if (p === '/styles/learn/fonts') return { fonts: FONTS, eases: ['none', 'power2.out', 'power3.out', 'power4.out', 'expo.out', 'back.out(1.7)', 'sine.inOut'] }
  if (p === '/styles/learn' || p === '/styles/learn/new') return { ...view('draft-kt'), job: 'job-an1' }
  const d = /^\/styles\/learn\/([^/]+)(\/.*)?$/.exec(p)
  if (d) {
    const sub = d[2] ?? ''
    if (sub === '' && method === 'GET') return view(d[1])
    if (sub === '/tokens') { tokens = deep(tokens, b.tokens as Record<string, unknown>) as StyleTokens; changed++; return { tokens, changed } }
    if (sub === '/compare' || sub === '/analyze') return { job: 'job-c1' }
    if (sub === '/save') return { style: { id: 'launch-teaser', name: String(b.name), source: 'learned', stills: 4, keptVideo: !!b.keepVideo } }
    if (sub === '/video') return { deleted: true }
  }
  if (p.startsWith('/projects/by-chat/')) {
    return { project: q.get('chat') === 'empty' ? null : fakeEditorRoute('GET', '/projects/week') }
  }
  if (/^\/projects\/draft-[^/]+\/changed$/.test(p)) return { changed }
  if (/^\/projects\/[^/]+\/chat$/.test(p)) return { project: {} }
  return fakeEditorRoute(method, p, body)
}
