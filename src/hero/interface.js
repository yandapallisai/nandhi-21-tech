import { PALETTE as P } from '../palette.js'

// The made-up app on the laptop and phone. It controls the small device on the desk, so
// `level` (0 to 1) drives both the slider here and the light on the device.
const FONT = '"Archivo Variable", sans-serif'

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return [canvas, canvas.getContext('2d')]
}

const tools = (c) => ({
  panel(x, y, w, h, r, color) {
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  },
  dot(x, y, r, color) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, 7)
    c.fill()
  },
  text(words, x, y, size, color, weight = 700) {
    c.fillStyle = color
    c.font = `${weight} ${size}px ${FONT}`
    c.fillText(words, x, y)
  },
  // A dial: a grey ring, the lit part of it, and the number in the middle.
  dial(x, y, r, level) {
    const from = Math.PI * 0.75
    c.lineWidth = r * 0.24
    c.lineCap = 'round'
    c.strokeStyle = P.haze
    c.beginPath()
    c.arc(x, y, r, from, from + Math.PI * 1.5)
    c.stroke()
    c.strokeStyle = P.copper
    c.beginPath()
    c.arc(x, y, r, from, from + Math.PI * 1.5 * Math.max(0.01, level))
    c.stroke()
    c.textAlign = 'center'
    this.text(`${Math.round(level * 100)}`, x, y + r * 0.2, r * 0.6, P.indigo, 800)
    c.textAlign = 'left'
  },
})

export function createDesktopApp() {
  const [canvas, c] = makeCanvas(1280, 792)
  const { panel, dot, text, dial } = tools(c)
  return {
    canvas,
    draw(level) {
      panel(0, 0, 1280, 792, 0, P.paper)
      panel(0, 0, 250, 792, 0, P.dusk)
      dot(58, 62, 20, P.copper)
      text('Your app', 94, 72, 28, P.ivory)
      ;['Overview', 'Devices', 'People', 'Reports', 'Settings'].forEach((name, i) => {
        if (i === 1) panel(24, 172, 202, 54, 12, P.haze)
        text(name, 48, 145 + i * 62, 24, i === 1 ? P.paper : P.mist, 600)
      })

      text('Devices', 300, 84, 46, P.indigo, 800)
      panel(1050, 42, 180, 56, 14, P.copper)
      text('Add new', 1090, 79, 25, P.night)

      panel(300, 134, 440, 350, 24, P.pale)
      text('Desk light', 332, 186, 28, P.indigo)
      dial.call(tools(c), 520, 340, 96, level)

      panel(770, 134, 460, 350, 24, P.pale)
      text('This week', 802, 186, 28, P.indigo)
      ;[0.5, 0.72, 0.4, 0.86, 0.62, 0.95, 0.55].forEach((h, i) =>
        panel(804 + i * 58, 446 - h * 210, 38, h * 210, 9, i === 5 ? P.copper : P.mint))

      ;['Front door', 'Workshop', 'Greenhouse'].forEach((name, i) => {
        const y = 514 + i * 84
        panel(300, y, 930, 68, 16, P.pale)
        dot(342, y + 34, 13, [P.mint, P.copper, P.plum][i])
        text(name, 376, y + 43, 25, P.indigo)
        const on = i !== 1 || level > 0.5
        panel(1130, y + 17, 68, 34, 17, on ? P.mint : P.haze)
        dot(on ? 1180 : 1148, y + 34, 13, P.paper)
      })
    },
  }
}

export function createPhoneApp() {
  const [canvas, c] = makeCanvas(400, 820)
  const { panel, dot, text, dial } = tools(c)
  return {
    canvas,
    draw(level) {
      panel(0, 0, 400, 820, 0, P.paper)
      text('Desk light', 40, 116, 44, P.indigo, 800)
      dial.call(tools(c), 200, 310, 112, level)
      panel(40, 482, 320, 74, 18, P.copper)
      text('Turn on', 144, 530, 31, P.night)
      for (let i = 0; i < 2; i++) {
        panel(40, 580 + i * 98, 320, 80, 18, P.pale)
        dot(82, 620 + i * 98, 15, i ? P.plum : P.mint)
        panel(116, 612 + i * 98, [170, 130][i], 16, 8, P.haze)
      }
    },
  }
}
