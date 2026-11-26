import { Link } from 'react-router-dom'
import { getCover, getPhotos } from '../lib/images.js'
import { parseDate } from '../lib/dates.js'
import { spotsLabel } from '../lib/forms.js'

export default function ActivityCard({ activity, form, past = false }) {
  const d = parseDate(activity.date)
  const href = `/activities/${activity.id}`
  const cover = getCover(activity)
  const canSignUp = !past && form?.open
  const spots = !past ? spotsLabel(form) : null

  let button = 'Read more'
  if (past && getPhotos(activity).length) button = 'See photos'
  else if (canSignUp) button = 'Read more and sign up'

  return (
    <li className={`card${past ? ' card-past' : ''}`}>
      <div className="card-media">
        {cover
          ? <img src={cover} alt="" loading="lazy" />
          : <div className="card-placeholder" aria-hidden="true" />}
        <div className="date-tile" aria-hidden="true">
          <span className="day">{d ? d.getDate() : '–'}</span>
          <span className="month">{d ? d.toLocaleString('en-GB', { month: 'short' }) : ''}</span>
        </div>
      </div>
      <div className="card-body">
        <div className="card-tags">
          {activity.category && <span className="tag">{activity.category}</span>}
          {spots && <span className={`spots${spots === 'Full' ? ' full' : ''}`}>{spots}</span>}
        </div>
        <h3><Link to={href} className="card-link">{activity.title}</Link></h3>
        {activity.description && <p className="card-text">{activity.description}</p>}
        <dl className="card-facts">
          <div>
            <dt>When</dt>
            <dd>
              {d ? d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', ...(past ? { year: 'numeric' } : {}) }) : activity.date}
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
        <Link to={href} className={`btn btn-sm ${canSignUp ? 'btn-primary' : 'btn-ghost'}`}>
          {button}
        </Link>
      </div>
    </li>
  )
}
