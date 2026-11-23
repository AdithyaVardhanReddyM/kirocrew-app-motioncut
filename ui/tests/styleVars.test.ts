import { describe, expect, it } from 'vitest'
import { fontFamilies, metaOf, needsReload, styleGroups, withFamily } from '../src/editor/styleVars'
import type { Variable } from '../src/model/types'

const v = (id: string, type: Variable['type'] = 'string', d: Variable['default'] = ''): Variable => ({ id, type, label: id, default: d })

describe('style settings', () => {
  it('reads the fonts the project loads', () => {
    const html = '@font-face { font-family: "Inter"; src: url(a) } @font-face { font-family: Urbanist; src: url(b) } @font-face { font-family: "Inter"; }'
    expect(fontFamilies(html)).toEqual(['Inter', 'Urbanist'])
  })

  it('swaps the family and keeps the fallbacks', () => {
    expect(withFamily('"Inter", sans-serif', 'Urbanist')).toBe('"Urbanist", sans-serif')
    expect(withFamily('Inter', 'Urbanist')).toBe('"Urbanist", system-ui')
  })

  it('replays the video only for settings the scripts read', () => {
    expect(needsReload('mc-enter')).toBe(true)
    expect(needsReload('mc-caption-style')).toBe(true)
    expect(needsReload('mc-accent')).toBe(false)
    expect(needsReload('mc-size-title')).toBe(false)
  })

  it('groups series colours apart and names unknown ones by type', () => {
    const groups = styleGroups([v('mc-accent', 'color', '#000'), v('mc-series-2', 'color', '#111'), v('x-odd', 'number', 4)])
    expect(groups.map(([g]) => g)).toEqual(['Colours', 'Chart colours', 'Other'])
    expect(metaOf(v('mc-series-2', 'color')).name).toBe('Series 2')
    expect(metaOf(v('x-odd', 'number', 4)).control.kind).toBe('range')
  })
})
