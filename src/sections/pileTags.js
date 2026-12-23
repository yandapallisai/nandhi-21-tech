// Drops a card's tags into a heap. The real list items are moved, so they stay readable and
// selectable by assistive tech; physics only supplies their positions.
export function pileTags({ Bodies, Body, Composite, Constraint, Engine, Query, Sleeping }, card) {
  const items = [...card.querySelectorAll('.card__tags li')]
  const W = card.clientWidth
  const H = card.clientHeight
  const engine = Engine.create({ enableSleeping: true, gravity: { y: 1.6 } })
  const fixed = { isStatic: true, friction: 0.6 }
  Composite.add(engine.world, [
    Bodies.rectangle(W / 2, H + 50, W * 3, 100, fixed),
    Bodies.rectangle(-50, H / 2, 100, H * 4, fixed),
    Bodies.rectangle(W + 50, H / 2, 100, H * 4, fixed),
  ])

  const sizes = items.map((el) => [el.offsetWidth, el.offsetHeight])
  card.classList.add('is-piled')
  const bodies = items.map((el, i) => {
    const [w, h] = sizes[i]
    // Stagger the start heights so the tags arrive one by one.
    const x = w / 2 + ((i * 0.37 + 0.1) % 1) * Math.max(0, W - w)
    return Bodies.rectangle(x, -60 - i * 110, w, h, {
      chamfer: { radius: Math.min(12, h / 2 - 1) },
      angle: ((i * 7) % 5 - 2) * 0.22,
      friction: 0.5,
      restitution: 0.3,
      density: 0.002,
    })
  })

  const place = () => items.forEach((el, i) => {
    const { position, angle } = bodies[i]
    el.style.transform =
      `translate(${position.x - sizes[i][0] / 2}px, ${position.y - sizes[i][1] / 2}px) rotate(${angle}rad)`
  })
  place()

  let raf = 0
  let visible = false
  let dropped = false
  let grab = null
  let last = 0
  let carry = 0
  const STEP = 1000 / 60

  function frame(now) {
    raf = 0
    carry = Math.min(60, carry + (now - last || STEP))
    last = now
    while (carry >= STEP) {
      Engine.update(engine, STEP)
      carry -= STEP
    }
    place()
    // Nothing runs once the heap has settled or the card is off screen.
    if (visible && (grab || bodies.some((b) => !b.isSleeping))) raf = requestAnimationFrame(frame)
  }
  const wake = () => {
    if (raf || !visible) return
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible && !dropped) {
      dropped = true
      Composite.add(engine.world, bodies)
    }
    wake()
  }, { threshold: 0.35 })
  observer.observe(card)

  const local = (e) => {
    const rect = card.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }
  // Dragging is mouse-only, so touch always scrolls the page.
  const down = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const point = local(e)
    const [body] = Query.point(bodies, point)
    if (!body) return
    e.preventDefault()
    bodies.forEach((b) => Sleeping.set(b, false))
    const offset = { x: point.x - body.position.x, y: point.y - body.position.y }
    grab = Constraint.create({ pointA: point, bodyB: body, pointB: offset, length: 0, stiffness: 0.12, damping: 0.1 })
    Composite.add(engine.world, grab)
    card.classList.add('is-grabbing')
    wake()
  }
  const move = (e) => {
    if (grab) grab.pointA = local(e)
  }
  const up = () => {
    if (!grab) return
    Composite.remove(engine.world, grab)
    const body = grab.bodyB
    const speed = Math.hypot(body.velocity.x, body.velocity.y)
    if (speed > 25) Body.setVelocity(body, { x: body.velocity.x * 25 / speed, y: body.velocity.y * 25 / speed })
    grab = null
    card.classList.remove('is-grabbing')
  }
  card.addEventListener('pointerdown', down)
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)

  return () => {
    cancelAnimationFrame(raf)
    visible = false
    observer.disconnect()
    card.removeEventListener('pointerdown', down)
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    card.classList.remove('is-piled', 'is-grabbing')
    items.forEach((el) => { el.style.transform = '' })
    Engine.clear(engine)
  }
}
