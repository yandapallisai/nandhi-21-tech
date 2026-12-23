import { useEffect, useRef } from 'react'

// Runs `update` once now, then at most once per frame while the page scrolls or resizes.
export function useScroll(update) {
  const latest = useRef(update)
  useEffect(() => {
    latest.current = update
  })
  useEffect(() => {
    let queued = 0
    const run = () => {
      queued = 0
      latest.current()
    }
    const request = () => {
      queued ||= requestAnimationFrame(run)
    }
    run()
    document.fonts.ready.then(request)
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      cancelAnimationFrame(queued)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [])
}

export const clamp01 = (v) => Math.min(1, Math.max(0, v))

// Whether the visitor asked for less motion. False while the page is rendered without a browser.
export const prefersStill = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
