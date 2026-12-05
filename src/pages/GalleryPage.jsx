import { Link } from 'react-router-dom'
import { useContent } from '../lib/sheets.js'
import { buildAlbums, formatDate } from '../lib/albums.js'

export default function GalleryPage() {
  const { data, loading, error } = useContent()
  const albums = data ? buildAlbums(data) : []

  return (
    <div className="container page">
      <header className="page-head">
        <h1>Gallery</h1>
        <p>Women in Engineering is a community for girls who are passionate about engineering. Thanks for joining our events and come get a glimpse of our memories together!</p>
      </header>

      {loading && <p className="muted">Loading albums…</p>}
      {error && <p className="form-error">The gallery couldn't load. Refresh the page to try again.</p>}
      {data && albums.length === 0 && <div className="empty"><p>Our first albums are on their way.</p></div>}

      <ul className="album-grid">
        {albums.map((album) => {
          const count = album.photos.length
          return (
            <li key={album.id}>
              <Link
                to={`/gallery/${album.id}`}
                className={`photobook${album.coverStyle.light ? ' photobook-light' : ''}`}
                style={{ '--cover-bg': album.coverStyle.bg }}
                aria-label={`Open the ${album.title} album`}
              >
                <span className="photobook-pages" aria-hidden="true" />
                <span className="photobook-cover">
                  <span className="photobook-plain" />
                  <span className="photobook-spine" aria-hidden="true" />
                  <span className="photobook-title">
                    <strong>{album.title}</strong>
                    {album.date && <span>{formatDate(album.date)}</span>}
                  </span>
                </span>
              </Link>
              <p className="photobook-caption">{count} {count === 1 ? 'memory' : 'memories'}</p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
