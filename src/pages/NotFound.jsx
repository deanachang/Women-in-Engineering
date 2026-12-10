import { Link } from 'react-router-dom'
import { usePageTitle } from '../lib/title.js'

export default function NotFound() {
  usePageTitle('Page not found')
  return (
    <div className="container page">
      <div className="empty">
        <h1>This page doesn't exist</h1>
        <p>The link may be old, or the page has moved.</p>
        <Link to="/" className="btn btn-primary">Go to the homepage</Link>
      </div>
    </div>
  )
}