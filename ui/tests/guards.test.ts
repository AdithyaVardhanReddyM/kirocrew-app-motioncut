// Spec 00 guard rails (requirements 2.3 and 3.2), kept light: no hex colour in
// parts/, pages/ or editor/ (colours come from tokens.ts), and no italic or
// serif type anywhere in the UI's own source.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { shownStyles } from '../src/model/api'

const SRC = join(__dirname, '..', 'src')

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    return statSync(p).isDirectory() ? files(p) : /\.(tsx?|css)$/.test(n) ? [p] : []
  })
}

describe('guard rails', () => {
  it('opens every new agent chat on the new-session path, so the agent is kept', () => {
    // Kiro Crew drops `agent` unless the launch goes to /chat?new=1 (see NEW_CHAT in host.ts).
    const bad = files(SRC).flatMap((f) => (readFileSync(f, 'utf8').match(/openChat\(\{[^}]*\bagent\b[^}]*\}\)/g) ?? [])
      .filter((call) => !call.includes('...NEW_CHAT')).map((call) => `${f}: ${call}`))
    expect(bad).toEqual([])
  })

  it('has no hex colours in parts, pages or editor', () => {
    const bad = ['parts', 'pages', 'editor'].flatMap((d) => files(join(SRC, d)))
      .filter((f) => /#[0-9a-fA-F]{3,8}\b/.test(readFileSync(f, 'utf8')))
    expect(bad).toEqual([])
  })

  it('has no italic and no serif family', () => {
    const bad = files(SRC).filter((f) => {
      const t = readFileSync(f, 'utf8')
      return /italic/.test(t) || /(^|[^-])\bserif\b/.test(t.replace(/sans-serif/g, ''))
    })
    expect(bad).toEqual([])
  })

  it('shows only the four built-in styles, then learned ones', () => {
    const list = ['ledger', 'paper-trail', 'data-story', 'moodboard', 'product-walkthrough'].map((id) => ({ id, name: id, builtIn: true }))
    const shown = shownStyles([...list, { id: 'calm-lab', name: 'Calm Lab', builtIn: false }]).map((s) => s.id)
    expect(shown).toEqual(['moodboard', 'product-walkthrough', 'data-story', 'paper-trail', 'calm-lab'])
  })
})
