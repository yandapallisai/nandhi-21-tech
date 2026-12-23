import { useEffect, useRef } from 'react'
import { SERVICES } from '../content.js'
import { pileTags } from './pileTags.js'

export default function Services() {
  const root = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cards = [...root.current.querySelectorAll('.card')]
    let stops = []
    let width = 0
    let timer = 0
    let gone = false

    const start = async () => {
      const { default: Matter } = await import('matter-js')
      await document.fonts.ready
      if (gone) return
      stops.forEach((stop) => stop())
      stops = cards.map((card) => pileTags(Matter, card))
    }
    // Loads once the section is near, and rebuilds when the cards change width.
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      near.disconnect()
      resize.observe(root.current)
    }, { rootMargin: '100% 0px' })
    const resize = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === width) return
      width = entry.contentRect.width
      clearTimeout(timer)
      timer = setTimeout(start, 150)
    })
    near.observe(root.current)

    return () => {
      gone = true
      clearTimeout(timer)
      near.disconnect()
      resize.disconnect()
      stops.forEach((stop) => stop())
    }
  }, [])

  return (
    <section className="services" id="services" ref={root}>
      <h2>What we do</h2>
      <div className="services__cards">
        {SERVICES.map(({ name, body, tags }) => (
          <div className="card" key={name}>
            <h3 className="serif">{name}</h3>
            <p>{body}</p>
            <ul className="card__tags">
              {tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          </div>
        ))}
      </div>
      <a className="button" href="#contact"><span>Tell us what you need</span><span aria-hidden="true">→</span></a>
    </section>
  )
}
