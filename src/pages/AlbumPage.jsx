import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useContent } from '../lib/sheets.js'
import { buildAlbums, formatDate } from '../lib/albums.js'
import { usePageTitle } from '../lib/title.js'

export default function AlbumPage() {
  const { albumId } = useParams()
  const { data, loading, error } = useContent()
  const [open, setOpen] = useState(null)
  const [origin, setOrigin] = useState(null)

  const album = data ? buildAlbums(data).find((a) => a.id === albumId) : null
  const photos = album ? album.photos.filter((p) => p.image) : []
  usePageTitle(album ? `${album.title} album` : 'Gallery')

  function openAt(i, e) {
    const r = e.currentTarget.getBoundingClientRect()
    setOrigin({ x: r.left + r.width / 2, y: r.top + r.height / 2, s: Math.max(r.width / window.innerWidth, 0.08) })
    setOpen(i)
  }

  if (loading) return <div className="container page"><p className="muted">Loading album…</p></div>
  if (error) return <div className="container page"><p className="form-error">This album couldn't load. Refresh the page to try again.</p></div>
  if (!album) {
    return (
      <div className="container page">
        <div className="empty">
          <p>This album doesn't exist.</p>
          <Link to="/gallery" className="btn btn-ghost">Back to the gallery</Link>
        </div>
      </div>
    )
  }

  const meta = [formatDate(album.date), album.location].filter(Boolean).join(' · ')
  const hero = album.cover || photos[0]?.image

  return (
    <div className="container page apple-album">
      <Link to="/gallery" className="back">← Back to gallery</Link>

      <header className="apple-hero" style={{ '--cover-bg': album.coverStyle.bg }}>
        {hero && <img src={hero} alt="" className="apple-hero-img" />}
        <div className="apple-hero-text">
          <h1>{album.title}</h1>
          {meta && <p>{meta}</p>}
        </div>
      </header>

      {album.intro && (
        <section className="apple-note">
          <p className="apple-note-text">{album.intro}</p>
          {album.by && <p className="apple-note-by">With love, {album.by}</p>}
        </section>
      )}

      <div className="apple-section-head">
        <h2>Photos</h2>
        <span>{photos.length} {photos.length === 1 ? 'photo' : 'photos'}</span>
      </div>

      {photos.length === 0 && <div className="empty"><p>Photos are on their way.</p></div>}

      <ul className="apple-grid">
        {photos.map((p, i) => (
          <li key={i} id={`photo-${i}`} className={i % 10 === 0 && photos.length > 4 ? 'is-feature' : ''}>
            <button type="button" onClick={(e) => openAt(i, e)} aria-label={`Open photo ${i + 1} of ${photos.length}`}>
              <img src={p.image} alt="" loading="lazy" />
            </button>
          </li>
        ))}
      </ul>

      {album.share && (
        <div className="apple-album-share">
          {album.share.external
            ? <a className="btn" href={album.share.href} target="_blank" rel="noreferrer">Add your memory</a>
            : <Link className="btn" to={album.share.href}>Add your memory</Link>}
        </div>
      )}

      {open !== null && (
        <Viewer
          title={album.title}
          photos={photos}
          index={open}
          origin={origin}
          onChange={setOpen}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  )
}

function Viewer({ title, photos, index, origin, onChange, onClose }) {
  const [closing, setClosing] = useState(false)
  const touch = useRef(null)
  const stripRef = useRef(null)
  const photo = photos[index]

  const go = useCallback((i) => {
    if (i >= 0 && i < photos.length) onChange(i)
  }, [photos.length, onChange])

  const close = useCallback(() => {
    setClosing(true)
    setTimeout(onClose, 260)
  }, [onClose])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') go(index + 1)
      if (e.key === 'ArrowLeft') go(index - 1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [index, go, close])

  useEffect(() => {
    const active = stripRef.current?.querySelector('.is-current')
    active?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
  }, [index])

  function onTouchStart(e) {
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }

  function onTouchEnd(e) {
    if (!touch.current) return
    const dx = e.changedTouches[0].clientX - touch.current.x
    const dy = e.changedTouches[0].clientY - touch.current.y
    touch.current = null
    if (Math.abs(dy) > 90 && Math.abs(dy) > Math.abs(dx)) return close()
    if (Math.abs(dx) > 50) go(dx < 0 ? index + 1 : index - 1)
  }

  const style = origin
    ? { '--ox': `${origin.x}px`, '--oy': `${origin.y}px`, '--os': origin.s }
    : undefined

  return (
    <div
      className={`apple-viewer${closing ? ' is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} photo viewer`}
      style={style}
    >
      <div className="apple-viewer-bar">
        <button type="button" className="apple-viewer-close" onClick={close}>Done</button>
        <span>{index + 1} of {photos.length}</span>
      </div>

      <div className="apple-viewer-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onClick={close}>
        <img key={index} src={photo.image} alt="" onClick={(e) => e.stopPropagation()} />
        {index > 0 && (
          <button type="button" className="apple-viewer-arrow prev" onClick={(e) => { e.stopPropagation(); go(index - 1) }} aria-label="Previous photo">‹</button>
        )}
        {index < photos.length - 1 && (
          <button type="button" className="apple-viewer-arrow next" onClick={(e) => { e.stopPropagation(); go(index + 1) }} aria-label="Next photo">›</button>
        )}
      </div>

      {photo.note && (
        <p className="apple-viewer-note">
          {photo.note}{photo.by && <span> {photo.by}</span>}
        </p>
      )}

      <div className="apple-viewer-strip" ref={stripRef}>
        {photos.map((p, i) => (
          <button
            type="button"
            key={i}
            className={i === index ? 'is-current' : ''}
            onClick={() => go(i)}
            aria-label={`Photo ${i + 1}`}
          >
            <img src={p.image} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  )
}
