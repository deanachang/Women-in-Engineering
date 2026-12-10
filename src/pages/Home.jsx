import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useContent } from '../lib/sheets.js'
import { splitActivities } from '../lib/dates.js'
import { findForm } from '../lib/forms.js'
import ActivityCard from '../components/ActivityCard.jsx'
import { slugify } from '../lib/albums.js'
import { usePageTitle } from '../lib/title.js'

export default function Home() {
  usePageTitle(null)
  const { data, loading, error } = useContent()
  const upcoming = splitActivities(data?.activities ?? []).upcoming.slice(0, 3)
  const partners = data?.partners ?? []
  const heroRef = useRef(null)
  useAirSheen(heroRef)

  return (
    <>
      <section className="hero" ref={heroRef}>
        <div className="hero-sheen" aria-hidden="true">
          <WaterSheen />
          <span className="hero-wglow" />
        </div>
        <CircuitArt />
        <div className="container hero-inner">
          <h1>Women in Engineering</h1>
          <p className="hero-lead">
            Women in Engineering is an association under IEEE in student branch Eindhoven.
          </p>
        </div>
        <a className="scroll-cue" href="#upcoming">
          <span>See what's coming up</span>
          <span className="scroll-cue-arrow" aria-hidden="true" />
        </a>
      </section>

      <div className="container page">
        <section className="section" id="upcoming">
          <div className="section-head">
            <h2>Upcoming activities</h2>
            <Link to="/activities">All activities</Link>
          </div>
          {loading && <p className="muted">Loading activities…</p>}
          {error && <p className="form-error">Activities couldn't load. Refresh the page to try again.</p>}
          {data && (upcoming.length > 0 ? (
            <ul className="card-grid">
              {upcoming.map((a) => (
                <ActivityCard key={a.id} activity={a} form={findForm(data, a.id)} />
              ))}
            </ul>
          ) : (
            <div className="empty"><p>New activities are announced here first. Check back soon.</p></div>
          ))}
        </section>

        {partners.length > 0 && (
          <section className="section" id="partners">
            <div className="section-head"><h2>Our partners</h2></div>
            <ul className="partners">
              {partners.map((p) => (
                <li key={p.name} id={`partner-${slugify(p.name)}`}>
                  <a href={p.url} target="_blank" rel="noreferrer" title={p.name}>
                    {p.logo ? <img src={p.logo} alt={p.name} /> : p.name}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  )
}

function CircuitArt() {
  return (
    <svg className="hero-circuit" viewBox="0 0 520 420" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M520 70H330l-40 40H150" />
        <circle cx="132" cy="110" r="18" />
        <path d="M520 190H250" />
        <circle cx="232" cy="190" r="18" />
        <path d="M520 270H340l-40 40H200" />
        <circle cx="182" cy="310" r="18" />
        <path d="M520 350H300l-30 30H110" />
        <circle cx="92" cy="380" r="18" />
      </g>
    </svg>
  )
}

function useAirSheen(ref) {
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const target = { x: 0.5, y: 0.5 }
    const pos = { ...target }
    let wake = 0
    let frame = 0
    let last = null
    const step = () => {
      pos.x += (target.x - pos.x) * 0.1
      pos.y += (target.y - pos.y) * 0.1
      wake *= 0.955
      el.style.setProperty('--mx', pos.x.toFixed(4))
      el.style.setProperty('--my', pos.y.toFixed(4))
      el.style.setProperty('--cx', `${(pos.x * el.clientWidth).toFixed(1)}px`)
      el.style.setProperty('--cy', `${(pos.y * el.clientHeight).toFixed(1)}px`)
      el.style.setProperty('--wake', wake.toFixed(3))
      const moving = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.001
      frame = moving || wake > 0.01 ? requestAnimationFrame(step) : 0
      if (!frame) el.style.setProperty('--wake', '0')
    }
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      if (last) {
        wake = Math.min(1, wake + Math.hypot(x - last.x, y - last.y) * 10)
      }
      last = { x, y }
      target.x = x
      target.y = y
      if (!frame) frame = requestAnimationFrame(step)
    }
    const onLeave = () => {
      last = null
      el.style.setProperty('--hover', '0')
    }
    const onEnter = () => el.style.setProperty('--hover', '1')
    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(frame)
    }
  }, [ref])
}

function WaterSheen() {
  return (
    <>
      {[
        { id: 'w1', seed: 8, az: 235, f: '0.006 0.014', f2: '0.0075 0.017', dur: '14s' },
        { id: 'w2', seed: 21, az: 60, f: '0.004 0.011', f2: '0.0052 0.0135', dur: '19s' },
      ].map((w) => (
        <svg className={`hero-water ${w.id}`} aria-hidden="true" key={w.id}>
          <defs>
            <filter id={`water-${w.id}`} x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency={w.f} numOctaves="2" seed={w.seed}>
                <animate attributeName="baseFrequency" values={`${w.f};${w.f2};${w.f}`} dur={w.dur} repeatCount="indefinite" />
              </feTurbulence>
              <feSpecularLighting surfaceScale="4" specularConstant="0.9" specularExponent="22" lightingColor="#eee8f6" result="light">
                <feDistantLight azimuth={w.az} elevation="45" />
              </feSpecularLighting>
              <feGaussianBlur in="light" stdDeviation="14 2" />
            </filter>
          </defs>
          <rect width="100%" height="100%" filter={`url(#water-${w.id})`} />
        </svg>
      ))}
    </>
  )
}

