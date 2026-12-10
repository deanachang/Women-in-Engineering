import { Link, useSearchParams } from 'react-router-dom'
import { useContent } from '../lib/sheets.js'
import { buildAlbums, slugify } from '../lib/albums.js'
import { usePageTitle } from '../lib/title.js'

const PAGES = [
  { title: 'Home', to: '/', text: 'Women in Engineering is an association under IEEE in student branch Eindhoven.' },
  { title: 'Activities', to: '/activities', text: 'Talks, workshops, company visits and socials throughout the year.' },
  { title: 'Gallery', to: '/gallery', text: 'Women in Engineering is a community for girls who are passionate about engineering. Thanks for joining our events and come get a glimpse of our memories together!' },
  { title: 'Sign up', to: '/signup', text: 'Pick an event below and fill in the form. Spots are limited for some activities.' },
  { title: 'About us', to: '/about', text: 'Women in Engineering is a student association at TU Eindhoven. We organise events that connect students with each other, with role models and with the industry.' },
]

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function sentencesWith(text, q) {
  const lower = q.toLowerCase()
  return String(text || '')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s && s.toLowerCase().includes(lower))
}

function clip(sentence, q, size = 170) {
  if (sentence.length <= size) return sentence
  const at = sentence.toLowerCase().indexOf(q.toLowerCase())
  const start = Math.max(0, at - Math.floor(size / 3))
  const end = Math.min(sentence.length, start + size)
  return (start > 0 ? '…' : '') + sentence.slice(start, end).trim() + (end < sentence.length ? '…' : '')
}

function Highlight({ text, q }) {
  const parts = text.split(new RegExp(`(${escapeRe(q)})`, 'gi'))
  return parts.map((p, i) => (p.toLowerCase() === q.toLowerCase() ? <mark key={i}>{p}</mark> : p))
}

function collect(fields, q) {
  const snippets = []
  let hit = false
  for (const f of fields) {
    const value = String(f || '')
    if (!value.toLowerCase().includes(q.toLowerCase())) continue
    hit = true
    for (const s of sentencesWith(value, q)) snippets.push(clip(s, q))
  }
  return hit ? snippets : null
}

export default function Search() {
  const [params] = useSearchParams()
  const raw = (params.get('q') || '').trim()
  const { data, loading } = useContent()
  usePageTitle(raw ? `Search results for “${raw}”` : 'Search')

  if (loading) return <div className="container page"><p className="muted">Searching…</p></div>

  const results = []
  const add = (kind, title, to, fields) => {
    const snippets = collect([title, ...fields], raw)
    if (snippets) results.push({ kind, title, to, snippets })
  }

  if (raw && data) {
    for (const a of data.activities ?? []) {
      const inDetails = [a.details, a.description].some((v) => String(v || '').toLowerCase().includes(raw.toLowerCase()))
      add('Activity', a.title, `/activities/${a.id}${inDetails ? '#details' : ''}`, [a.description, a.details, a.location, a.category, a.date])
    }
    for (const f of (data.forms ?? []).filter((f) => f.open)) {
      add('Sign up', f.title, `/signup/${f.id}`, [f.description])
    }
    for (const album of buildAlbums(data)) {
      add('Album', album.title, `/gallery/${album.id}`, [album.intro, album.location, album.by])
      const photos = album.photos.filter((p) => p.image)
      photos.forEach((p, i) => {
        if (p.note) add('Photo note', album.title, `/gallery/${album.id}#photo-${i}`, [p.note, p.by])
      })
    }
    for (const m of data.board ?? []) {
      add('Board', m.name, `/about#member-${m.id || slugify(m.name)}`, [m.role, m.bio])
    }
    for (const p of data.partners ?? []) {
      add('Partner', p.name, `/#partner-${slugify(p.name)}`, [])
    }
    for (const page of PAGES) add('Page', page.title, page.to, [page.text])
  }

  const seen = new Set()
  const unique = results.filter((r) => {
    const k = r.kind + r.to
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })

  return (
    <div className="container page">
      <header className="page-head">
        <h1>Results for “{raw}”</h1>
        <p>{unique.length} {unique.length === 1 ? 'match' : 'matches'}</p>
      </header>
      {unique.length === 0 ? (
        <div className="empty"><p>Nothing matches “{raw}”. Try a shorter word, or browse the activities.</p></div>
      ) : (
        <ul className="results">
          {unique.map((r) => (
            <li key={r.kind + r.to}>
              <span className="kind">{r.kind}</span>
              <div className="result-body">
                <Link to={r.to} state={{ fromSearch: true }}><Highlight text={r.title} q={raw} /></Link>
                {r.snippets
                  .filter((s) => s !== r.title)
                  .slice(0, 2)
                  .map((s, i) => (
                    <p className="result-snippet" key={i}><Highlight text={s} q={raw} /></p>
                  ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
