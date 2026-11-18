import { Link } from 'react-router-dom'
import Brand from './Brand.jsx'
import { TABS } from './Navbar.jsx'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-about">
          <Brand />
          <p>A student community for women and allies in engineering at TU/e.</p>
        </div>
        <div>
          <h2>Pages</h2>
          <ul>
            {TABS.map((tab) => (
              <li key={tab.to}><Link to={tab.to}>{tab.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Get in touch</h2>
          <ul>
            {/* TODO: replace with real links */}
            <li><a href="t.y.chang@student.tue.nl">Email us</a></li>
            <li><a href="https://www.instagram.com/wie.ieee.sbe/">Instagram</a></li>
            <li><a href="https://www.linkedin.com/company/111343518">LinkedIn</a></li>
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        © {new Date().getFullYear()} Women in Engineering, TU Eindhoven
      </div>
    </footer>
  )
}