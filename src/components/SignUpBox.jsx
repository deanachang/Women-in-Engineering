import { useState } from 'react'
import { Link } from 'react-router-dom'
import { submitSignup } from '../lib/sheets.js'

const GENERIC_ERROR = "Your sign-up didn't go through. Check your connection and try again."

export default function SignUpBox({ form }) {
  const [values, setValues] = useState({})
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [waitlistPos, setWaitlistPos] = useState(null)

  function update(name, value) {
    setValues((v) => ({ ...v, [name]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus('sending')
    setError('')
    try {
      const result = await submitSignup(form.id, values)
      if (result?.waitlist) setWaitlistPos(result.position)
      setStatus('done')
    } catch (err) {
      const msg = String(err?.message || '')
      setError(/full|closed/i.test(msg) ? msg : GENERIC_ERROR)
      setStatus('error')
    }
  }

  if (status === 'done') {
    return (
      <div className="form-card success">
        <div className="success-ring" aria-hidden="true">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5 9-10" /></svg>
        </div>
        <h2>{waitlistPos ? "You're on the waitlist" : "You're signed up"}</h2>
        <p>
          {waitlistPos
            ? `This event is full, so you're number ${waitlistPos} on the waitlist. We'll email you if a spot opens up.`
            : "We've saved your spot."}
        </p>
        <Link to="/activities" className="btn btn-ghost">Back to activities</Link>
      </div>
    )
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      {form.fields.map((field) => {
        const id = `f-${field.name.replace(/\W+/g, '-')}`
        const common = {
          id,
          required: field.required,
          value: values[field.name] ?? '',
          onChange: (e) => update(field.name, e.target.value),
        }
        if (field.type === 'radio') {
          return (
            <fieldset className="field" key={field.name}>
              <legend className="field-label">
                {field.name}{field.required && <span className="req"> *</span>}
              </legend>
              <div className="choices">
                {field.options.map((opt) => (
                  <label className="choice" key={opt}>
                    <input
                      type="radio"
                      name={id}
                      value={opt}
                      required={field.required}
                      checked={values[field.name] === opt}
                      onChange={() => update(field.name, opt)}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )
        }
        return (
          <div className="field" key={field.name}>
            <label className="field-label" htmlFor={id}>
              {field.name}{field.required && <span className="req"> *</span>}
            </label>
            {field.type === 'textarea' ? (
              <textarea {...common} />
            ) : field.type === 'select' ? (
              <select {...common}>
                <option value="" disabled>Choose…</option>
                {field.options.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            ) : (
              <input type={field.type || 'text'} {...common} />
            )}
          </div>
        )
      })}
      <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
        {status === 'sending' ? 'Signing up…' : form.full ? 'Join waitlist' : 'Sign up'}
      </button>
      {status === 'error' && <p className="form-error">{error}</p>}
    </form>
  )
}
