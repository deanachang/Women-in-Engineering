import { useContent } from '../lib/sheets.js'
import { splitActivities } from '../lib/dates.js'
import { findForm } from '../lib/forms.js'
import ActivityCard from '../components/ActivityCard.jsx'
import { usePageTitle } from '../lib/title.js'

export default function Activities() {
  usePageTitle('Activities')
  const { data, loading, error } = useContent()
  const { upcoming, past } = splitActivities(data?.activities ?? [])

  return (
    <div className="container page">
      <header className="page-head">
        <h1>Activities</h1>
        <p>Talks, workshops, company visits and socials throughout the year.</p>
      </header>

      {loading && <p className="muted">Loading activities…</p>}
      {error && <p className="form-error">Activities couldn't load. Refresh the page to try again.</p>}

      {data && (
        <>
          <section className="section">
            <div className="section-head"><h2>Upcoming</h2></div>
            {upcoming.length > 0 ? (
              <ul className="card-grid">
                {upcoming.map((a) => (
                  <ActivityCard key={a.id} activity={a} form={findForm(data, a.id)} />
                ))}
              </ul>
            ) : (
              <div className="empty"><p>No activities planned yet. Follow us on Instagram to hear first.</p></div>
            )}
          </section>

          {past.length > 0 && (
            <section className="section">
              <div className="section-head"><h2>Past events</h2></div>
              <ul className="card-grid">
                {past.map((a) => (
                  <ActivityCard key={a.id} activity={a} past />
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  )
}
