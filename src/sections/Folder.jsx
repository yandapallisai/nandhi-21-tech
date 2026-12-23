import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Screen } from './ScreenParts.jsx'
import { prefersStill } from '../useScroll.js'
import { SCREENS } from './Screens.jsx'

const FLIGHT = 1500
const STAGGER = 170

// A project folder. When it scrolls into view it opens, and its files pop out, flip over and
// land side by side. Clicking the folder puts them back, or takes them out again.
export default function Folder({ set, title }) {
  const root = useRef(null)
  const started = useRef(false)
  const [open, setOpen] = useState(prefersStill)
  const { color, files } = SCREENS[set]

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setOpen(true)
      observer.disconnect()
    }, { threshold: 0.45 })
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    // Nothing to animate on the first render.
    if (!started.current) {
      started.current = true
      return
    }
    if (prefersStill()) return
    const stage = root.current
    const box = stage.getBoundingClientRect()
    const folder = stage.querySelector('.folder--front')
    const grown = Number(getComputedStyle(folder).getPropertyValue('--grown'))
    const animations = [...stage.querySelectorAll('.file')].flatMap((file, i, all) => {
      // From the file's own place to the middle of the closed folder.
      const rect = file.getBoundingClientRect()
      const x = box.left + box.width / 2 - rect.left - rect.width / 2
      const y = box.top + box.height / 2 - rect.top - rect.height / 2
      const scale = (folder.offsetWidth * grown * 0.76) / rect.width
      const rise = folder.offsetHeight * grown * 0.85
      const lean = (i - 1) * 7
      const timing = {
        duration: open ? FLIGHT : FLIGHT * 0.7,
        delay: open ? 150 + i * STAGGER : 100 + (all.length - 1 - i) * STAGGER * 0.6,
        direction: open ? 'normal' : 'reverse',
        fill: 'both',
      }
      return [
        file.animate([
          { offset: 0, zIndex: 2, transform: `translate(${x}px, ${y + 14}px) scale(${scale * 0.94})`, easing: 'cubic-bezier(.3, 1.5, .5, 1)' },
          { offset: 0.32, zIndex: 2, transform: `translate(${x + lean * 4}px, ${y - rise}px) scale(${scale}) rotate(${lean}deg)`, easing: 'ease-in' },
          { offset: 0.42, zIndex: 5, transform: `translate(${x + lean * 5}px, ${y - rise * 1.04}px) scale(${scale * 1.03}) rotate(${lean * 1.3}deg)`, easing: 'cubic-bezier(.5, 0, .2, 1)' },
          { offset: 0.9, zIndex: 5, transform: 'translate(0, 6px) scale(1.015)', easing: 'ease-out' },
          { offset: 1, zIndex: 5, transform: 'none' },
        ], timing),
        file.firstChild.animate([
          { offset: 0, transform: 'perspective(1400px) rotateY(180deg)' },
          { offset: 0.4, transform: 'perspective(1400px) rotateY(180deg)', easing: 'cubic-bezier(.5, 0, .3, 1)' },
          { offset: 0.86, transform: 'perspective(1400px) rotateY(-9deg)', easing: 'ease-out' },
          { offset: 1, transform: 'perspective(1400px) rotateY(0deg)' },
        ], timing),
      ]
    })
    stage.dataset.moving = ''
    let current = true
    Promise.all(animations.map((animation) => animation.finished)).then(() => {
      if (!current) return
      delete stage.dataset.moving
      animations.forEach((animation) => animation.cancel())
    }).catch(() => {}) // Cancelled by another click.
    return () => {
      current = false
      animations.forEach((animation) => animation.cancel())
    }
  }, [open])

  return (
    <div className={`folder-stage${open ? ' is-open' : ''}`} ref={root} style={{ '--folder': color }}>
      <div className="folder folder--back" aria-hidden="true"><i /><i /></div>
      <div className="files" aria-hidden="true">
        {files.map(([name, draw]) => (
          <div className="file" key={name}>
            <div className="file__card">
              <Screen name={name} draw={draw} />
              <div className="file__back"><span>{name}</span></div>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="folder folder--front"
        aria-label={`${open ? 'Close' : 'Open'} the folder: ${title}`}
        onClick={() => setOpen(!open)}
      >
        <span>{open ? 'Put back' : 'Open'}</span>
      </button>
    </div>
  )
}
