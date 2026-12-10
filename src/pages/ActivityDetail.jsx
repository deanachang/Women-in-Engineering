import { useParams, Link } from 'react-router-dom'
import { useContent } from '../lib/sheets.js'
import SignUpBox from '../components/SignUpBox.jsx'
import Gallery from '../components/Gallery.jsx'
import PhotoGrid from '../components/PhotoGrid.jsx'
import { getImages, getPhotos } from '../lib/images.js'
import { parseDate, isPast } from '../lib/dates.js'
import { findForm, spotsLabel } from '../lib/forms.js'
import { usePageTitle } from '../lib/title.js'

export default function ActivityDetail() {
  const { activityId } = useParams()
  const { data, loading, error } = useContent()
  usePageTitle(data?.activities?.find((a) => a.id === activityId)?.title || 'Activities')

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

  const form = findForm(data, activity.id)
  const d = parseDate(activity.date)
  const past = isPast(activity)
  const images = getImages(activity)
  const photos = getPhotos(activity)

  return (
    <div className="container page">
      <Link to="/activities" className="back">All activities</Link>

      <div className="detail">
        <article>
          <div className="card-tags">
            {activity.category && <span className="tag">{activity.category}</span>}
            {past && <span className="tag tag-past">Past event</span>}
          </div>
          <h1>{activity.title}</h1>

          <dl className="card-facts detail-facts">
            <div>
              <dt>When</dt>
              <dd>
                {d ? d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : activity.date}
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

          <Gallery images={images} />

          <div className="detail-text" id="details">
            {activity.details || activity.description}
          </div>
        </article>

        <aside>
          <SignUpSide past={past} form={form} hasPhotos={photos.length > 0} />
        </aside>
      </div>

      {photos.length > 0 && (
        <section className="section">
          <div className="section-head"><h2>Photos</h2></div>
          <PhotoGrid images={photos} />
        </section>
      )}
    </div>
  )
}

function SignUpSide({ past, form, hasPhotos }) {
  if (past) {
    return (
      <div className="empty">
        <p>This event has passed.{hasPhotos ? ' Scroll down for photos.' : ''}</p>
        <Link to="/activities" className="btn btn-ghost">See upcoming activities</Link>
      </div>
    )
  }

  if (form?.open) {
    const spots = spotsLabel(form)
    return (
      <>
        <h2>Sign up</h2>
        {spots && <p className="spots-line">{spots}</p>}
        <SignUpBox form={form} />
      </>
    )
  }

  let message = 'No sign-up needed. Just show up!'
  if (form) message = 'Sign-ups for this activity have closed.'

  return (
    <>
      <h2>Sign up</h2>
      <div className="empty"><p>{message}</p></div>
    </>
  )
}
