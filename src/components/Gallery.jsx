import { useRef, useState } from 'react'

// Swipeable image gallery with arrows and dots. One image = just shows the image.
export default function Gallery({ images }) {
  const track = useRef(null)
  const [index, setIndex] = useState(0)

  if (images.length === 0) return null
  if (images.length === 1) return <img className="detail-image" src={images[0]} alt="" />

  const go = (i) => {
    const el = track.current
    const n = Math.max(0, Math.min(images.length - 1, i))
    el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' })
  }

  const onScroll = () => {
    const el = track.current
    setIndex(Math.round(el.scrollLeft / el.clientWidth))
  }

  return (
    <div className="gallery">
      <div className="gallery-track" ref={track} onScroll={onScroll}>
        {images.map((src, i) => (
          <img key={i} src={src} alt={`Image ${i + 1} of ${images.length}`} loading="lazy" />
        ))}
      </div>

      <button className="gallery-btn prev" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous image">‹</button>
      <button className="gallery-btn next" onClick={() => go(index + 1)} disabled={index === images.length - 1} aria-label="Next image">›</button>

      <div className="gallery-dots">
        {images.map((_, i) => (
          <button key={i} className={i === index ? 'active' : ''} onClick={() => go(i)} aria-label={`Show image ${i + 1}`} />
        ))}
      </div>
    </div>
  )
}