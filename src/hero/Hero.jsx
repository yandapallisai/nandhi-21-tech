import { useEffect, useRef } from 'react'
import { HERO_CAPTION, HERO_STACK, INTRO } from '../content.js'
import { clamp01, useScroll } from '../useScroll.js'
import Wordmark from '../Wordmark.jsx'

// The camera travels through this many sections before the statement slides over the stage.
const SECTIONS = 3

export default function Hero() {
  const root = useRef(null)
  const stage = useRef(null)
  const canvas = useRef(null)
  const dusk = useRef(null)
  const caption = useRef(null)
  const stack = useRef(null)
  const scene = useRef(null)

  const update = () => {
    const rect = root.current.getBoundingClientRect()
    // The last two screens of height are the stage itself and the statement's overlap.
    const progress = clamp01(-rect.top / (rect.height - 2 * window.innerHeight))
    const section = progress * SECTIONS
    scene.current?.setSection(section)
    dusk.current.style.opacity = clamp01((section - 2.35) / 0.55)
    // Gone before it would slide over the product.
    stack.current.style.opacity = clamp01(1 - section / 0.22)
    // Shown while the finished product holds still.
    caption.current.style.opacity = clamp01((section - 1.15) / 0.2) * clamp01((1.95 - section) / 0.2)
    // The paper turns dark as the product is finished.
    stage.current.dataset.dark = section > 0.85 ? 'yes' : 'no'
  }
  useScroll(update)

  useEffect(() => {
    let cancelled = false
    const fonts = document.fonts.load('700 30px "Archivo Variable"').catch(() => {})

    // Three.js loads separately, so the text is readable before the scene arrives.
    Promise.all([import('./scene.js'), fonts])
      .then(([{ createScene }]) => {
        if (cancelled) return
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        scene.current = createScene(canvas.current, { reducedMotion })
        window.dispatchEvent(new Event('resize'))
      })
      .catch((error) => console.warn('3D hero unavailable, showing text only.', error))

    return () => {
      cancelled = true
      scene.current?.dispose()
      scene.current = null
    }
  }, [])

  return (
    <section className="hero" id="top" ref={root} aria-label="Introduction">
      <div className="hero__stage" ref={stage} data-dark="no">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="hero__dusk" ref={dusk} aria-hidden="true" />
        <p className="hero__caption serif" ref={caption}>{HERO_CAPTION}</p>
      </div>
      <div className="hero__copy">
        <Wordmark as="h1" />
        <div className="hero__lead">
          <p className="serif hero__intro">{INTRO}</p>
          <a className="hero__link" href="#work">See the projects</a>
        </div>
        <div className="hero__stack" ref={stack}>
          <p>Built with</p>
          <ul>{HERO_STACK.map((name) => <li key={name}>{name}</li>)}</ul>
        </div>
      </div>
    </section>
  )
}
