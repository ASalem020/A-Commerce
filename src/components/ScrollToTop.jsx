import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export default function ScrollToTop({ behavior = 'smooth' }) {
  const { pathname, search, hash } = useLocation()
  useEffect(() => {
    // Skip on home page
    if (pathname === '/') return
    // Delay a tick to allow layout to settle
    const id = requestAnimationFrame(() => {
      if (hash) {
        const el = document.querySelector(hash)
        if (el?.scrollIntoView) {
          el.scrollIntoView({ behavior })
          return
        }
      }
      window.scrollTo({ top: 0, left: 0, behavior })
    })
    return () => cancelAnimationFrame(id)
  }, [pathname, search, hash, behavior])
  return null
}
