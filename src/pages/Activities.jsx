import { useContent } from '../lib/sheets.js'
import ActivityCard from '../components/ActivityCard.jsx'

export default function Activities() {
  const { data, loading, error } = useContent()
  const openForms = new Set((data?.forms ?? []).filter((f) => f.open).map((f) => f.id))

  return (
    <div className="container page">
      <header className="page-head">
        <h1>Activities</h1>
        <p>Talks, workshops, company visits and socials throughout the year.</p>
      </header>

      {loading && <p className="muted">Loading activities…</p>}
      {error && <p className="form-error">Activities couldn't load. Refresh the page to try again.</p>}
      {data && (
        data.activities.length > 0 ? (
          <ul className="card-grid">
            {data.activities.map((a) => (
              <ActivityCard key={a.id} activity={a} signupId={openForms.has(a.id) ? a.id : null} />
            ))}
          </ul>
        ) : (
          <div className="empty"><p>No activities planned yet. Follow us on Instagram to hear first.</p></div>
        )
      )}
    </div>
  )
}