// The host's theme value is `{colorTheme}-{mode}` (e.g. `kiro-dark`), not just `dark`.
import { describe, expect, it } from 'vitest'
import { modeOf } from '../src/theme/tokens'

describe('modeOf', () => {
  it('reads the host data-theme form', () => {
    expect(modeOf('kiro-dark')).toBe('dark')
    expect(modeOf('kiro-light')).toBe('light')
    expect(modeOf('colorblind-dark')).toBe('dark')
  })
  it('reads plain modes and falls back to light', () => {
    expect(modeOf('dark')).toBe('dark')
    expect(modeOf('light')).toBe('light')
    expect(modeOf('')).toBe('light')
    expect(modeOf(undefined)).toBe('light')
  })
})
