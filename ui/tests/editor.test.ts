// Spec 03 UI, kept light: track layout from the timeline rows, file-local edit
// times, scene lines from index.html, and the render report line.
import { describe, expect, it } from 'vitest'
import fixture from '../harness/project.json'
import { lanes, localTime, moveDelta, openNotes, sceneCards, sceneInfo, thumbBox } from '../src/editor/layout'
import { textSpots } from '../src/editor/Inspector'
import { checkChips, latestFailure } from '../src/editor/RenderQueue'
import { stamp, timecode } from '../src/pages/format'
import type { Job, Note, RenderReport, Timeline } from '../src/model/types'

const tl = { ...fixture, cuts: [], beats: null, waveform: null, undo: null } as unknown as Timeline
const rows = tl.tracks.flatMap((t) => t.rows)

describe('editor layout', () => {
  it('draws one lane per track, then the selected scene elements', () => {
    const l = lanes(tl, 'compositions/steps.html')
    expect(l.map((x) => x.name)).toEqual(['Scenes', 'Captions', 'Stage'])
    expect(l[0].rows.map((r) => r.id)).toEqual(['intro', 'steps', 'quote', 'outro'])
  })

  it('turns a film time into the clip file time', () => {
    const stage = rows.find((r) => r.id === 'steps-stage')!
    expect(localTime(stage, 7.2)).toBe(2)
    expect(localTime(rows.find((r) => r.id === 'steps')!, 7.2)).toBe(7.2)
  })

  it('reads scene lines and leaves overlays out', () => {
    const html = `<div id="a" data-composition-src="compositions/a.html" data-variable-values='{"headline": "Hi &amp; bye"}' data-start="0"></div>
      <div id="caps" data-composition-src="compositions/c.html" data-track-kind="captions" data-start="0"></div>`
    const info = sceneInfo(html)
    expect(info.a.line).toBe('Hi & bye')
    expect(sceneCards([{ id: 'caps', src: '', start: 0, duration: 9 }, { id: 'a', src: '', start: 0, duration: 2 }], info).map((h) => h.id)).toEqual(['a'])
  })

  it('offers only plain text elements for editing', () => {
    const src = '<h1 id="t">Hello</h1><p id="v" data-var-text="x">Hi</p><div id="w"><b>x</b></div>'
    expect(textSpots(src)).toEqual([{ id: 't', text: 'Hello' }])
  })

  it('names frozen stretches in the report', () => {
    const r = { n: 1, format: 'mp4', checks: { hasAudio: true, frozen: [{ start: 1, end: 2, duration: 1 }], silent: [] } } as unknown as RenderReport
    expect(checkChips(r).map((c) => c.tone)).toContain('warn')
    // A still stretch running to the end is the closing hold; no audio is only noted.
    const hold = { ...r, duration: 7, checks: { ...r.checks!, duration: 7, hasAudio: false, silent: [], clipped: false, frozen: [{ start: 6, end: null, duration: null }] } } as RenderReport
    expect(checkChips(hold).map((c) => [c.tone, c.text])).toEqual([['ok', 'Checks passed'], ['info', 'No sound']])
  })

  it('never drags an element before 0 in its own file', () => {
    const stage = rows.find((r) => r.id === 'steps-stage')!
    expect(stage.start).toBe(0)
    expect(Math.abs(moveDelta(stage, -3))).toBe(0)
    expect(localTime(stage, stage.absStart + moveDelta(stage, -3))).toBe(0)
    const steps = rows.find((r) => r.id === 'steps')!
    expect(moveDelta(steps, -9)).toBe(-5.2)
    expect(moveDelta(steps, 2)).toBe(2)
  })

  it('numbers pins and tray notes the same way: open notes by time', () => {
    const n = (id: string, time: number, status: Note['status'] = 'open') => ({ id, time, status }) as Note
    expect(openNotes([n('b', 9), n('done', 1, 'done'), n('a', 2)]).map((x) => x.id)).toEqual(['a', 'b'])
  })

  it('draws thumbnails in the video ratio', () => {
    expect(thumbBox('16:9', 62)).toEqual({ width: 62, height: 35 })
    expect(thumbBox('9:16', 62)).toEqual({ width: 35, height: 62 })
  })

  it('shows a failed render only when no render finished after it', () => {
    const failed = { id: 'f', kind: 'render', state: 'failed', createdAt: '2026-01-02T00:00:00Z' } as Job
    const report = (endedAt: string) => ({ n: 1, format: 'mp4', endedAt }) as RenderReport
    expect(latestFailure([failed], [report('2026-01-01T00:00:00Z')])?.id).toBe('f')
    expect(latestFailure([failed], [report('2026-01-03T00:00:00Z')])).toBeNull()
    expect(latestFailure([failed], [], new Set(['f']))).toBeNull()
  })
})

describe('time stamps', () => {
  it('round to hundredths before splitting minutes', () => {
    expect(timecode(59.996)).toBe('01:00.00')
    expect(stamp(59.996)).toBe('1:00.00')
    expect(timecode(14.2)).toBe('00:14.20')
    expect(stamp(133.4)).toBe('2:13.40')
    expect(timecode(-1)).toBe('00:00.00')
  })
})
