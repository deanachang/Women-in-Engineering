import { useContent } from '../lib/sheets.js'
import { slugify } from '../lib/albums.js'
import { usePageTitle } from '../lib/title.js'

function initials(name) {
  return name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
}

export default function About() {
  usePageTitle('About us')
  const { data, loading, error } = useContent()

  return (
    <div className="container page">
      <header className="page-head">
        <h1>About us</h1>
        {/* TODO: replace with your own story */}
        <p>
          Women in Engineering is a student association at TU Eindhoven. We organise events that
          connect students with each other, with role models and with the industry.
        </p>
      </header>

      <section className="section">
        <div className="section-head"><h2>The board</h2></div>
        {loading && <p className="muted">Loading the board…</p>}
        {error && <p className="form-error">The board couldn't load. Refresh the page to try again.</p>}
        {data && (
          <ul className="board-grid">
            {data.board.map((m) => (
              <li className="member" key={m.id} id={`member-${m.id || slugify(m.name)}`}>
                <div className="member-frame">
                  {m.photo
                    ? <img className="member-photo" src={m.photo} alt={m.name} />
                    : <div className="member-photo" aria-hidden="true">{initials(m.name)}</div>}
                </div>
                <h3>{m.name}</h3>
                <p className="member-role">{m.role}</p>
                <p>{m.bio}</p>
                <MemberLinks email={m.email} linkedin={m.linkedin} name={m.name} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
function MemberLinks({ email, linkedin, name }) {
  const mail = String(email || '').trim()
  const li = String(linkedin || '').trim()
  if (!mail && !li) return null
  return (
    <div className="member-links">
      {mail && (
        <a href={`mailto:${mail}`} aria-label={`Email ${name}`} title="Email">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="2" y="4.5" width="20" height="15" rx="2.2" fill="currentColor" />
            <path className="flap" d="M3.2 6.2l8.8 6.6 8.8-6.6" fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      )}
      {li && (
        <a href={/^https?:\/\//i.test(li) ? li : `https://${li}`} target="_blank" rel="noreferrer" aria-label={`${name} on LinkedIn`} title="LinkedIn">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M4.5 2h15A2.5 2.5 0 0 1 22 4.5v15a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 19.5v-15A2.5 2.5 0 0 1 4.5 2zM6 9.6v8.4h2.7V9.6zM7.35 5.4a1.55 1.55 0 1 0 0 3.1 1.55 1.55 0 0 0 0-3.1zM10.6 9.6v8.4h2.7v-4.4c0-1.15.45-2 1.55-2 1.05 0 1.4.8 1.4 2V18h2.7v-5c0-2.45-1.25-3.6-3.15-3.6-1.25 0-2.1.6-2.5 1.25V9.6z" />
          </svg>
        </a>
      )}
    </div>
  )
}
