import { useEffect, useRef, useState } from 'react'
import { PROCESS } from '../content.js'
import { PALETTE as P } from '../palette.js'
import { prefersStill } from '../useScroll.js'
import OxWorker from './OxWorker.jsx'

const { steps, jokes } = PROCESS
const LAST = steps.length - 1
const TESTING = 3
const DEPLOYMENT = 4

const COLORS = [P.copper, P.mint, P.mist, P.haze, P.ivory, P.copper]
// One small drawing for each step, 40 by 40.
const ICONS = [
  'M8 6h24v30H8zM15 3h10v6H15zM14 17h12M14 23h12M14 29h7',
  'M20 4v9M13 13h14v8H13zM20 21v6M8 27h24M8 27v3M32 27v3M3 30h10v7H3zM27 30h10v7H27z',
  'm13 11-9 9 9 9M27 11l9 9-9 9M23 6l-6 28',
  'M17 5a12 12 0 1 0 .1 0zM26 26l10 10M12 17l4 4 7-8',
  'M20 3c8 6 9 15 7 24H13c-2-9-1-18 7-24zM13 19l-6 8v5l6-5M27 19l6 8v5l-6-5M20 12v4M17 32v4M23 32v4',
  'M34 9a9 9 0 0 1-12 11L11 35a4 4 0 0 1-6-6l15-11A9 9 0 0 1 31 6l-6 6 3 3z',
]

// The staircase on wide and on narrow screens. `start` is the floor left free for the ox.
const WIDE = { W: 1200, H: 520, start: 140, block: 170, base: 78, rise: 44, size: 1.05, text: 21, label: true }
const NARROW = { W: 620, H: 500, start: 92, block: 86, base: 58, rise: 40, size: 0.86, text: 27, label: false }

const clamp = (v) => Math.min(1, Math.max(0, v))
const mix = (a, b, t) => a + (b - a) * t
const ease = (v) => { const t = clamp(v); return t * t * (3 - 2 * t) }

// When things happen inside one step, in milliseconds.
function timing(step) {
  const drag = step === DEPLOYMENT ? 1000 : 1500
  const land = drag + 540
  const end = land + (step === LAST ? 2300 : 1150)
  return { drag, hop: drag + 90, land, settled: land + 800, end, total: end + (step === LAST ? 1500 : 0) }
}

// Four pulls, each quick at first and then a rest: heave, ho.
function heave(t) {
  const n = clamp(t) * 4
  const pull = Math.min(3, Math.floor(n))
  return (pull + 1 - (1 - clamp((n - pull) * 1.35)) ** 3) / 4
}

