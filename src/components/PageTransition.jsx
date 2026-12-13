import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const TRANSITION_MS = 50

/**
 * Shows a very brief, non-blocking analog-noise flash before an in-app route change.
 * Navigation always continues automatically after the short visual flash.
 */
export default function PageTransition() {
  const navigate = useNavigate()
  const [active, setActive] = useState(false)
  const busy = useRef(false)
  const timer = useRef(null)

  useEffect(() => {
    const clearPendingTransition = () => {
      if (timer.current !== null) {
        window.clearTimeout(timer.current)
        timer.current = null
      }
    }

    const onDocumentClick = event => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) return

      const target = event.target instanceof Element
        ? event.target
        : event.target?.parentElement
      const anchor = target?.closest('a[href]')

      if (
        !anchor ||
        anchor.target === '_blank' ||
        anchor.hasAttribute('download') ||
        anchor.relList.contains('external')
      ) return

      const url = new URL(anchor.href, window.location.href)
      if (url.origin !== window.location.origin) return

      const destination = url.pathname + url.search + url.hash
      const current = window.location.pathname + window.location.search + window.location.hash
      if (destination === current || busy.current) return

      event.preventDefault()
      busy.current = true
      setActive(true)
      clearPendingTransition()

      timer.current = window.setTimeout(() => {
        timer.current = null
        navigate(destination)
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
        setActive(false)
        busy.current = false
      }, TRANSITION_MS)
    }

    document.addEventListener('click', onDocumentClick, true)

    return () => {
      document.removeEventListener('click', onDocumentClick, true)
      clearPendingTransition()
      busy.current = false
    }
  }, [navigate])

  return (
    <div className={`page-transition ${active ? 'is-active' : ''}`} aria-hidden="true">
      <span className="page-transition-grain" />
    </div>
  )
}
