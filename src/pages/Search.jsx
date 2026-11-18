import { Link, useSearchParams } from 'react-router-dom'
import { useContent } from '../lib/sheets.js'

// Simple client-side search over activities, board and sign-up forms.
export default function Search() {
  const [params] = useSearchParams()
  const raw = params.get('q') || ''
  const q = raw.toLowerCase()
  const { data, loading } = useContent()

  if (loading) return <div className="container page"><p className="muted">Searching…</p></div>

  const matches = (obj) => JSON.stringify(Object.values(obj)).toLowerCase().includes(q)

  const results = [
    ...data.activities.filter(matches).map((a) => ({ key: a.id, label: a.title, to: `/activities/${a.id}`, kind: 'Activity' })),
    ...data.board.filter(matches).map((m) => ({ key: m.id, label: m.name, to: '/about', kind: 'Board' })),
    ...data.forms.filter((f) => f.open && matches(f)).map((f) => ({ key: f.id, label: f.title, to: `/signup/${f.id}`, kind: 'Sign-up' })),
  ]

  return (
    <div className="container page">
      <header className="page-head">
        <h1>Results for “{raw}”</h1>
        <p>{results.length} {results.length === 1 ? 'match' : 'matches'}</p>
      </header>
      {results.length === 0 ? (
        <div className="empty"><p>Nothing matches “{raw}”. Try a shorter word, or browse the activities.</p></div>
      ) : (
        <ul className="results">
          {results.map((r) => (
            <li key={r.kind + r.key}>
              <span className="kind">{r.kind}</span>
              <Link to={r.to}>{r.label}</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}