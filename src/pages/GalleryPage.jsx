import { useEffect, useState } from 'react'
import { useContent } from '../lib/sheets.js'
import { splitActivities, parseDate } from '../lib/dates.js'
import { getAlbum } from '../lib/images.js'

function formatDate(value) {
  const d = parseDate(value)
  return d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : value || ''
}

function collectPhotos(data) {
  const own = (data?.gallery ?? [])
    .filter((g) => String(g.image || '').trim())
    .map((g) => ({ image: String(g.image).trim(), title: g.title, caption: g.caption, date: g.date }))
  if (own.length) return own

  return splitActivities(data?.activities ?? []).past.flatMap((a) =>
    getAlbum(a).map((src) => ({ image: src, title: a.title, caption: '', date: a.date }))
  )
}

export default function GalleryPage() {
  const { data, loading, error } = useContent()
  const [open, setOpen] = useState(null)
  const photos = collectPhotos(data)

  return (
    <div className="container page">
      <header className="page-head">
        <h1>Gallery</h1>
        <p>Moments from Women in Engineering.</p>
      </header>

      {loading && <p className="muted">Loading photos…</p>}
      {error && <p className="form-error">The gallery couldn't load. Refresh the page to try again.</p>}
      {data && photos.length === 0 && <div className="empty"><p>Photos will show up here soon.</p></div>}

      <ul className="masonry">
        {photos.map((photo, i) => (
          <li key={i}>
            <button type="button" onClick={() => setOpen(i)} aria-label={`Open ${photo.title || 'photo'}`}>
              <img src={photo.image} alt={photo.title || ''} loading="lazy" />
              {photo.title && <span className="masonry-title">{photo.title}</span>}
            </button>
          </li>
        ))}
      </ul>

      {open !== null && photos[open] && (
        <Viewer photos={photos} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
      )}
    </div>
  )
}

function Viewer({ photos, index, onChange, onClose }) {
  const photo = photos[index]

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight' && index < photos.length - 1) onChange(index + 1)
      if (e.key === 'ArrowLeft' && index > 0) onChange(index - 1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [index, photos.length, onChange, onClose])

  const go = (e, i) => {
    e.stopPropagation()
    onChange(i)
  }

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={photo.title || 'Photo'} onClick={onClose}>
      <figure className="lightbox-figure" onClick={(e) => e.stopPropagation()}>
        <img src={photo.image} alt={photo.title || ''} />
        {(photo.title || photo.caption || photo.date) && (
          <figcaption>
            {photo.title && <strong>{photo.title}</strong>}
            {photo.date && <span className="lightbox-date">{formatDate(photo.date)}</span>}
            {photo.caption && <p>{photo.caption}</p>}
          </figcaption>
        )}
      </figure>
      <button type="button" className="lightbox-close" onClick={onClose} aria-label="Close">×</button>
      {index > 0 && <button type="button" className="lightbox-btn prev" onClick={(e) => go(e, index - 1)} aria-label="Previous photo">‹</button>}
      {index < photos.length - 1 && <button type="button" className="lightbox-btn next" onClick={(e) => go(e, index + 1)} aria-label="Next photo">›</button>}
      <p className="lightbox-count">{index + 1} / {photos.length}</p>
    </div>
  )
}
