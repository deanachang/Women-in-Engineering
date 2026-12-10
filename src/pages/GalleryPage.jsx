import { Link } from 'react-router-dom'
import { useContent } from '../lib/sheets.js'
import { buildAlbums } from '../lib/albums.js'
import AlbumTile from '../components/AlbumTile.jsx'
import { usePageTitle } from '../lib/title.js'

export default function GalleryPage() {
  usePageTitle('Gallery')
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

      <ul className="album-tiles">
        {albums.map((album, i) => (
          <li key={album.id}>
            <AlbumTile album={album} offset={(i % 4) * 600} />
          </li>
        ))}
      </ul>
    </div>
  )
}
