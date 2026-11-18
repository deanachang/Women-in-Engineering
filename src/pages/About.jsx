import { useContent } from '../lib/sheets.js'

function initials(name) {
  return name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
}

export default function About() {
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
              <li className="member" key={m.id}>
                {m.photo
                  ? <img className="member-photo" src={m.photo} alt={m.name} />
                  : <div className="member-photo" aria-hidden="true">{initials(m.name)}</div>}
                <h3>{m.name}</h3>
                <p className="member-role">{m.role}</p>
                <p>{m.bio}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}