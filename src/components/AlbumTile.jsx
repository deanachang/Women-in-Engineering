import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDate } from '../lib/albums.js'

const SLIDE_MS = 3500

export default function AlbumTile({ album, offset = 0 }) {
  const images = album.photos.map((p) => p.image).filter(Boolean)
  if (!images.length && album.cover) images.push(album.cover)
  const [index, setIndex] = useState(0)
  const [prev, setPrev] = useState(null)
  const [visible, setVisible] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setVisible(true); return }
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!visible || images.length < 2) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    let timer = setTimeout(function tick() {
      setIndex((i) => {
        setPrev(i)
        return (i + 1) % images.length
      })
      timer = setTimeout(tick, SLIDE_MS)
    }, SLIDE_MS + offset)
    return () => clearTimeout(timer)
  }, [visible, images.length, offset])

  useEffect(() => {
    if (images.length < 2) return
    const img = new Image()
    img.src = images[(index + 1) % images.length]
  }, [index, images])

  return (
    <Link
      ref={ref}
      to={`/gallery/${album.id}`}
      className="album-tile"
      style={{ '--cover-bg': album.coverStyle.bg }}
      aria-label={`Open the ${album.title} album`}
    >
      {prev !== null && images[prev] && (
        <img key={`p${prev}`} src={images[prev]} alt="" className="album-tile-img is-leaving" />
      )}
      {images[index] && (
        <img key={`c${index}`} src={images[index]} alt="" className={`album-tile-img${visible ? ' is-active' : ''}`} />
      )}
      <span className="album-tile-text">
        <strong>{album.title}</strong>
        {album.date && <span>{formatDate(album.date)}</span>}
      </span>
    </Link>
  )
}
