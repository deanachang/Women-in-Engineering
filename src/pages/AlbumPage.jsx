import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useContent } from '../lib/sheets.js'
import { buildAlbums, formatDate } from '../lib/albums.js'

const TILTS = [-1.6, 1.2, -0.8, 1.8, -1.2, 0.9, -2, 0.6]
const MAX_PER_PAGE = 2
const PATTERNS = ['stripes', 'plain', 'pastel-pink', 'plain', 'pastel-lilac', 'stripes', 'pastel-mint', 'plain', 'pastel-yellow']
const TAPES = ['top', 'top', 'corner-left', 'top', 'corner-right', 'top']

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

function buildPages(album, perView) {
  const items = album.photos.map((entry, index) => ({ ...entry, index })).filter((item) => item.image)
  const special = (item) => item.image && ['full', 'big', 'page'].includes(item.size)
  const normal = items.filter((item) => !special(item)).length
  const fixed = 1 + items.filter(special).length + (album.share ? 1 : 0)
  let photoPages = Math.ceil(normal / MAX_PER_PAGE)
  if (perView === 2 && (fixed + photoPages) % 2 === 1 && photoPages + 1 <= normal) photoPages += 1
  const singles = photoPages * MAX_PER_PAGE - normal
  const singleAt = new Set(Array.from({ length: singles }, (_, j) => Math.floor(((j + 0.5) * photoPages) / singles)))

  const pages = [{ kind: 'title' }]
  let group = []
  let made = 0
  const flush = () => {
    if (!group.length) return
    pages.push({ kind: 'collage', items: group })
    group = []
    made += 1
  }
  items.forEach((item) => {
    if (special(item)) {
      flush()
      pages.push({ kind: item.size === 'big' ? 'collage' : item.size === 'page' ? 'design' : 'full', items: [item] })
      return
    }
    group.push(item)
    if (group.length === (singleAt.has(made) ? 1 : MAX_PER_PAGE)) flush()
  })
  flush()
  if (album.share) pages.push({ kind: 'share' })
  return pages
}

