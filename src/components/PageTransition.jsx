import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

/**
 * Intercepts same-origin in-app navigation and plays one restrained analog-noise
 * transition before React Router changes the route.
 */
export default function PageTransition() {
  const navigate = useNavigate()
  const [active, setActive] = useState(false)
  const busy = useRef(false)
  const timers = useRef([])

  useEffect(() => {
    const clearTimers = () => {
      timers.current.forEach(timer => window.clearTimeout(timer))
      timers.current = []
    }

    const onDocumentClick = event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const target = event.target instanceof Element ? event.target : event.target?.parentElement
      const anchor = target?.closest('a[href]')
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download') || anchor.getAttribute('rel') === 'external') return
      const url = new URL(anchor.href, window.location.href)
      if (url.origin !== window.location.origin) return
      const destination = url.pathname + url.search + url.hash
      const current = window.location.pathname + window.location.search + window.location.hash
      if (destination === current || busy.current) return

      event.preventDefault()
      busy.current = true
      setActive(true)
      clearTimers()
      timers.current.push(window.setTimeout(() => {
        navigate(destination)
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
        timers.current.push(window.setTimeout(() => {
          setActive(false)
          busy.current = false
        }, 110))
      }, 170))
    }

    document.addEventListener('click', onDocumentClick, true)
    return () => {
      document.removeEventListener('click', onDocumentClick, true)
      clearTimers()
    }
  }, [navigate])

  return (
    <div className={`page-transition ${active ? 'is-active' : ''}`} aria-hidden="true">
      <span className="page-transition-grain" />
    </div>
  )
}
