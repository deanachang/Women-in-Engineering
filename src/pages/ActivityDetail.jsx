import { useParams, Link } from 'react-router-dom'
import { useContent } from '../lib/sheets.js'
import SignUpBox from '../components/SignUpBox.jsx'

// Full page for one activity: /activities/<activity id>
// Shows the long "details" text and, if a form with the same id is open, the sign-up form.
export default function ActivityDetail() {
  const { activityId } = useParams()
  const { data, loading, error } = useContent()

  if (loading) return <div className="container page"><p className="muted">Loading…</p></div>
  if (error) return <div className="container page"><p className="form-error">This activity couldn't load. Refresh the page to try again.</p></div>

  const activity = data.activities.find((a) => a.id === activityId)
  if (!activity) {
    return (
      <div className="container page">
        <div className="empty">
          <p>This activity doesn't exist.</p>
          <Link to="/activities" className="btn btn-ghost">See all activities</Link>
        </div>
      </div>
    )
  }

  const form = data.forms.find((f) => f.id === activity.id)
  const d = new Date(activity.date)
  const valid = !isNaN(d)

  // All images from the image cell (separated by |)
  const images = (activity.image || '').split('|').map((s) => s.trim()).filter(Boolean)

  return (
    <div className="container page">
      <Link to="/activities" className="back">All activities</Link>

      <div className="detail">
        <article>
          {activity.category && <span className="tag">{activity.category}</span>}
          <h1>{activity.title}</h1>

          <dl className="card-facts detail-facts">
            <div>
              <dt>When</dt>
              <dd>
                {valid ? d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : activity.date}
                {activity.time && `, ${activity.time}`}
              </dd>
            </div>
            {activity.location && (
              <div>
                <dt>Where</dt>
                <dd>{activity.location}</dd>
              </div>
            )}
          </dl>

          {images[0] && <img className="detail-image" src={images[0]} alt="" />}
          {images.length > 1 && (
            <div className="gallery">
              {images.slice(1).map((src) => <img key={src} src={src} alt="" loading="lazy" />)}
            </div>
          )}

          <div className="detail-text">
            {activity.details || activity.description}
          </div>
        </article>

        <aside>
          <h2>Sign up</h2>
          {form && form.open ? (
            <SignUpBox form={form} />
          ) : (
            <div className="empty">
              <p>{form ? 'Sign-ups for this activity have closed.' : 'No sign-up needed. Just show up!'}</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}