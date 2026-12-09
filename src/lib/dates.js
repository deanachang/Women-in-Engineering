const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']

function monthIndex(word) {
  if (word.length < 3) return 0
  const i = MONTHS.findIndex((m) => m.startsWith(word.slice(0, 3)))
  return i === -1 ? 0 : i + 1
}

function make(y, mo, d) {
  const dt = new Date(y, mo - 1, d)
  return dt.getMonth() === mo - 1 && dt.getDate() === d ? dt : null
}

export function parseDate(value) {
  const s = String(value || '').trim().toLowerCase()
  if (!s) return null

  let m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (m) return make(+m[1], +m[2], +m[3])

  m = s.match(/(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/)
  if (m) return make(+m[3], +m[2], +m[1])

  m = s.match(/(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?([a-z]+)\.?,?\s+(\d{4})/)
  if (m && monthIndex(m[2])) return make(+m[3], monthIndex(m[2]), +m[1])

  m = s.match(/([a-z]+)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})/)
  if (m && monthIndex(m[1])) return make(+m[3], monthIndex(m[1]), +m[2])

  return null
}

export function isPast(activity, now = new Date()) {
  const d = parseDate(activity.date)
  if (!d) return false
  const end = new Date(d)
  end.setDate(end.getDate() + 1)
  return end <= now
}

export function splitActivities(list) {
  const upcoming = []
  const past = []
  for (const a of list) (isPast(a) ? past : upcoming).push(a)
  const time = (a) => parseDate(a.date)?.getTime() ?? Number.MAX_SAFE_INTEGER
  upcoming.sort((a, b) => time(a) - time(b))
  past.sort((a, b) => time(b) - time(a))
  return { upcoming, past }
}

export function eventEnd(activity) {
  const d = parseDate(activity?.date)
  if (!d) return null
  const times = String(activity?.time || '').match(/\d{1,2}[:.]\d{2}/g)
  const end = new Date(d)
  if (times && times.length) {
    const [h, m] = times[times.length - 1].split(/[:.]/).map(Number)
    end.setHours(h, m, 0, 0)
  } else {
    end.setDate(end.getDate() + 1)
  }
  return end
}

export function isOver(activity, now = new Date()) {
  const end = eventEnd(activity)
  return end ? end <= now : false
}
