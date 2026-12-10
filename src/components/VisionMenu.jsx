import { useEffect, useRef, useState } from 'react'

const MODES = [
  { id: '', label: 'Default colours', note: 'The standard WiE purple' },
  { id: 'rg', label: 'Red and green', note: 'For protanopia and deuteranopia' },
  { id: 'by', label: 'Blue and yellow', note: 'For tritanopia' },
  { id: 'hc', label: 'High contrast', note: 'Black and white, for no colour vision or low vision' },
]

function current() {
  if (typeof document === 'undefined') return ''
  return document.documentElement.getAttribute('data-vision') || ''
}

export default function VisionMenu() {
  const [mode, setMode] = useState(current)
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('theme-switching')
    if (mode) root.setAttribute('data-vision', mode)
    else root.removeAttribute('data-vision')
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')))
    try {
      if (mode) localStorage.setItem('vision', mode)
      else localStorage.removeItem('vision')
    } catch (err) {
      return
    }
  }, [mode])

  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="vision" ref={ref}>
      <button
        type="button"
        className="theme-toggle"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Colour vision settings"
        title="Colour vision"
        onClick={() => setOpen((o) => !o)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3.2" />
        </svg>
      </button>
      {open && (
        <ul className="vision-menu" role="menu">
          {MODES.map((m) => (
            <li key={m.id || 'default'}>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={mode === m.id}
                onClick={() => { setMode(m.id); setOpen(false) }}
              >
                <strong>{m.label}</strong>
                <span>{m.note}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
