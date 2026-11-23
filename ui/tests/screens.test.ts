// Specs 06 and 07 UI, kept light: token editor state and the Video tab's states.
import { describe, expect, it, vi } from 'vitest'
import { colorPatch, fontPatch, merge, patchQueue, sliderPatch, swatches } from '../src/learn/tokens'
import { shouldPoll, tabState } from '../src/panel/VideoTab'
import type { ProjectRead } from '../src/model/types'

describe('token editor state', () => {
  it('merges objects and replaces lists, like the backend', () => {
    const t = { palette: { bg: '#000000', series: ['#111111'] }, motion: { energy: 0.2 } }
    const out = merge(t, { palette: { series: ['#222222'] }, motion: { shot_len: 3 } })
    expect(out).toEqual({ palette: { bg: '#000000', series: ['#222222'] }, motion: { energy: 0.2, shot_len: 3 } })
  })

  it('clamps sliders and refuses a bad colour', () => {
    expect(sliderPatch('pace', 99)).toEqual({ motion: { shot_len: 12 } })
    expect(sliderPatch('radius', -4)).toEqual({ shape: { radius: 0 } })
    expect(colorPatch('accent', '#C8FF3E')).toEqual({ palette: { accent: '#c8ff3e' } })
    expect(() => colorPatch('accent', 'red')).toThrow()
  })

  it('changes only titles and body, so the typewriter and hand fonts stay listed', () => {
    const f = { family: 'Sora', file: 'Sora/Sora.woff2', weights: '100 800' }
    expect(fontPatch(f)).toEqual({ type: { display: { family: 'Sora' }, body: { family: 'Sora' } } })
  })

  it('sends one merged write per pause', () => {
    vi.useFakeTimers()
    const write = vi.fn()
    const q = patchQueue(write, 200)
    q.push(sliderPatch('energy', 0.4))
    q.push(sliderPatch('energy', 0.6))
    q.push(colorPatch('bg', '#101010'))
    vi.advanceTimersByTime(199)
    expect(write).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(write).toHaveBeenCalledOnce()
    expect(write).toHaveBeenCalledWith({ motion: { energy: 0.6 }, palette: { bg: '#101010' } })
    vi.useRealTimers()
  })

  it('reads the measured palette', () => {
    expect(swatches([{ hex: '#111111', share: 0.5 }, '#abcdef', { hex: 'x' }])).toEqual(['#111111', '#abcdef'])
  })
})

describe('video tab', () => {
  it('hides without a session, offers Start with no project', () => {
    expect(tabState(undefined, undefined)).toBe('hidden')
    expect(tabState('k', undefined)).toBe('loading')
    expect(tabState('k', { project: null })).toBe('none')
    expect(tabState('k', { project: {} as ProjectRead })).toBe('project')
  })

  it('stops polling when hidden', () => {
    expect(shouldPoll(false, true)).toBe(false)
    expect(shouldPoll(true, false)).toBe(false)
    expect(shouldPoll(undefined, true)).toBe(true)
  })
})
