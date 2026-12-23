import { useEffect, useRef } from 'react'
import FoxHead from './FoxHead.jsx'
import { PALETTE as P } from './palette.js'

// The fox head on its purple disc. The face turns toward the pointer.
export default function Fox() {
  const ref = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let queued = 0
    const onMove = (e) => {
      if (e.pointerType !== 'mouse' || queued) return
      queued = requestAnimationFrame(() => {
        queued = 0
        const rect = ref.current.getBoundingClientRect()
        const x = (e.clientX - rect.left - rect.width / 2) / window.innerWidth
        const y = (e.clientY - rect.top - rect.height / 2) / window.innerHeight
        ref.current.style.setProperty('--x', Math.max(-1, Math.min(1, x * 2)))
        ref.current.style.setProperty('--y', Math.max(-1, Math.min(1, y * 1.5)))
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(queued)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <svg ref={ref} className="fox" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill={P.dusk} />
      <circle cx="50" cy="50" r="48.5" fill="none" stroke={P.copper} strokeWidth="2" />
      <FoxHead />
    </svg>
  )
}
