import { useLayoutEffect, useRef } from 'react'
import { BRAND } from './content.js'

// The brand name set as wide as its container, with a round gap for the fox head.
export default function Wordmark({ as: Tag = 'div', children }) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const box = ref.current
    const line = box.firstElementChild
    let width = 0
    const fit = (force) => {
      if (!force && box.clientWidth === width) return
      width = box.clientWidth
      // Kerning and rounding are not quite linear, so settle in a few passes.
      for (let i = 0; i < 4; i++) {
        const size = parseFloat(getComputedStyle(box).fontSize)
        const next = (size * width) / line.getBoundingClientRect().width
        if (Math.abs(next - size) < 0.05) break
        box.style.fontSize = `${next}px`
      }
      window.dispatchEvent(new Event('resize'))
    }
    const refit = () => fit(true)
    fit(true)
    document.fonts.ready.then(refit)
    document.fonts.addEventListener('loadingdone', refit)
    const observer = new ResizeObserver(() => fit(false))
    observer.observe(box)
    return () => {
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', refit)
    }
  }, [])

  return (
    <Tag className="wordmark" ref={ref}>
      <span className="wordmark__line">
        {BRAND.left}
        {/* Takes no room, but makes the name read as two words. */}
        <span className="wordmark__space"> </span>
        <span className="wordmark__gap">{children}</span>
        {BRAND.right}
      </span>
    </Tag>
  )
}
