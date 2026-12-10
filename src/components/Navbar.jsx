import { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import Brand from './Brand.jsx'
import SearchBar from './SearchBar.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import VisionMenu from './VisionMenu.jsx'

export const TABS = [
  { to: '/', label: 'Home' },
  { to: '/activities', label: 'Activities' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/signup', label: 'Sign up' },
  { to: '/about', label: 'About us' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => setOpen(false), [location.pathname])

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Brand />
        <button
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="nav-panel"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        <div id="nav-panel" className={`nav-panel${open ? ' open' : ''}`}>
          <nav aria-label="Main">
            <ul className="nav-tabs">
              {TABS.map((tab) => (
                <li key={tab.to}>
                  <NavLink to={tab.to} end={tab.to === '/'}>
                    {tab.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <SearchBar />
        </div>
        <div className="navbar-tools">
          <VisionMenu />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
