import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useContent } from '../lib/sheets.js'
import { buildAlbums, formatDate, tilt } from '../lib/albums.js'

const PER_PAGE = 2

function useNarrow(query = '(max-width: 760px)') {
  const get = () => typeof window !== 'undefined' && window.matchMedia(query).matches
  const [narrow, setNarrow] = useState(get)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setNarrow(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return narrow
}

function buildPages(album) {
  const pages = [{ kind: 'title' }]
  const items = album.photos.map((entry, index) => ({ ...entry, index }))
  for (let i = 0; i < items.length; i += PER_PAGE) pages.push({ kind: 'entries', items: items.slice(i, i + PER_PAGE) })
  if (album.share) pages.push({ kind: 'share' })
  return pages
}

export default function AlbumPage() {
  const { albumId } = useParams()
  const { data, loading, error } = useContent()
  const narrow = useNarrow()
  const [spread, setSpread] = useState(0)
  const [dir, setDir] = useState('next')
  const [open, setOpen] = useState(null)
  const album = data ? buildAlbums(data).find((a) => a.id === albumId) : null

  const pages = album ? buildPages(album) : []
  const perView = narrow ? 1 : 2
  const spreads = Math.max(1, Math.ceil(pages.length / perView))
  const current = Math.min(spread, spreads - 1)

  const turn = useCallback((to) => {
    if (to < 0 || to >= spreads) return
    setDir(to > current ? 'next' : 'prev')
    setSpread(to)
  }, [current, spreads])

  useEffect(() => {
    setSpread((s) => (narrow ? s * 2 : Math.floor(s / 2)))
  }, [narrow])

  useEffect(() => {
    if (open !== null) return
    const onKey = (e) => {
      if (e.key === 'ArrowRight') turn(current + 1)
      if (e.key === 'ArrowLeft') turn(current - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, turn, current])

  if (loading) return <div className="container page"><p className="muted">Opening the book…</p></div>
  if (error) return <div className="container page"><p className="form-error">This book couldn't load. Refresh the page to try again.</p></div>
  if (!album) {
    return (
      <div className="container page">
        <Link className="back" to="/gallery">← Back to the bookshelf</Link>
        <div className="empty"><p>We couldn't find this book.</p></div>
      </div>
    )
  }

  const visible = pages.slice(current * perView, current * perView + perView)
  while (visible.length < perView) visible.push({ kind: 'blank' })
  const photoEntries = album.photos.filter((p) => p.image)

  return (
    <div className="container page album-page">
      <Link className="back" to="/gallery">← Back to the bookshelf</Link>

      <div className={`open-book book-${album.color}`}>
        <div className={`spread spread-${perView} turn-${dir}`} key={`${current}-${perView}`}>
          {visible.map((page, k) => {
            const number = current * perView + k + 1
            return (
              <section key={k} className={`book-page ${k === 0 ? 'page-left' : 'page-right'}`}>
                <PageContent page={page} album={album} onOpen={(entry) => setOpen(album.photos.slice(0, entry.index).filter((p) => p.image).length)} />
                {page.kind !== 'blank' && <span className="page-number">{number}</span>}
              </section>
            )
          })}
        </div>
      </div>

      <nav className="book-nav" aria-label="Turn pages">
        <button type="button" className="btn btn-sm" onClick={() => turn(current - 1)} disabled={current === 0}>‹ Previous page</button>
        <span className="hand book-progress">{current + 1} of {spreads}</span>
        <button type="button" className="btn btn-sm" onClick={() => turn(current + 1)} disabled={current >= spreads - 1}>Next page ›</button>
      </nav>

      {open !== null && open >= 0 && photoEntries[open] && (
        <Viewer title={album.title} photos={photoEntries} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
      )}
    </div>
  )
}

function PageContent({ page, album, onOpen }) {
  if (page.kind === 'blank') return <div className="page-blank hand">the end ♡</div>

  if (page.kind === 'title') {
    const meta = [formatDate(album.date), album.location].filter(Boolean).join(' · ')
    return (
      <div className="title-page">
        {meta && <p className="title-meta">{meta}</p>}
        <h1 className="hand">{album.title}</h1>
        {album.cover && (
          <div className="taped-photo title-photo" style={{ '--tilt': '-2deg' }}>
            <span className="tape" aria-hidden="true" />
            <img src={album.cover} alt={album.title} />
          </div>
        )}
        {album.intro && <p className="hand journal">{album.intro}</p>}
        {album.by && <p className="signature">♡ {album.by}</p>}
      </div>
    )
  }

  if (page.kind === 'share') {
    return (
      <div className="share-page">
        <div className="sticky sticky-pink" style={{ '--note-tilt': '-2deg' }}>
          <p className="hand">Were you there too? There's still room in this book for your story!</p>
          {album.share.external
            ? <a className="btn" href={album.share.href} target="_blank" rel="noreferrer">Add your memory</a>
            : <Link className="btn" to={album.share.href}>Add your memory</Link>}
        </div>
      </div>
    )
  }

  return (
    <div className="page-entries">
      {page.items.map((entry) => (
        entry.image ? (
          <figure key={entry.index} className={`entry entry-photo${entry.index % 2 ? ' entry-flip' : ''}`} style={{ '--tilt': `${tilt(entry.index)}deg`, '--note-tilt': `${tilt(entry.index + 3)}deg` }}>
            <button type="button" className="taped-photo" onClick={() => onOpen(entry)} aria-label="Open photo">
              <span className="tape" aria-hidden="true" />
              <img src={entry.image} alt={entry.note || album.title} loading="lazy" />
            </button>
            {(entry.note || entry.by) && (
              <figcaption className={`sticky sticky-${entry.color}`}>
                {entry.note && <p className="hand">{entry.note}</p>}
                {entry.by && <p className="signature">♡ {entry.by}</p>}
              </figcaption>
            )}
          </figure>
        ) : (
          <div key={entry.index} className="entry entry-text">
            <p className="hand journal">{entry.note}</p>
            {entry.by && <p className="signature">♡ {entry.by}</p>}
          </div>
        )
      ))}
    </div>
  )
}

function Viewer({ title, photos, index, onChange, onClose }) {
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
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <figure className="lightbox-figure lightbox-scrap" onClick={(e) => e.stopPropagation()}>
        <img src={photo.image} alt={photo.note || title} />
        {(photo.note || photo.by) && (
          <figcaption className={`sticky sticky-${photo.color}`}>
            {photo.note && <p className="hand">{photo.note}</p>}
            {photo.by && <p className="signature">♡ {photo.by}</p>}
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
