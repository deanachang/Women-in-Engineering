import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export default function ScrollToTop() {
  const { pathname, hash, state } = useLocation()
  const fromSearch = Boolean(state?.fromSearch)

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    const id = decodeURIComponent(hash.slice(1))
    let tries = 0
    let timer
    const find = () => {
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: fromSearch ? 'center' : 'start' })
        if (!fromSearch) return
        el.classList.remove('search-flash')
        void el.offsetWidth
        el.classList.add('search-flash')
        setTimeout(() => el.classList.remove('search-flash'), 2400)
        return
      }
      if (tries++ < 40) timer = setTimeout(find, 100)
      else window.scrollTo(0, 0)
    }
    find()
    return () => clearTimeout(timer)
  }, [pathname, hash, fromSearch])

  return null
}
