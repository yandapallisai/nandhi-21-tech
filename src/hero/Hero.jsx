import { useEffect, useLayoutEffect, useRef } from 'react'
import { HERO_CAPTION, HERO_STACK, INTRO } from '../content.js'
import { clamp01, useScroll } from '../useScroll.js'
import { afterPaint } from '../afterPaint.js'
import Wordmark from '../Wordmark.jsx'
import { DRAW_SECONDS, openingView, sweepStart, wideness } from './framing.js'

// The camera travels through this many sections before the statement slides over the stage.
const SECTIONS = 3

// Pictures of the finished sketch, drawn at once while the 3D scene loads. `box` is the
// picture's left, top and width around the look point, in the scene's units.
const PICTURES = {
  wide: { file: 'sketch-wide.webp', box: [-2.7333, -2.0482, 5.8728] },
  tall: { file: 'sketch-tall.webp', box: [-2.8061, -2.1066, 5.4108] },
}
const TALL = '(max-aspect-ratio: 1/1)'
const url = (name) => import.meta.env.BASE_URL + PICTURES[name].file

export default function Hero() {
  const root = useRef(null)
  const stage = useRef(null)
  const canvas = useRef(null)
  const dusk = useRef(null)
  const caption = useRef(null)
  const stack = useRef(null)
  const scene = useRef(null)
  const picture = useRef(null)
  const startedAt = useRef(0)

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

  useLayoutEffect(() => {
    const place = () => {
      const { clientWidth: width, clientHeight: height } = stage.current
      const { x, y, unit } = openingView(width, height)
      const [left, top, across] = PICTURES[window.matchMedia(TALL).matches ? 'tall' : 'wide'].box
      Object.assign(picture.current.style, {
        left: `${x + left * unit}px`, top: `${y + top * unit}px`, width: `${across * unit}px`,
      })
      stage.current.style.setProperty('--from', `${((sweepStart(wideness(width / height)) - 0.05) / 0.9) * 100}%`)
    }
    place()
    stage.current.style.setProperty('--draw', `${DRAW_SECONDS}s`)
    startedAt.current = performance.now()
    stage.current.dataset.state = 'drawing'
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [])

  useEffect(() => {
    let cancelled = false
    const fonts = document.fonts.load('700 30px "Archivo Variable"').catch(() => {})

    // The scene takes a while to set up, so the picture gets under way first.
    const callOff = afterPaint(() => Promise.all([import('./scene.js'), fonts])
      .then(([{ createScene }]) => {
        if (cancelled) return
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        scene.current = createScene(canvas.current, {
          reducedMotion,
          startedAt: startedAt.current,
          onReady: () => { stage.current.dataset.state = 'ready' },
        })
        window.dispatchEvent(new Event('resize'))
      })
      .catch((error) => console.warn('3D hero unavailable, showing the picture only.', error)))

    return () => {
      cancelled = true
      callOff()
      scene.current?.dispose()
      scene.current = null
    }
  }, [])

  return (
    <section className="hero" id="top" ref={root} aria-label="Introduction">
      <div className="hero__stage" ref={stage} data-dark="no">
        <picture>
          <source media={TALL} srcSet={url('tall')} />
          <img className="hero__picture" ref={picture} src={url('wide')} alt="" fetchPriority="high" />
        </picture>
        <div className="hero__sweep" aria-hidden="true" />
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
