import { useEffect, useState } from 'react'
import { mockData } from '../data/mockData.js'
import { isOver } from './dates.js'

const API_URL = import.meta.env.VITE_SHEETS_API_URL

let cache = null

// Loads everything (activities, board, partners, sign-up forms) from the Content sheet.
export async function fetchContent() {
  if (cache) return cache
  if (!API_URL) {
    cache = closeFinished(mockData)
    return cache
  }
  const res = await fetch(API_URL)
  if (!res.ok) throw new Error(`Could not load content (${res.status})`)
  cache = closeFinished(await res.json())
  return cache
}

// React hook: const { data, loading, error } = useContent()
export function useContent() {
  const [state, setState] = useState({ data: cache, loading: !cache, error: null })

  useEffect(() => {
    if (cache) return
    fetchContent()
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((error) => setState({ data: null, loading: false, error }))
  }, [])

  return state
}

// Sends one sign-up to the Responses sheet.
// text/plain avoids the CORS preflight that Apps Script can't answer.
export async function submitSignup(formId, values) {
  if (!API_URL) {
    console.log('[mock submit]', formId, values)
    return { ok: true }
  }
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ formId, values }),
  })
  const json = await res.json()
  if (!json.ok) throw new Error(json.error || 'Submission failed')
  return json
}
function closeFinished(data) {
  const activities = data?.activities ?? []
  const forms = (data?.forms ?? []).map((f) => {
    const activity = activities.find((a) => a.id === f.id)
    return activity && isOver(activity) ? { ...f, open: false, ended: true } : f
  })
  return { ...data, forms }
}
