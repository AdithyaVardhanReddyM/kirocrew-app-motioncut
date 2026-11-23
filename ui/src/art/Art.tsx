/**
 * Stand-in video stills for posters, style samples, scene cards and the preview,
 * copied from the design lab. Their colours belong to the video, not the app's
 * UI, so this folder is outside the no-hex rule (spec 00, requirement 2.3).
 * shortcut: real posters and samples come from spec 05 / 03 files; these go then.
 */

import type { ArtKey } from '../model/types'

const GREEN = ['#9ED3A3', '#3C6E47']
const bar = (h: number, i: number) => <i key={i} className="grow-y" style={{ height: `${h}%`, background: i > 3 ? GREEN[1] : GREEN[0] }} />

export function Art({ art }: { art?: ArtKey }) {
  switch (art) {
    case 'bars':
      return (
        <div className="art" style={{ background: '#FBFAF6' }}>
          <div className="ttl" style={{ color: '#222' }}>Price per watt</div>
          <div className="bars">{[92, 70, 52, 38, 26, 18].map(bar)}</div>
        </div>
      )
    case 'big':
      return (
        <div className="art" style={{ background: '#14233A', color: '#F3E7B0' }}>
          <div className="big mv">+18%</div>
          <div className="ttl" style={{ top: 'auto', bottom: '16%', color: '#F3E7B0', opacity: 0.7 }}>Revenue, Q3</div>
        </div>
      )
    case 'type':
      return (
        <div className="art" style={{ background: '#F6F6F2', color: '#1B1B1B', display: 'grid', placeItems: 'center' }}>
          <div className="mv" style={{ fontFamily: 'Urbanist, sans-serif', fontWeight: 900, fontSize: '2.4em', lineHeight: 1, letterSpacing: -1 }}>DRIZZLE</div>
        </div>
      )
    case 'ui':
      return (
        <div className="art" style={{ background: '#EEF4FB' }}>
          <div className="mv" style={{ position: 'absolute', left: '14%', top: '18%', width: '60%', height: '62%', background: '#fff', borderRadius: 6, boxShadow: '0 2px 8px rgba(0,0,0,.1)' }}>
            <div style={{ height: '16%', background: '#E4EDF7', borderRadius: '6px 6px 0 0' }} />
            <div style={{ margin: '10% 10% 0', height: '10%', width: '50%', background: '#7EB2E6', borderRadius: 3 }} />
            <div style={{ margin: '6% 10% 0', height: '8%', width: '70%', background: '#E4EDF7', borderRadius: 3 }} />
          </div>
        </div>
      )
    case 'notes':
      return (
        <div className="art" style={{ background: '#F4F1EA' }}>
          <div className="mv" style={{ position: 'absolute', left: '12%', top: '20%', width: '40%', height: '52%', background: '#FFF6C9', borderRadius: 4, boxShadow: '0 2px 6px rgba(0,0,0,.08)', transform: 'rotate(-3deg)' }} />
          <div style={{ position: 'absolute', left: '48%', top: '28%', width: '38%', height: '48%', background: '#DCEBD7', borderRadius: 4, boxShadow: '0 2px 6px rgba(0,0,0,.08)', transform: 'rotate(2deg)' }} />
        </div>
      )
    case 'board':
      return (
        <div className="art" style={{ background: '#FCFCFB' }}>
          <div className="mv" style={{ position: 'absolute', left: '10%', top: '16%', width: '20%', height: '30%', background: 'linear-gradient(160deg, #3D7BF0, #A9C4F7)', borderRadius: 3, boxShadow: '0 2px 6px rgba(0,0,0,.08)' }} />
          <div style={{ position: 'absolute', left: '70%', top: '12%', width: '18%', height: '24%', background: 'linear-gradient(180deg, #F4F8EC, #C2F25E)', borderRadius: 3, boxShadow: '0 2px 6px rgba(0,0,0,.08)' }} />
          <div style={{ position: 'absolute', left: '62%', top: '60%', width: '22%', height: '28%', background: 'linear-gradient(135deg, #7A5CC7 50%, #F3E3B0 50%)', borderRadius: 3, boxShadow: '0 2px 6px rgba(0,0,0,.08)' }} />
          <div style={{ position: 'absolute', left: '18%', top: '62%', width: '16%', height: '22%', background: '#EAF6EE', borderRadius: 3, boxShadow: '0 2px 6px rgba(0,0,0,.08)', display: 'grid', placeItems: 'center' }}>
            <div style={{ width: '46%', aspectRatio: '1', borderRadius: '50%', background: '#5AC078' }} />
          </div>
          <div style={{ position: 'absolute', left: '40%', top: '47%', width: '20%', height: 3, background: '#121212', borderRadius: 2 }} />
        </div>
      )
    case 'line':
      return (
        <div className="art" style={{ background: '#FBFAF6' }}>
          <svg className="line" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true">
            <polyline className="mv" points="0,44 18,38 34,40 52,26 70,22 86,10 100,6" fill="none" stroke="#3C6E47" strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      )
    case 'paper':
      return (
        <div className="art" style={{ background: '#D3CA8A' }}>
          <div style={{ position: 'absolute', right: '16%', bottom: '18%', width: '34%', aspectRatio: '1', borderRadius: '50%', background: '#73A47F' }} />
          {[[34, 30], [46, 52], [58, 40], [70, 24]].map(([l, h], i) => (
            <i key={i} className="grow-y" style={{ position: 'absolute', left: `${l}%`, bottom: '18%', width: '11%', height: `${h}%`, background: i % 2 ? '#5C5848' : '#2A2A22', outline: '2px solid #EFE7CF' }} />
          ))}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '18%', background: '#A69E6E' }} />
          <div className="mv" style={{ position: 'absolute', left: '10%', top: '16%', padding: '2px 6px', background: '#E8D345', color: '#7A1400', fontWeight: 800, fontSize: '.7em' }}>1873</div>
        </div>
      )
    default:
      // No still for this one: a quiet frame in the app's own theme, never a white box.
      return <div className="art art-blank" />
  }
}

type Palette = Partial<Record<'bg' | 'surface' | 'text' | 'accent', string>>

/** A saved style's stand-in drawn from its own colours: background, a card with a title and lines, an accent. */
export function PaletteArt({ palette }: { palette: Palette }) {
  const { bg, surface = bg, text, accent } = palette
  return (
    <div className="art art-pal" style={{ background: bg }}>
      <div className="card" style={{ background: surface }}>
        <i style={{ background: text, width: '58%', height: '14%' }} />
        <i style={{ background: text, width: '76%', opacity: 0.55 }} />
        <i style={{ background: text, width: '52%', opacity: 0.55 }} />
        <i className="mv" style={{ background: accent, width: '26%', height: '12%', marginTop: 'auto' }} />
      </div>
    </div>
  )
}

/** A style card's stand-in when the style has no rendered sample yet. */
export function StyleArt({ art, palette }: { art?: ArtKey; palette?: Palette }) {
  if (!art && palette?.bg) return <PaletteArt palette={palette} />
  return <Art art={art} />
}
