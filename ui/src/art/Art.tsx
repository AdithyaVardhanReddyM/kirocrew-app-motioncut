/**
 * Stand-in video stills for posters, style samples, scene cards and the preview,
 * copied from the design lab. Their colours belong to the video, not the app's
 * UI, so this folder is outside the no-hex rule (spec 00, requirement 2.3).
 * shortcut: real posters and samples come from spec 05 / 03 files; these go then.
 */

import type { ArtKey, Scene } from '../model/types'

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

export function SceneArt({ scene }: { scene: Scene }) {
  if (scene.still) return <img src={scene.still} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
  switch (scene.art) {
    case 'title':
      return (
        <div className="art" style={{ background: '#FBFAF6' }}>
          <div style={{ position: 'absolute', left: '12%', top: '30%', width: '70%', height: '14%', background: '#1C1C1C', borderRadius: 2 }} />
          <div style={{ position: 'absolute', left: '12%', top: '52%', width: '46%', height: '10%', background: '#9ED3A3', borderRadius: 2 }} />
        </div>
      )
    case 'num':
      return (
        <div className="art" style={{ background: '#FBFAF6', display: 'grid', placeItems: 'center', fontFamily: 'Urbanist, sans-serif', fontWeight: 900, fontSize: 13, color: '#3C6E47' }}>$0.38</div>
      )
    case 'bars':
      return <Art art="bars" />
    case 'line':
      return <Art art="line" />
    default:
      return <div className="art" style={{ background: '#FBFAF6' }} />
  }
}

/** The preview's stand-in composition (scene 3 of the sample project). */
export function SampleComposition() {
  const data: [string, string, number][] = [['2010', '$2.10', 92], ['2012', '$1.40', 66], ['2014', '$0.38', 34], ['2016', '$0.30', 27], ['2018', '$0.24', 22], ['2020', '$0.20', 18]]
  const u = (n: number) => `${n}cqw`
  return (
    <div style={{ position: 'absolute', inset: 0, padding: `${u(9)} ${u(9)} ${u(7)}`, background: '#FBFAF6', color: '#1C1C1C' }}>
      <div style={{ font: `800 ${u(2.2)}/1 Urbanist, sans-serif`, letterSpacing: u(0.2), color: '#3C6E47' }}>SOLAR · 2010 TO 2020</div>
      <h3 style={{ font: `900 ${u(4.6)}/1.05 Urbanist, sans-serif`, margin: `${u(1.2)} 0 0`, letterSpacing: u(-0.1), maxWidth: '70%' }}>
        The price of a watt fell every single year.
      </h3>
      <div style={{ position: 'absolute', left: u(9), right: u(9), bottom: u(9), height: u(22), display: 'flex', alignItems: 'flex-end', gap: u(2.4) }}>
        {data.map(([y, v, h], i) => (
          <div key={y} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: u(0.8), height: '100%', justifyContent: 'flex-end' }}>
            <span style={{ font: `800 ${u(1.7)}/1 Urbanist, sans-serif` }}>{v}</span>
            <i style={{ display: 'block', width: '100%', height: `${h}%`, borderRadius: `${u(0.6)} ${u(0.6)} 0 0`, background: i >= 4 ? '#3C6E47' : '#9ED3A3' }} />
            <b style={{ font: `700 ${u(1.6)}/1 Urbanist, sans-serif`, color: '#555' }}>{y}</b>
          </div>
        ))}
      </div>
    </div>
  )
}
