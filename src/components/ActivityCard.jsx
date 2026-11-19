import { Link } from 'react-router-dom'

// One activity as a card. The whole title links to the activity's own page.
export default function ActivityCard({ activity, signupId }) {
  const d = new Date(activity.date)
  const valid = !isNaN(d)
  const href = `/activities/${activity.id}`

  // The image cell can hold several links separated by |. The card only shows the first one.
  const images = (activity.image || '').split('|').map((s) => s.trim()).filter(Boolean)

  return (
    <li className="card">
      <div className="card-media">
        {images[0]
          ? <img src={images[0]} alt="" loading="lazy" />
          : <div className="card-placeholder" aria-hidden="true" />}
        <div className="date-tile" aria-hidden="true">
          <span className="day">{valid ? d.getDate() : '–'}</span>
          <span className="month">{valid ? d.toLocaleString('en-GB', { month: 'short' }) : ''}</span>
        </div>
      </div>
      <div className="card-body">
        {activity.category && <span className="tag">{activity.category}</span>}
        <h3><Link to={href} className="card-link">{activity.title}</Link></h3>
        {activity.description && <p className="card-text">{activity.description}</p>}
        <dl className="card-facts">
          <div>
            <dt>When</dt>
            <dd>
              {valid ? d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' }) : activity.date}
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
        <Link to={href} className={`btn btn-sm ${signupId ? 'btn-primary' : 'btn-ghost'}`}>
          {signupId ? 'Read more and sign up' : 'Read more'}
        </Link>
      </div>
    </li>
  )
}