import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { PALETTE as P } from '../palette.js'
import { buildDesk } from './desk.js'
import { DRAW_SECONDS, OPENING, roomAcross, roomDown, shiftDown, shiftRight, sweepStart, wideness } from './framing.js'
import { createSketch } from './sketch.js'

const mix = (a, b, t) => a + (b - a) * t
const clamp = (v) => Math.min(1, Math.max(0, v))
const smooth = (v) => { const t = clamp(v); return t * t * (3 - 2 * t) }

// Scroll sections: 0 the pencil sketch, 0.5 to 1.25 it becomes the finished product,
// 1.75 to 3 the camera moves into the laptop's screen.
export function createScene(canvas, { reducedMotion = false, startedAt = performance.now(), onReady } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1
  renderer.shadowMap.enabled = true
  renderer.autoClear = false
  const camera = new THREE.PerspectiveCamera(30, 1, 0.2, 40)

  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const environment = pmrem.fromScene(room, 0.04)
  room.dispose()
  pmrem.dispose()

  const scene = new THREE.Scene()
  const key = new THREE.DirectionalLight(P.ivory, 2.8)
  key.position.set(-5, 8, 4)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.02
  key.shadow.radius = 4
  Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4, bottom: -4, near: 1, far: 20 })
  const rim = new THREE.DirectionalLight(P.copper, 1.6)
  rim.position.set(6, 3, -5)
  scene.add(key, rim)
  scene.environment = environment.texture
  scene.environmentIntensity = 0.55

  const desk = buildDesk()
  const groundMaterial = new THREE.ShadowMaterial({ opacity: 0.4 })
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), groundMaterial)
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(desk.root, ground)
  // Nothing that moves changes its shadow, so the shadows are worked out once.
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const sketch = createSketch(renderer)
  const u = sketch.uniforms

  // The laptop's screen, for the move into it.
  desk.root.updateMatrixWorld(true)
  const screenAt = desk.screen.getWorldPosition(new THREE.Vector3())
  const outward = new THREE.Vector3(0, 0, 1).applyQuaternion(desk.screen.getWorldQuaternion(new THREE.Quaternion()))
  const before = (distance) => screenAt.clone().addScaledVector(outward, distance).toArray()
  const POSES = [
    { s: 0, ...OPENING },
    { s: 0.5, eye: [3.1, 4.3, 9], look: [0.3, 0.75, 0.2], w: 2.75, h: 2.05 },
    { s: 1.25, eye: [0.9, 2.9, 9], look: [0.25, 1.0, 0.2], w: 2.75, h: 2.05 },
    { s: 1.75, eye: [-0.6, 2.6, 9], look: [0.15, 1.02, 0.2], w: 2.7, h: 2 },
    { s: 2.5, eye: before(4), look: screenAt.toArray(), w: 0.75, h: 0.6 },
    { s: 3, eye: before(3), look: screenAt.toArray(), w: 0.35, h: 0.3 },
  ]

  const pointer = { x: 0, y: 0, tx: 0, ty: 0, over: false }
  const spotlight = new THREE.Vector2(0.6, 0.5) // The coloured-in patch, as a fraction of the picture.
  const spot = new THREE.Vector3()
  let width = 1
  let height = 1
  let target = 0
  let section = null
  let time = 0
  let last = 0
  let raf = 0
  let visible = true
  let ready = false
  let disposed = false
  let peek = 0
  let screenDue = 0
  let shown = -1

  function placeCamera(wide) {
    let i = 0
    while (i < POSES.length - 2 && section > POSES[i + 1].s) i++
    const a = POSES[i], b = POSES[i + 1]
    const t = smooth((section - a.s) / (b.s - a.s))
    const blend = (name) => a[name].map((v, n) => mix(v, b[name][n], t))
    const sway = 1 - smooth(section - 1.2)
    camera.position.fromArray(blend('eye'))
    camera.position.x += pointer.x * 0.5 * sway
    camera.position.y -= pointer.y * 0.25 * sway
    const look = blend('look')
    camera.lookAt(...look)
    // Beside the text on wide screens, under it on tall ones, then centred.
    const aside = 1 - smooth((section - 0.35) / 0.7)
    const share = mix(1, roomAcross(wide), aside)
    const distance = camera.position.distanceTo(spot.fromArray(look))
    const half = Math.max(mix(a.h, b.h, t) / mix(1, roomDown(wide), aside),
      mix(a.w, b.w, t) / camera.aspect / share) / distance
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(half))
    camera.setViewOffset(width, height, -shiftRight(wide) * aside * width, -shiftDown(wide) * aside * height, width, height)
    camera.updateMatrixWorld()
  }

  function render() {
    const wide = wideness(camera.aspect)
    const progress = reducedMotion ? 1 : clamp(time / DRAW_SECONDS)
    // The sweep starts where the drawing does, not in the empty paper beside it.
    const start = sweepStart(wide)
    u.drawn.value = mix(start, 1.12, progress)
    u.shaded.value = mix(start - 0.1, 1.15, reducedMotion ? 1 : clamp((time - 0.2) / (DRAW_SECONDS + 0.3)))
    u.built.value = mix(-0.15, 1.2, clamp((section - 0.5) / 0.75))
    // The drawing shimmers slightly, as if redrawn several times a second.
    u.boil.value = reducedMotion ? 0 : Math.floor(time * 5) % 13

    placeCamera(wide)

    const peeking = pointer.over && progress === 1 && section < 0.45
    spotlight.x = mix(spotlight.x, (pointer.tx + 1) / 2, 0.16)
    spotlight.y = mix(spotlight.y, (1 - pointer.ty) / 2, 0.16)
    peek = mix(peek, peeking ? 1 : 0, 0.1)
    u.peek.value.set(spotlight.x * width, spotlight.y * height, peek * Math.min(width, height) * 0.15)

    // Someone is using the app: the brightness goes up and down, and the device follows.
    const level = reducedMotion ? 0.8 : 0.12 + 0.88 * smooth(0.5 + Math.sin(time * 0.9) * 0.9)
    desk.update(level, reducedMotion || time % 1.2 < 0.7)
    if (time >= screenDue && Math.abs(level - shown) > 0.004) {
      screenDue = time + 0.06
      shown = level
      desk.drawScreens(level)
    }
    sketch.render(scene, camera, ground)
  }

  function frame(now) {
    // Follows the clock, so the drawing takes as long on a slow device as on a fast one.
    const dt = last ? Math.min(0.2, (now - last) / 1000) : 0.016
    last = now
    if (!reducedMotion) time += dt
    const ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 7)
    section = section === null ? target : mix(section, target, ease)
    pointer.x = mix(pointer.x, pointer.tx, ease * 0.4)
    pointer.y = mix(pointer.y, pointer.ty, ease * 0.4)
    render()
    // With reduced motion there is nothing to animate, so it draws only when asked.
    raf = visible && !reducedMotion ? requestAnimationFrame(frame) : 0
    if (!raf) last = 0
  }
  const wake = () => { if (ready && visible && !raf) raf = requestAnimationFrame(frame) }

  const resizeObserver = new ResizeObserver(() => {
    if (!canvas.clientWidth || !canvas.clientHeight) return
    width = canvas.clientWidth
    height = canvas.clientHeight
    camera.aspect = width / height
    renderer.setSize(width, height, false)
    sketch.resize(width, height)
    wake()
  })
  resizeObserver.observe(canvas)
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    wake()
  })
  visibility.observe(canvas)

  function onMove(e) {
    if (e.pointerType !== 'mouse') return
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1
    // Moving over the sketch colours in the part under the mouse; moving over text does not.
    pointer.over = !e.target.closest?.('a, button, p, h1, li')
  }
  const onLeave = () => { pointer.over = false }
  if (!reducedMotion) {
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
  }

  sketch.prepare(scene, camera).then(() => {
    if (disposed) return
    ready = true
    // Joins the drawing where the picture shown until now has got to.
    time = (performance.now() - startedAt) / 1000
    if (width > 1) {
      section = target
      render()
      onReady?.()
    }
    wake()
  })

  return {
    setSection(value) {
      target = value
      wake()
    },
    dispose() {
      disposed = true
      visible = false
      cancelAnimationFrame(raf)
      resizeObserver.disconnect()
      visibility.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      desk.dispose()
      sketch.dispose()
      ground.geometry.dispose()
      groundMaterial.dispose()
      environment.dispose()
      key.dispose()
      renderer.dispose()
    },
  }
}
