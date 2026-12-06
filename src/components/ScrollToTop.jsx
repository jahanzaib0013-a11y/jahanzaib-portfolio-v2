import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Route transitions start at the top; a `#section` link instead lands on that
 * section. The hash is applied after the new route has committed, so the target
 * exists by the time we look for it.
 */
const ScrollToTop = () => {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }
    // 'instant' beats the page's smooth scroll-behavior: a new page should
    // already be at its top, not glide there from the old one's offset.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])

  return null
}

export default ScrollToTop