export default function AlbumPage() {
  const { albumId } = useParams()
  const { data, loading, error } = useContent()
  const narrow = useNarrow()
  const [spread, setSpread] = useState(0)
  const [flip, setFlip] = useState(null)
  const [open, setOpen] = useState(null)
  const album = data ? buildAlbums(data).find((a) => a.id === albumId) : null

  const perView = narrow ? 1 : 2
  const pages = album ? buildPages(album, perView) : []
  const spreads = Math.max(1, Math.ceil(pages.length / perView))
  const current = Math.min(spread, spreads - 1)

  const turn = useCallback((to) => {
    if (flip || to < 0 || to >= spreads || to === current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSpread(to)
      return
    }
    setFlip({ dir: to > current ? 'next' : 'prev', from: current, to })
  }, [flip, current, spreads])

  const finishFlip = useCallback(() => {
    setFlip((f) => {
      if (f) setSpread(f.to)
      return null
    })
  }, [])

  useEffect(() => {
    setFlip(null)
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

  if (loading) return <div className="container page"><p className="muted">Opening the album…</p></div>
  if (error) return <div className="container page"><p className="form-error">This album couldn't load. Refresh the page to try again.</p></div>
  if (!album) {
    return (
      <div className="container page">
        <Link className="back" to="/gallery">← Back to all albums</Link>
        <div className="empty"><p>We couldn't find this album.</p></div>
      </div>
    )
  }

  const photoEntries = album.photos.filter((p) => p.image)
  const openEntry = (entry) => setOpen(album.photos.slice(0, entry.index).filter((p) => p.image).length)
  const renderPage = (i, side) => {
    const page = pages[i] || { kind: 'blank' }
    return (
      <section key={`${side}-${i}`} className={`book-page page-${page.kind} page-${side}${page.kind === 'collage' ? ` pattern-${PATTERNS[i % PATTERNS.length]}` : ''}`}>
        <PageContent page={page} pageIndex={i} album={album} onOpen={openEntry} />
        {!['blank', 'full', 'design'].includes(page.kind) && <span className="page-number">{i + 1}</span>}
      </section>
    )
  }

  return (
    <div className="container album-page">
      <Link className="back album-back" to="/gallery">← Back to all albums</Link>

      <div className="album-stage">
        <button type="button" className="page-arrow prev" onClick={() => turn(current - 1)} disabled={current === 0 || Boolean(flip)} aria-label="Previous page">‹</button>

        <div
          className={`open-book open-book-${perView}${album.coverStyle?.light ? ' open-book-light' : ''}`}
          style={{ '--cover-bg': album.coverStyle?.bg }}
        >
          <div className={`spread spread-${perView}${flip ? ' is-flipping' : ''}`}>
            {perView === 2 ? (
              <>
                {renderPage(flip ? (flip.dir === 'next' ? flip.from * 2 : flip.to * 2) : current * 2, 'left')}
                {renderPage(flip ? (flip.dir === 'next' ? flip.to * 2 + 1 : flip.from * 2 + 1) : current * 2 + 1, 'right')}
                {flip && (
                  <div className={`leaf leaf-${flip.dir}`} onAnimationEnd={(e) => e.target === e.currentTarget && finishFlip()}>
                    <div className="leaf-face leaf-front">
                      {flip.dir === 'next' ? renderPage(flip.from * 2 + 1, 'right') : renderPage(flip.from * 2, 'left')}
                    </div>
                    <div className="leaf-face leaf-back">
                      {flip.dir === 'next' ? renderPage(flip.to * 2, 'left') : renderPage(flip.to * 2 + 1, 'right')}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                {renderPage(flip ? (flip.dir === 'next' ? flip.to : flip.from) : current, 'single')}
                {flip && (
                  <div className={`leaf leaf-single-${flip.dir}`} onAnimationEnd={(e) => e.target === e.currentTarget && finishFlip()}>
                    <div className="leaf-face leaf-front">
                      {renderPage(flip.dir === 'next' ? flip.from : flip.to, 'single')}
                    </div>
                    <div className="leaf-face leaf-back">
                      <section className="book-page page-single page-blank" />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <button type="button" className="page-arrow next" onClick={() => turn(current + 1)} disabled={current >= spreads - 1 || Boolean(flip)} aria-label="Next page">›</button>
      </div>

      <p className="book-progress">{(flip ? flip.to : current) + 1} / {spreads}</p>

      {open !== null && open >= 0 && photoEntries[open] && (
        <Viewer title={album.title} photos={photoEntries} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
      )}
    </div>
  )
}

function PageContent({ page, pageIndex, album, onOpen }) {
  if (page.kind === 'blank') return null

  if (page.kind === 'title') {
    const notes = album.photos.map((p, index) => ({ ...p, index })).filter((p) => p.note)
    const meta = [formatDate(album.date), album.location].filter(Boolean).join('  ·  ')
    return (
      <div className="title-page">
        <h1>{album.title}</h1>
        {meta && <p className="title-meta">{meta}</p>}
        {(album.intro || notes.length > 0) && (
          <div className="title-notes">
            {album.intro && (
              <div className="title-note">
                <p className="handwriting">{album.intro}</p>
                {album.by && <p className="signature">{album.by}</p>}
              </div>
            )}
            {notes.map((n) => (
              <div className="title-note" key={n.index}>
                <p className="handwriting">{n.note}</p>
                {n.by && <p className="signature">{n.by}</p>}
              </div>
            ))}
          </div>
        )}
        {!album.intro && notes.length === 0 && album.cover && (
          <div className="title-cover" style={{ '--tilt': '2deg' }}>
            <Polaroid entry={{ image: album.cover, note: '', index: 1 }} alt={album.title} />
          </div>
        )}
      </div>
    )
  }

  if (page.kind === 'share') {
    return (
      <div className="share-page">
        <p className="handwriting">Were you there too? There's still room in this album for your story.</p>
        {album.share.external
          ? <a className="btn" href={album.share.href} target="_blank" rel="noreferrer">Add your memory</a>
          : <Link className="btn" to={album.share.href}>Add your memory</Link>}
      </div>
    )
  }

  if (page.kind === 'design') {
    const entry = page.items[0]
    return (
      <button type="button" className="design-page" onClick={() => onOpen(entry)} aria-label="View page larger">
        <img src={entry.image} alt={entry.note || album.title} loading="lazy" />
      </button>
    )
  }

  if (page.kind === 'full') {
    const entry = page.items[0]
    return (
      <button type="button" className="full-photo" onClick={() => onOpen(entry)} aria-label="View photo larger">
        <img src={entry.image} alt={entry.note || album.title} loading="lazy" />
        {(entry.note || entry.by) && (
          <span className="full-caption">
            {entry.note && <span className="handwriting">{entry.note}</span>}
            {entry.by && <span className="signature">{entry.by}</span>}
          </span>
        )}
      </button>
    )
  }

  const count = page.items.length
  const flipped = pageIndex % 2 === 1

  return (
    <div className={`collage collage-${count}`}>
      {page.items.map((entry, k) => {
        const side = (k === 0) !== flipped ? 'left' : 'right'
        const hasNote = false
        return (
          <div key={entry.index} className={`slot slot-${k + 1} slot-${side}${hasNote ? '' : ' no-note'}`}>
            <div className="slot-photo" style={{ '--tilt': `${TILTS[entry.index % TILTS.length]}deg` }}>
              {entry.image ? (
                <Polaroid entry={entry} alt={entry.note || album.title} onOpen={onOpen} />
              ) : (
                <div className={`postit postit-${entry.color}`}>
                  <p className="handwriting">{entry.note}</p>
                  {entry.by && <p className="signature">{entry.by}</p>}
                </div>
              )}
            </div>
            {hasNote && (
              <div className="slot-note">
                <div className={`postit postit-${entry.color}`} style={{ '--note-tilt': `${side === 'left' ? 2 : -2}deg` }}>
                  {entry.note && <p className="handwriting">{entry.note}</p>}
                  {entry.by && <p className="signature">{entry.by}</p>}
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function Polaroid({ entry, alt, onOpen }) {
  const Tag = onOpen ? 'button' : 'div'
  return (
    <Tag
      {...(onOpen ? { type: 'button', onClick: () => onOpen(entry), 'aria-label': 'View photo larger' } : {})}
      className={`polaroid tape-${TAPES[entry.index % TAPES.length]} tape-c${entry.index % 4}`}
    >
      <img src={entry.image} alt={alt} loading="lazy" />
    </Tag>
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
      <figure className="lightbox-figure album-lightbox" onClick={(e) => e.stopPropagation()}>
        <img src={photo.image} alt={photo.note || title} />
        {(photo.note || photo.by) && (
          <figcaption>
            {photo.note && <span className="handwriting">{photo.note}</span>}
            {photo.by && <span className="signature">{photo.by}</span>}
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
