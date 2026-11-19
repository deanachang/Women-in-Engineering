import { useParams, Link } from 'react-router-dom'
import { useContent } from '../lib/sheets.js'
import SignUpBox from '../components/SignUpBox.jsx'

// Stand-alone page for one sign-up form: /signup/<form id>
export default function SignUpForm() {
  const { formId } = useParams()
  const { data, loading, error } = useContent()

  return (
    <div className="container page">
      {loading && <p className="muted">Loading form…</p>}
      {error && <p className="form-error">This form couldn't load. Refresh the page to try again.</p>}
      {data && (
        <Content
          form={data.forms.find((f) => f.id === formId)}
          activity={data.activities.find((a) => a.id === formId)}
        />
      )}
    </div>
  )
}

function Content({ form, activity }) {
  if (!form || !form.open) {
    return (
      <div className="empty">
        <p>{form ? 'This sign-up has closed.' : "This sign-up doesn't exist."}</p>
        <Link to="/signup" className="btn btn-ghost">See open sign-ups</Link>
      </div>
    )
  }

  // Use the form's own description if filled in, otherwise the activity's
  const description = form.description || activity?.description

  return (
    <div className="form-layout">
      <div>
        <Link to="/signup" className="back">All sign-ups</Link>
        <h1>{form.title}</h1>
        {description && <p className="muted detail-text">{description}</p>}
        {activity && <Link to={`/activities/${activity.id}`}>More about this activity</Link>}
      </div>
      <SignUpBox form={form} />
    </div>
  )
}