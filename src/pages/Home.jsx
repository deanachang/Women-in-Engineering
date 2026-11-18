import { Link } from 'react-router-dom'
import { useContent } from '../lib/sheets.js'
import ActivityCard from '../components/ActivityCard.jsx'

export default function Home() {
  const { data } = useContent()
  const upcoming = data?.activities?.slice(0, 3) ?? []
  const partners = data?.partners ?? []
  const openForms = new Set((data?.forms ?? []).filter((f) => f.open).map((f) => f.id))

  return (
    <>
      {/* Hero: text on a plum band, circuit lines drawn on the right */}
      <section className="hero">
        <CircuitArt />
        <div className="container hero-inner">
          <h1>Women in Engineering</h1>
          <p className="hero-lead">
            Women in Engineering is an association under IEEE in student branch Eindhoven. 
          </p>
          <div className="btn-row">
            <Link to="/signup" className="btn btn-light">Sign up for an event</Link>
            <Link to="/about" className="btn btn-outline-light">Meet the board</Link>
          </div>
        </div>
      </section>

      <div className="container page">
        <section className="section">
          <div className="section-head">
            <h2>Upcoming activities</h2>
            <Link to="/activities">All activities</Link>
          </div>
          {upcoming.length > 0 ? (
            <ul className="card-grid">
              {upcoming.map((a) => (
                <ActivityCard key={a.id} activity={a} signupId={openForms.has(a.id) ? a.id : null} />
              ))}
            </ul>
          ) : (
            <div className="empty"><p>New activities are announced here first. Check back soon.</p></div>
          )}
        </section>

        {partners.length > 0 && (
          <section className="section">
            <div className="section-head"><h2>Our partners</h2></div>
            <ul className="partners">
              {partners.map((p) => (
                <li key={p.name}>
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

// Decorative circuit traces, echoing the lines in the WiE logo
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