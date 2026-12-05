import { useEffect, useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

const FADE = [
  'main .page-head > p',
  'main .section-head > a',
  'main .intro',
  'main .card-grid > li',
  'main .agenda > li',
  'main .album-grid > li',
  'main .board-grid > li',
  'main .partners > li',
  'main .masonry > li',
  'main .photo-grid > li',
  'main .empty',
  'main .detail-text',
  'main .detail-facts',
  'footer .container > *',
].join(', ')
const MASK = 'main h1, main h2'
const SKIP = '.hero, .open-book, .lightbox'

function useScrollVar() {
  useEffect(() => {
    let frame = 0
    const root = document.documentElement
    const update = () => {
      frame = 0
      root.style.setProperty('--sy', String(Math.min(window.scrollY, 1400)))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])
}

export default function ScrollReveal() {
  const { pathname } = useLocation()
  useScrollVar()

  useLayoutEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timers = []
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        const el = entry.target
        io.unobserve(el)
        el.classList.add('is-visible')
        const delay = parseInt(el.style.getPropertyValue('--reveal-delay'), 10) || 0
        timers.push(setTimeout(() => {
          el.classList.remove('reveal', 'reveal-fade', 'reveal-mask', 'reveal-wipe', 'is-visible')
          el.style.removeProperty('--reveal-delay')
        }, 1700 + delay))
      })
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })

    const seen = new WeakSet()
    const prep = (el, kind, nestedOk) => {
      if (seen.has(el)) return
      seen.add(el)
      if (el.closest(SKIP)) return
      if (!nestedOk && el.parentElement?.closest('.reveal-fade')) return
      const siblings = el.parentElement ? Array.from(el.parentElement.children) : []
      const i = Math.max(0, siblings.indexOf(el))
      el.style.setProperty('--reveal-delay', `${(i % 6) * 90}ms`)
      el.classList.add('reveal', `reveal-${kind}`)
      io.observe(el)
    }
    const scan = () => {
      document.querySelectorAll(MASK).forEach((el) => prep(el, 'fade', true))
      document.querySelectorAll(FADE).forEach((el) => prep(el, 'fade', false))
    }

    scan()
    const mo = new MutationObserver(scan)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
      timers.forEach(clearTimeout)
    }
  }, [pathname])

  return null
}
