import { Link } from 'react-router-dom'

// Logo + name. Used in the navbar and footer.
export default function Brand() {
  return (
    <Link to="/" className="brand">
      <img src="/logo.jpg" alt="" />
      <span className="brand-text">
        <span className="brand-name">Women in Engineering</span>
        <span className="brand-sub">TU Eindhoven</span>
      </span>
    </Link>
  )
}