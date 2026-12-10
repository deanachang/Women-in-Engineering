import { Link } from 'react-router-dom'
import { useContent } from '../lib/sheets.js'
import { spotsLabel } from '../lib/forms.js'
import { usePageTitle } from '../lib/title.js'

export default function SignUps() {
  usePageTitle('Sign up')
  const { data, loading, error } = useContent()
  const open = data?.forms?.filter((f) => f.open) ?? []

  return (
    <div className="container page">
      <header className="page-head">
        <h1>Sign up</h1>
        <p>Pick an event below and fill in the form. Spots are limited for some activities.</p>
      </header>

      {loading && <p className="muted">Loading sign-ups…</p>}
      {error && <p className="form-error">Sign-ups couldn't load. Refresh the page to try again.</p>}
      {data && open.length === 0 && (
        <div className="empty">
          <p>There are no open sign-ups right now.</p>
          <Link to="/activities" className="btn btn-ghost">See upcoming activities</Link>
        </div>
      )}
      {open.length > 0 && (
        <ul className="form-list">
          {open.map((f) => {
            const spots = spotsLabel(f)
            return (
              <li className="form-item" key={f.id}>
                <div>
                  <h2>{f.title}</h2>
                  <p>{f.description}</p>
                  {spots && <p className="spots-line">{spots}</p>}
                </div>
                <Link to={`/signup/${f.id}`} className="btn btn-primary">Sign up</Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
