import { useEffect, useRef, useState } from 'react'
import { PROCESS } from '../content.js'
import Climb from './Climb.jsx'

const { steps } = PROCESS

// The process as a staircase: the logo's fox drags each step into place, then climbs onto it.
export default function Process() {
  const root = useRef(null)
  const [visible, setVisible] = useState(false)
  const [paused, setPaused] = useState(false)
  // `take` changes on every move, so choosing the current step plays it again.
  const [{ step, take }, setScene] = useState({ step: 0, take: 0 })
  const go = (move) => setScene((now) => ({
    step: (move(now.step) + steps.length) % steps.length,
    take: now.take + 1,
  }))

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.3 })
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="process" id="process" data-dark="yes" ref={root}>
      <h2 className="serif">{PROCESS.title}</h2>
      <Climb step={step} take={take} paused={paused} visible={visible} onDone={() => go((n) => n + 1)} />
      <div className="process__controls">
        <button type="button" aria-label="Previous step" onClick={() => go((n) => n - 1)}>←</button>
        <button type="button" className="process__pause" onClick={() => setPaused(!paused)}>{paused ? 'Play' : 'Pause'}</button>
        <button type="button" aria-label="Next step" onClick={() => go((n) => n + 1)}>→</button>
      </div>
      <ol className="process__list">
        {steps.map(([name, detail], i) => (
          <li key={name} className={i === step ? 'is-active' : undefined}>
            <button type="button" aria-pressed={i === step} onClick={() => go(() => i)}>{name}</button>
            <span>{detail}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
