import { splitActivities, parseDate } from './dates.js'
import { getAlbum, getCover, toImageUrl } from './images.js'

export const NOTE_COLORS = ['yellow', 'pink', 'lilac', 'mint', 'blue', 'peach']
const TILTS = [-3, 2.2, -1.4, 3, -2.4, 1.6, -0.8, 2.6]

export function tilt(i) {
  return TILTS[((i % TILTS.length) + TILTS.length) % TILTS.length]
}

export function slugify(value) {
  return String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

export function formatDate(value) {
  const d = parseDate(value)
  return d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : value || ''
}

function norm(row) {
  const out = {}
  for (const [k, v] of Object.entries(row || {})) out[String(k).trim().toLowerCase()] = String(v ?? '').trim()
  return out
}

function colorFor(value, i) {
  const c = String(value || '').toLowerCase()
  return NOTE_COLORS.includes(c) ? c : NOTE_COLORS[i % NOTE_COLORS.length]
}

const PRESET_BG = {
  lilac: '#6b2181',
  pink: '#b8456b',
  yellow: '#c9962e',
  mint: '#3f8a6e',
  blue: '#3d5f9e',
  peach: '#c8693f',
}

function isColor(value) {
  if (typeof CSS !== 'undefined' && CSS.supports) return CSS.supports('color', value)
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)
}

function hexLuminance(value) {
  let h = String(value).replace('#', '')
  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(h)) return null
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function coverFor(value, fallback) {
  const raw = String(value || '').trim()
  const parts = raw.split(',').map((c) => c.trim().toLowerCase()).filter(Boolean)
    .map((c) => PRESET_BG[c] || c).filter(isColor)
  const colors = parts.length ? parts : [PRESET_BG[fallback] || PRESET_BG.lilac]
  const bg = colors.length === 1 ? colors[0] : `linear-gradient(135deg, ${colors.join(', ')})`
  const lums = colors.map(hexLuminance).filter((l) => l !== null)
  const light = lums.length > 0 && lums.reduce((a, b) => a + b, 0) / lums.length > 0.6
  return { bg, light }
}

export function shareLink(value) {
  const s = String(value || '').trim()
  if (!s) return null
  return /^https?:\/\//i.test(s) ? { href: s, external: true } : { href: `/signup/${s}`, external: false }
}

export function buildAlbums(data) {
  const photoRows = (data?.photos ?? []).map(norm).filter((p) => p.image || p.note)
  const albumRows = (data?.albums ?? []).map(norm).filter((a) => a.title || a.id)

  if (albumRows.length) {
    return albumRows
      .filter((a) => String(a.hidden).toUpperCase() !== 'TRUE')
      .map((a, i) => {
        const id = a.id || slugify(a.title)
        const photos = photoRows
          .filter((p) => p.album === id || slugify(p.album) === id || p.album === a.title)
          .map((p, j) => ({ image: toImageUrl(p.image), note: p.note, by: p.by, size: String(p.size || '').toLowerCase(), color: colorFor(p.color, i + j + 1) }))
        return {
          id,
          title: a.title || id,
          date: a.date,
          location: a.location,
          intro: a.intro,
          by: a.by,
          color: colorFor(a.color, i),
          coverStyle: coverFor(a.color, colorFor(a.color, i)),
          cover: toImageUrl(a.cover) || photos.find((p) => p.image)?.image || '',
          coverSet: Boolean(a.cover),
          share: shareLink(a.share),
          photos,
        }
      })
      .filter((a) => a.photos.length || a.cover || a.intro)
  }

  return splitActivities(data?.activities ?? []).past
    .map((act, i) => {
      const actId = act.id || slugify(act.title)
      const own = photoRows
        .filter((p) => p.album === actId || slugify(p.album) === slugify(act.title))
        .map((p, j) => ({ image: toImageUrl(p.image), note: p.note, by: p.by, size: String(p.size || '').toLowerCase(), color: colorFor(p.color, i + j + 1) }))
      const photos = own.length ? own : getAlbum(act).map((src, j) => ({ image: toImageUrl(src), note: '', by: '', color: colorFor('', i + j + 1) }))
      return {
        id: act.id || slugify(act.title),
        title: act.title,
        date: act.date,
        location: act.location,
        intro: '',
        by: '',
        color: colorFor('', i),
        coverStyle: coverFor('', colorFor('', i)),
        cover: toImageUrl(getCover(act)) || photos.find((p) => p.image)?.image || '',
        share: null,
        photos,
      }
    })
    .filter((a) => a.photos.length)
}
