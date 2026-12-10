import { useParams, Link } from 'react-router-dom'
import { useContent } from '../lib/sheets.js'
import SignUpBox from '../components/SignUpBox.jsx'
import { usePageTitle } from '../lib/title.js'

export default function SignUpForm() {
  const { formId } = useParams()
  const { data, loading, error } = useContent()
  usePageTitle(data?.forms?.find((f) => f.id === formId)?.title ? `Sign up for ${data.forms.find((f) => f.id === formId).title}` : 'Sign up')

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
    let message = "This sign-up doesn't exist."
    if (form) message = 'This sign-up has closed.'

    return (
      <div className="empty">
        <p>{message}</p>
        <Link to="/signup" className="btn btn-ghost">See open sign-ups</Link>
      </div>
    )
  }

  const description = form.description || activity?.description

  return (
    <div className="form-layout">
      <div>
        <Link to="/signup" className="back">All sign-ups</Link>
        <h1>{form.title}</h1>
        {description && <p className="muted detail-text">{description}</p>}
        {form.spotsLeft !== null && form.spotsLeft !== undefined && (
          <p className="muted">
            {form.full
              ? 'This event is full. You can still sign up for the waitlist.'
              : `${form.spotsLeft} ${form.spotsLeft === 1 ? 'spot' : 'spots'} left`}
          </p>
        )}
        {activity && <Link to={`/activities/${activity.id}`}>More about this activity</Link>}
      </div>
      <SignUpBox form={form} />
    </div>
  )
}