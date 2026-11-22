// Spec 03 UI, kept light: track layout from the timeline rows, file-local edit
// times, scene lines from index.html, and the render report line.
import { describe, expect, it } from 'vitest'
import fixture from '../harness/desk-notes.json'
import { lanes, localTime, sceneCards, sceneInfo } from '../src/editor/layout'
import { textSpots } from '../src/editor/Inspector'
import { checkLine } from '../src/editor/RenderQueue'
import type { RenderReport, Timeline } from '../src/model/types'

const tl = { ...fixture, cuts: [], beats: null, waveform: null, undo: null } as unknown as Timeline
const rows = tl.tracks.flatMap((t) => t.rows)

describe('editor layout', () => {
  it('draws one lane per track, then the selected scene elements', () => {
    const l = lanes(tl, 'compositions/steps.html')
    expect(l.map((x) => x.name)).toEqual(['Scenes', 'Captions', 'steps-stage'])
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
    expect(checkLine(r)).toMatchObject({ checks: 'All clear', frozen: '1 · 1.0 s', stuck: true })
  })
})
