import { useEffect, useRef } from 'react'
import { STATEMENT } from '../content.js'
import { afterPaint } from '../afterPaint.js'
import { clamp01, useScroll } from '../useScroll.js'

const COLS = 6
const ROWS = 5
const LAST = COLS * ROWS - 1
const GRID = [48, 28]
const CELL = 12

// Draws all 30 frames of a pixel dissolve, rising from the bottom, onto one sheet.
// The sheet becomes a CSS mask and scrolling steps through it.
function dissolveSheet() {
  const [w, h] = GRID
  // One pixel per square, enlarged at the end: far quicker than drawing the squares full size.
  const small = document.createElement('canvas')
  small.width = COLS * w
  small.height = ROWS * h
  const ctx = small.getContext('2d', { willReadFrequently: true })
  ctx.fillStyle = '#fff'
  const noise = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
    return n - Math.floor(n)
  }
  for (let f = 0; f <= LAST; f++) {
    const rise = (f / LAST) * 1.5
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        // Fine grain plus wider clumps gives the ragged edge.
        const rough = noise(x, y) * 0.2 + noise(Math.floor(x / 5), Math.floor(y / 4) + 9) * 0.14
        const alpha = clamp01((rise - (1 - y / h) - rough) / 0.1)
        if (!alpha) continue
        ctx.globalAlpha = Math.ceil(alpha * 4) / 4
        ctx.fillRect((f % COLS) * w + x, Math.floor(f / COLS) * h + y, 1, 1)
      }
  }
  const canvas = document.createElement('canvas')
  canvas.width = small.width * CELL
  canvas.height = small.height * CELL
  const large = canvas.getContext('2d', { willReadFrequently: true })
  large.imageSmoothingEnabled = false
  large.drawImage(small, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(URL.createObjectURL(blob)) : reject(new Error('no mask'))), 'image/png'))
}

function Screen({ kind, hidden, ref }) {
  return (
    <div className={`screen screen--${kind}`} ref={ref} aria-hidden={hidden || undefined}>
      <ul className="screen__notes">
        {STATEMENT.notes.map(([a, b]) => <li key={a}>{a}<span>{b}</span></li>)}
      </ul>
      <p className="screen__text">
        {STATEMENT.lines.map((line) => <span key={line}>{line}</span>)}
      </p>
    </div>
  )
}

export default function Statement() {
  const root = useRef(null)
  const clean = useRef(null)

  useScroll(() => {
    const rect = root.current.getBoundingClientRect()
    const travel = rect.height - window.innerHeight
    // The dissolve rises from the bottom, so the header area clears last.
    // Hold the old screen for a moment, dissolve, then hold the new one.
    const p = clamp01((-rect.top / travel - 0.12) / 0.7)
    const frame = Math.round(p * LAST)
    clean.current.style.maskPosition =
      `${((frame % COLS) / (COLS - 1)) * 100}% ${(Math.floor(frame / COLS) / (ROWS - 1)) * 100}%`
    root.current.dataset.dark = p > 0.97 ? 'no' : 'yes'
  })

  useEffect(() => {
    let url
    let gone = false
    const callOff = afterPaint(() => dissolveSheet().then((sheet) => {
      if (gone) return URL.revokeObjectURL(sheet)
      url = sheet
      clean.current.style.maskImage = `url("${sheet}")`
    }).catch(() => { if (!gone) clean.current.style.maskImage = 'none' }))
    return () => {
      callOff()
      gone = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [])

  return (
    <section className="statement" ref={root} data-dark="yes" aria-label="What we believe">
      <div className="statement__stage">
        <Screen kind="old" hidden />
        <Screen kind="new" ref={clean} />
      </div>
    </section>
  )
}
