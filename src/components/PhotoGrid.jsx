import { useEffect, useState } from 'react'

export default function PhotoGrid({ images }) {
  const [open, setOpen] = useState(null)

  useEffect(() => {
    if (open === null) return
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen((i) => Math.min(images.length - 1, i + 1))
      if (e.key === 'ArrowLeft') setOpen((i) => Math.max(0, i - 1))
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, images.length])

  if (images.length === 0) return null

  const show = (e, i) => {
    e.stopPropagation()
    setOpen(i)
  }

  return (
    <>
      <ul className="photo-grid">
        {images.map((src, i) => (
          <li key={i}>
            <button type="button" onClick={() => setOpen(i)} aria-label={`Open photo ${i + 1} of ${images.length}`}>
              <img src={src} alt="" loading="lazy" />
            </button>
          </li>
        ))}
      </ul>

      {open !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setOpen(null)}>
          <img src={images[open]} alt="" onClick={(e) => e.stopPropagation()} />
          <button type="button" className="lightbox-close" onClick={() => setOpen(null)} aria-label="Close">×</button>
          {open > 0 && (
            <button type="button" className="lightbox-btn prev" onClick={(e) => show(e, open - 1)} aria-label="Previous photo">‹</button>
          )}
          {open < images.length - 1 && (
            <button type="button" className="lightbox-btn next" onClick={(e) => show(e, open + 1)} aria-label="Next photo">›</button>
          )}
          <p className="lightbox-count">{open + 1} / {images.length}</p>
        </div>
      )}
    </>
  )
}
