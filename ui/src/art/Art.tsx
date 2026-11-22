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
    case 'line':
      return (
        <div className="art" style={{ background: '#FBFAF6' }}>
          <svg className="line" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true">
            <polyline className="mv" points="0,44 18,38 34,40 52,26 70,22 86,10 100,6" fill="none" stroke="#3C6E47" strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      )
    default:
      return <div className="art" style={{ background: '#FBFAF6' }} />
  }
}

/** Kinetic Type's style sample says BIG, not the project word. */
export function StyleArt({ art }: { art?: ArtKey }) {
  if (art !== 'type') return <Art art={art} />
  return (
    <div className="art" style={{ background: '#F6F6F2', color: '#1B1B1B', display: 'grid', placeItems: 'center' }}>
      <div className="mv" style={{ fontFamily: 'Urbanist, sans-serif', fontWeight: 900, fontSize: '2.4em', lineHeight: 1, letterSpacing: -1 }}>BIG</div>
    </div>
  )
}
