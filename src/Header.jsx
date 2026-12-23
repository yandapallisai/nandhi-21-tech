import { useRef } from 'react'
import { NAV } from './content.js'
import Fox from './Fox.jsx'
import { clamp01, useScroll } from './useScroll.js'

const SMALL = 44
const TOP = 10

// The bar starts under the big wordmark and sticks to the top. The fox head starts inside the
// wordmark and shrinks into the middle of the bar.
export default function Header() {
  const bar = useRef(null)
  const head = useRef(null)

  useScroll(() => {
    const gap = document.querySelector('.hero .wordmark__gap')?.getBoundingClientRect()
    const copy = document.querySelector('.hero__copy')?.getBoundingClientRect()
    if (!gap || !copy) return
    // Where the gap sat before any scrolling.
    const top = gap.top - copy.top
    const wordmarkBottom = top + gap.height
    const t = clamp01(window.scrollY / wordmarkBottom)
    const size = gap.width + (SMALL - gap.width) * t
    // Centred, unless the links on a narrow screen need that space.
    const links = bar.current.children
    const linksEnd = links[0].getBoundingClientRect().right
    const middle = document.documentElement.clientWidth / 2
    const rest = linksEnd > middle - SMALL / 2 - 4
      ? (linksEnd + links[1].getBoundingClientRect().left) / 2
      : middle
    const x = gap.left + (rest - SMALL / 2 - gap.left) * t
    const y = top + (TOP - top) * t
    head.current.style.transform = `translate(${x}px, ${y}px) scale(${size / 100})`
    head.current.style.visibility = 'visible'

    const barTop = Math.max(TOP, wordmarkBottom + 12 - window.scrollY)
    bar.current.style.transform = `translateY(${barTop}px)`

    // Light text over dark sections. Read a frame later, once the sections have updated themselves.
    requestAnimationFrame(() => {
      if (!bar.current) return
      const line = barTop + SMALL / 2
      const dark = [...document.querySelectorAll('[data-dark]')].some((el) => {
        const rect = el.getBoundingClientRect()
        return el.dataset.dark !== 'no' && rect.top <= line && rect.bottom > line
      })
      bar.current.classList.toggle('is-on-dark', dark)
    })
    bar.current.classList.toggle('is-stuck', barTop === TOP && window.scrollY > 0)
  })

  return (
    <header>
      <nav className="bar" ref={bar} aria-label="Main">
        <div>
          {NAV.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
        </div>
        <a href="#contact">Let’s talk</a>
      </nav>
      <a className="head" ref={head} href="#top" aria-label="Back to top"><Fox /></a>
    </header>
  )
}