export default function Climb({ step, take, paused, visible, onDone }) {
  const svg = useRef(null)
  const parts = useRef({})
  const time = useRef(0)
  const latest = useRef({})
  const [geo, setGeo] = useState(WIDE)
  const [reduced] = useState(prefersStill)

  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 700px)')
    const update = () => setGeo(narrow.matches ? NARROW : WIDE)
    update()
    narrow.addEventListener('change', update)
    return () => narrow.removeEventListener('change', update)
  }, [])

  function draw() {
    const { W, H, start, block, base, rise, size } = geo
    const p = parts.current
    const t = time.current
    const at = timing(step)
    const set = (name, attributes) => {
      for (const key in attributes) p[name].setAttribute(key, attributes[key])
    }
    const show = (name, on) => set(name, { opacity: on ? 1 : 0 })
    const floor = H - 14
    const heightOf = (i) => (i < 0 ? 0 : base + i * rise)
    const standAt = (i) => (i < 0 ? start * 0.5 : start + i * block + block * 0.4)

    const dragging = t < at.drag
    const rocket = step === DEPLOYMENT
    const reset = clamp((t - at.end) / 1500) // Only the last step has time for this.
    const sink = ease(reset / 0.4)
    const run = clamp((reset - 0.4) / 0.6)

    // ---- Blocks ----
    const travel = rocket ? (t / at.drag) ** 2 : heave(t / at.drag)
    const slot = start + step * block
    const blockX = mix(W + 30, slot, clamp(travel))
    const bump = clamp(1 - Math.abs(t - at.drag - 50) / 110)
    steps.forEach((_, i) => {
      const x = i === step ? blockX : start + i * block
      const sway = i === step && dragging ? (step === 1 ? Math.sin(t / 95) * 1.6 : Math.sin(t / 60) * 0.35) : 0
      const nudge = i < step ? -bump * 5 * 0.6 ** (step - 1 - i) : 0
      const squash = i === step ? clamp(1 - Math.abs(t - at.land - 50) / 110) * 0.05 : 0
      set(`block${i}`, {
        transform: `translate(${x + nudge} ${floor + heightOf(i) * sink * 1.02}) rotate(${sway} ${block / 2} 0) scale(1 ${1 - squash})`,
        opacity: i <= step ? 1 : 0,
      })
    })

    // ---- Ox ----
    const jump = clamp((t - at.hop) / (at.land - at.hop))
    const landed = t >= at.land
    const cheering = landed && t < at.end
    let x = mix(standAt(step - 1), standAt(step), ease(jump))
    let y = mix(heightOf(step - 1), heightOf(step), jump) + Math.sin(jump * Math.PI) * (rocket ? 74 : 34)
    let lean = 0
    let face = 1
    if (dragging) {
      const beat = (clamp(t / at.drag) * 4) % 1
      lean = rocket ? -12 - Math.sin(t / 40) * 4 : -10 - Math.sin(clamp(beat * 1.35) * Math.PI) * 17
    } else if (jump < 1) lean = rocket ? jump * 360 : Math.sin(jump * Math.PI) * 9
    if (cheering) y += Math.abs(Math.sin((t - at.land) / 130)) * 13 * clamp(1 - (t - at.land) / 800)
    if (reset > 0) {
      y = heightOf(LAST) * (1 - sink)
      if (run > 0) {
        face = -1
        x = mix(standAt(LAST), standAt(-1), run)
        y = Math.abs(Math.sin(run * 28)) * 7
        lean = 8
      }
      if (run === 1) face = 1
    }
    const ground = floor - y
    set('ox', { transform: `translate(${x} ${ground}) scale(${face * size} ${size}) rotate(${lean})` })
    const wag = Math.sin(t / 170) * 9
    set('tail', { transform: `rotate(${wag} -12 -8)` })
    set('head', { transform: `rotate(${dragging && !rocket ? 7 : cheering ? Math.sin(t / 150) * 4 : 0} 0 -46)` })
    const stride = run > 0 && run < 1 ? Math.sin(run * 56) * 15 : 0
    set('footBack', { transform: `translate(${-stride} ${-Math.max(0, stride) * 0.5})` })
    set('footFront', { transform: `translate(${stride} ${-Math.max(0, -stride) * 0.5})` })

    const pulling = dragging && !rocket
    const proud = step === LAST && t > at.land + 350 && t < at.end
    show('squint', pulling)
    show('eyes', !pulling)
    set('eyes', { transform: rocket && !landed ? 'translate(-10 -10.8) scale(1.2)' : '' })
    set('mouth', { d: pulling ? 'M42 79q4-4 8 0t8-1' : rocket && !landed ? 'M50 76a3.5 4 0 1 0 .1 0' : 'M41 77q9 7 18-1' })
    const grip = Math.sin(t / 110) * 5
    const wave = Math.sin(t / 90) * 7
    const hands = pulling ? [[45 - grip, -31], [35 + grip, -29]]
      : proud ? [[47, -40], [44, -24]]
        : run > 0 ? [[24 - stride, -34], [-20 + stride, -30]]
          : (rocket && !landed) || jump > 0 ? [[46, -32 + wave], [-48, -70 - wave]]
            : [[26, -30], [-24, -28]]
    const arms = [['Front', 18, hands[0]], ['Back', -15, hands[1]]]
    for (const [side, shoulder, [hx, hy]] of arms) {
      const elbow = [(shoulder + hx) / 2, (hy - 42) / 2 + 8]
      const d = `M${shoulder}-42Q${elbow} ${mix(elbow[0], hx, 0.6)} ${mix(elbow[1], hy, 0.6)}`
      set(`sleeve${side}`, { d })
      set(`arm${side}`, { d })
      set(`cuff${side}`, { cx: mix(elbow[0], hx, 0.72), cy: mix(elbow[1], hy, 0.72) })
      set(`paw${side}`, { cx: hx, cy: hy })
    }

    // ---- Rope, from the front hand to the ring on the block ----
    show('rope', pulling)
    if (pulling) {
      const turn = (lean * Math.PI) / 180
      const [hx, hy] = hands[0]
      const fromX = x + (hx * Math.cos(turn) - hy * Math.sin(turn)) * size
      const fromY = ground + (hx * Math.sin(turn) + hy * Math.cos(turn)) * size
      const toY = floor - heightOf(step) + 24
      const sag = 16 * (1 - Math.abs(lean + 10) / 17)
      set('rope', { d: `M${fromX} ${fromY}Q${(fromX + blockX) / 2} ${(fromY + toY) / 2 + sag} ${blockX + 3} ${toY}` })
    }

    // ---- The small jokes ----
    for (let i = 0; i < 3; i++) {
      const drop = (t / 420 + i / 3) % 1
      set(`sweat${i}`, {
        opacity: pulling && step !== 0 ? 1 - drop : 0,
        transform: `translate(${x - (32 + drop * 30) * size} ${ground - (96 + Math.sin(drop * 3) * 24 - i * 9) * size})`,
      })
    }
    const top = floor - heightOf(step)
    show('bug', step === TESTING && t < at.land + 500)
    set('bug', { transform: `translate(${blockX + block * 0.4 + Math.sin(t / 120) * (landed ? 0 : 9)} ${top}) scale(${landed ? '1.9 .22' : '1 1'})` })
    show('flame', rocket && dragging)
    set('flame', { transform: `translate(${blockX + block} ${floor - heightOf(step) * 0.5}) scale(${1 + Math.sin(t / 22) * 0.22} 1)` })
    const puff = clamp((t - at.drag) / 420)
    show('dust', puff > 0 && puff < 1)
    set('dust', { transform: `translate(${slot + block + 30} ${floor})`, 'fill-opacity': 0.55 * (1 - puff) })
    for (let i = 0; i < 4; i++)
      set(`puff${i}`, { cx: i * (10 + puff * 20), cy: -6 - puff * (12 + (i % 2) * 12), r: 6 + puff * 11 })

    // The grapes hang over the last step the whole time: the reason for building the stairs.
    const vineX = Math.min(W - 24, standAt(LAST) + 84 * size)
    const vineY = floor - heightOf(LAST) - 100 * size
    const pick = proud ? ease((t - at.land - 350) / 280) : 0
    const regrow = reset > 0 ? ease((run - 0.4) / 0.5) : 1
    set('vine', { transform: `translate(${vineX} ${vineY - pick * 12})` })
    set('grapes', {
      transform: `translate(${mix(vineX, x + 53 * size, pick)} ${mix(vineY, ground - 50 * size, pick)}) scale(${size * regrow}) rotate(${Math.sin(t / 400) * 4 * (1 - pick)})`,
    })
    const party = clamp((t - at.land - 250) / 1900)
    for (let i = 0; i < 21; i++) {
      const spin = i * 137.5
      set(`bit${i}`, {
        opacity: !latest.current.still && step === LAST && party > 0 && party < 1 ? 1 - party ** 3 : 0,
        transform: `translate(${x + Math.cos(spin) * (30 + i * 9) * Math.sqrt(party) * 1.3} ${ground - 60 - (70 + (i % 5) * 18) * Math.sin(party * 2.6) + party * 60}) rotate(${spin + party * 500})`,
      })
    }

    // ---- Speech bubble ----
    const words = reset > 0 ? '' : jokes[step][t < at.land ? 0 : 1]
    show('bubble', words)
    if (words) {
      if (p.words.textContent !== words) p.words.textContent = words
      const half = p.words.getComputedTextLength() / 2 + 18
      const tall = geo.text * 1.9
      const middle = Math.min(W - half - 4, Math.max(half + 4, x))
      const above = ground - 122 * size - (dragging ? 0 : 6)
      set('bubble', { transform: `translate(${middle} ${Math.max(tall + 14, above)})` })
      set('balloon', { x: -half, y: -tall - 11, width: half * 2, height: tall })
      set('pointer', { transform: `translate(${Math.min(half - 20, Math.max(20 - half, x - middle))} -12)` })
      set('words', { y: -11 - tall / 2 })
    }
  }

  useEffect(() => {
    latest.current = { draw, onDone, step, still: paused || reduced }
  })

  // A new step starts from the beginning. While paused, it shows how that step ends.
  useEffect(() => {
    time.current = latest.current.still ? timing(step).settled : 0
  }, [step, take])

  useEffect(() => {
    parts.current = {}
    svg.current.querySelectorAll('[data-p]').forEach((el) => { parts.current[el.dataset.p] = el })
    draw()
    document.fonts.ready.then(() => latest.current.draw())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo, step, take])

  useEffect(() => {
    if (!visible || paused || reduced) return
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      time.current += Math.min(50, Math.max(0, now - last))
      last = now
      if (time.current >= timing(latest.current.step).total) latest.current.onDone()
      else latest.current.draw()
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [visible, paused, reduced])

  const { W, H, block, base, rise, text, label } = geo
  const ink = { fill: 'none', stroke: P.night, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' }
  return (
    <svg className="climb" ref={svg} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <clipPath id="climb-floor"><rect x="-400" y="-400" width={W + 800} height={H - 14 + 400} /></clipPath>
      <g clipPath="url(#climb-floor)">
        <g data-p="flame">
          <path d="M-4-26Q40-34 92 0 40 34-4 26z" fill={P.amber} />
          <path d="M-4-14Q22-18 50 0 22 18-4 14z" fill={P.ivory} />
        </g>
        {steps.map(([name], i) => {
          const h = base + i * rise
          return (
            <g key={name} data-p={`block${i}`}>
              <rect x="2" y={-h} width={block - 4} height={h + 12} rx="10" fill={COLORS[i]} />
              <rect x="10" y={-h + 5} width={block - 20} height="4" rx="2" fill={P.paper} opacity=".45" />
              <text className="climb__number" x={label ? 18 : 12} y={-h + (label ? 45 : 41)} fontSize={label ? 34 : 29}>{i + 1}</text>
              <path d={ICONS[i]} {...ink} transform={label ? `translate(${block - 52} ${-h + 15}) scale(.85)` : `translate(${block - 41} ${-h + 17}) scale(.74)`} />
              {label && <text className="climb__name" x="18" y={-h + 66} fontSize="14">{name}</text>}
              <circle cx="3" cy={-h + 24} r="6" fill="none" stroke={P.bronze} strokeWidth="4" />
            </g>
          )
        })}
      </g>
      <g data-p="vine">
        <path d="M0 2C-5-60 5-120 0-600" fill="none" stroke={P.mint} strokeWidth="3" strokeLinecap="round" />
        <path d="M0-4c-6-14-20-14-26-6 6 10 18 12 26 6zM1-20c6-12 16-11 21-5-5 8-14 10-21 5z" fill={P.mint} />
      </g>
      <path d={`M-400 ${H - 13}H${W + 400}`} stroke={P.haze} strokeWidth="2" />
      <g data-p="dust" fill={P.mist}>{[0, 1, 2, 3].map((i) => <circle key={i} data-p={`puff${i}`} />)}</g>
      <path data-p="rope" fill="none" stroke={P.copper} strokeWidth="5" strokeLinecap="round" />
      <g data-p="bug">
        <path d="m-12-6-9 6M-3-5l-2 5M8-6l8 6M8-18l7-9M4-19l1-11" {...ink} stroke={P.plum} />
        <ellipse cx="-3" cy="-12" rx="15" ry="9" fill={P.plum} />
        <circle cx="10" cy="-14" r="7" fill={P.amber} />
        <circle cx="12" cy="-15" r="2" fill={P.night} />
      </g>
      {Array.from({ length: 21 }, (_, i) => (
        <rect key={i} data-p={`bit${i}`} x="-5" y="-3" width="10" height="6" rx="1" fill={COLORS[i % COLORS.length]} />
      ))}
      <OxWorker />
      {[0, 1, 2].map((i) => <path key={i} data-p={`sweat${i}`} d="M0-9q6 9 0 12-6-3 0-12z" fill={P.mint} />)}
      <g data-p="grapes" fill={P.haze} stroke={P.mist} strokeWidth="1.6">
        {[[-9, 9], [0, 7], [9, 9], [-5, 18], [5, 18], [0, 27]].map(([cx, cy]) => <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r="6.6" />)}
      </g>
      <g data-p="bubble">
        <rect data-p="balloon" rx="12" fill={P.paper} />
        <path data-p="pointer" d="M-9 0h18L0 12z" fill={P.paper} />
        <text data-p="words" className="climb__words" fontSize={text} textAnchor="middle" dominantBaseline="central" />
      </g>
    </svg>
  )
}
