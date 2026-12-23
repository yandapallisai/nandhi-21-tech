import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { PALETTE as P } from '../palette.js'
import { createDesktopApp, createPhoneApp } from './interface.js'

// What gets built: an app on a laptop and phone, and three small embedded devices.
export function buildDesk() {
  const root = new THREE.Group()
  const disposables = new Set()
  const keep = (thing) => (disposables.add(thing), thing)
  const finish = (color, metalness = 0.05, roughness = 0.5) =>
    keep(new THREE.MeshPhysicalMaterial({ color, metalness, roughness, clearcoat: 0.3, clearcoatRoughness: 0.4 }))
  const m = {
    shell: finish(P.mist, 0.55, 0.38), key: finish(P.dusk), dark: finish(P.indigo, 0.2, 0.4), ivory: finish(P.ivory),
    copper: finish(P.copper, 0.8, 0.3), pine: finish(P.pine), mint: finish(P.mint), haze: finish(P.haze, 0.6, 0.35),
    plum: finish(P.plum),
  }
  const glow = (color) => keep(new THREE.MeshBasicMaterial({ color }))

  const add = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(keep(geometry), material)
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  const box = (parent, w, h, d, material, x, y, z, r = 0.03) =>
    add(parent, new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), material, x, y, z)
  const tube = (parent, r0, r1, h, material, x, y, z) =>
    add(parent, new THREE.CylinderGeometry(r0, r1, h, 55), material, x, y, z)
  const cable = (points, r, material) => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
    return add(root, new THREE.TubeGeometry(curve, 89, r, 8), material)
  }
  const group = (x, y, z, turn = 0) => {
    const g = new THREE.Group()
    g.position.set(x, y, z)
    g.rotation.y = turn
    root.add(g)
    return g
  }
  const display = (canvas) => {
    const map = keep(new THREE.CanvasTexture(canvas))
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    // Slightly brighter than white, so tone mapping does not dull the screen.
    return [map, keep(new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.5, 1.5, 1.5) }))]
  }

  // Laptop
  const laptop = group(-0.25, 0, -0.35)
  box(laptop, 3.3, 0.12, 2.2, m.shell, 0, 0.08, 0, 0.055)
  box(laptop, 3.02, 0.02, 1.02, m.dark, 0, 0.14, -0.36, 0.01)
  box(laptop, 1.05, 0.015, 0.66, m.haze, 0, 0.143, 0.68, 0.007)
  const keys = new THREE.InstancedMesh(keep(new RoundedBoxGeometry(0.19, 0.05, 0.165, 2, 0.015)), m.key, 70)
  const matrix = new THREE.Matrix4()
  for (let i = 0; i < 70; i++)
    keys.setMatrixAt(i, matrix.makeTranslation(-1.365 + (i % 14) * 0.21, 0.165, -0.74 + Math.floor(i / 14) * 0.19))
  keys.castShadow = keys.receiveShadow = true
  laptop.add(keys)
  const lid = new THREE.Group()
  lid.position.set(0, 0.13, -1.06)
  lid.rotation.x = -0.24
  laptop.add(lid)
  box(lid, 3.3, 2.14, 0.07, m.shell, 0, 1.09, 0, 0.034)
  box(lid, 3.2, 2.04, 0.02, m.dark, 0, 1.09, 0.031, 0.01)
  const desktopApp = createDesktopApp()
  const [desktopMap, desktopFace] = display(desktopApp.canvas)
  const screen = add(lid, new THREE.PlaneGeometry(3.05, 1.887), desktopFace, 0, 1.1, 0.045)
  screen.castShadow = screen.receiveShadow = false

  // Phone, leaning on a small stand
  const phone = group(2.08, 0, -0.1, -0.32)
  const body = new THREE.Group()
  body.position.set(0, 0.06, 0)
  body.rotation.x = -0.3
  phone.add(body)
  box(body, 0.78, 1.56, 0.08, m.dark, 0, 0.8, 0, 0.038)
  const phoneApp = createPhoneApp()
  const [phoneMap, phoneFace] = display(phoneApp.canvas)
  const phoneScreen = add(body, new THREE.PlaneGeometry(0.71, 1.456), phoneFace, 0, 0.8, 0.043)
  phoneScreen.castShadow = phoneScreen.receiveShadow = false
  box(phone, 0.6, 0.08, 0.62, m.copper, 0, 0.04, -0.12, 0.035)

  // Development board
  const board = group(1.42, 0.05, 1.32, 0.3)
  box(board, 1.2, 0.05, 0.62, m.pine, 0, 0, 0, 0.02)
  box(board, 0.42, 0.09, 0.38, m.haze, -0.3, 0.07, 0, 0.02)
  box(board, 0.2, 0.06, 0.2, m.dark, 0.14, 0.055, 0, 0.01)
  box(board, 0.17, 0.09, 0.22, m.shell, 0.55, 0.065, 0, 0.02)
  for (const side of [-1, 1]) {
    box(board, 0.98, 0.08, 0.06, m.dark, -0.06, 0.06, side * 0.26, 0.01)
    for (let i = 0; i < 13; i++) box(board, 0.022, 0.09, 0.022, m.copper, -0.51 + i * 0.075, 0.12, side * 0.26, 0.004)
  }
  const led = add(board, new THREE.SphereGeometry(0.028, 13, 13), glow(P.mint), 0.34, 0.05, 0.12)

  // Desk light: a round controller whose ring follows the app
  const light = group(-1.55, 0, 1.5)
  tube(light, 0.4, 0.44, 0.2, m.ivory, 0, 0.1, 0)
  tube(light, 0.29, 0.31, 0.17, m.dark, 0, 0.27, 0)
  const ringColor = glow(P.copper)
  const ring = add(light, new THREE.TorusGeometry(0.345, 0.028, 13, 89), ringColor, 0, 0.21, 0)
  ring.rotation.x = Math.PI / 2
  const knob = new THREE.Group()
  knob.position.y = 0.36
  box(knob, 0.035, 0.02, 0.15, m.copper, 0, 0, -0.17, 0.009)
  light.add(knob)

  // Sensor
  const sensor = group(0.18, 0, 1.62, -0.25)
  box(sensor, 0.5, 0.2, 0.5, m.ivory, 0, 0.1, 0, 0.07)
  for (let i = 0; i < 5; i++) box(sensor, 0.03, 0.02, 0.24, m.plum, -0.12 + i * 0.06, 0.2, 0.02, 0.008)

  cable([[0.42, 0.1, 1.55], [0.6, 0.07, 1.75], [0.78, 0.04, 1.72], [0.92, 0.12, 1.42]], 0.018, m.copper)
  cable([[1.9, 0.11, 1.15], [2.3, 0.05, 1.05], [2.0, 0.03, 0.55], [1.6, 0.05, 0.3], [1.35, 0.08, 0.2]], 0.024, m.dark)

  const lit = new THREE.Color(P.copper).multiplyScalar(2.4)
  const unlit = new THREE.Color(P.bronze)
  return {
    root, screen,
    // `level` is the brightness set in the app.
    update(level, blink) {
      ringColor.color.lerpColors(unlit, lit, level)
      knob.rotation.y = 2.2 - level * 4.4
      led.visible = blink
    },
    drawScreens(level) {
      desktopApp.draw(level)
      phoneApp.draw(level)
      desktopMap.needsUpdate = phoneMap.needsUpdate = true
    },
    dispose() {
      keys.dispose()
      disposables.forEach((thing) => thing.dispose())
    },
  }
}
