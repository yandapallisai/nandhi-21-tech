// How the opening view fits the window. Shared by the 3D scene and the sketch picture shown
// while the scene loads, so that one lies exactly over the other.
export const DRAW_SECONDS = 2.6

const mix = (a, b, t) => a + (b - a) * t
const clamp = (v) => Math.min(1, Math.max(0, v))

// `w` and `h` are the half-width and half-height kept in view at the look point.
export const OPENING = { eye: [3.4, 4.6, 9], look: [0.3, 0.75, 0.2], w: 2.75, h: 2.05 }

// 0 for tall windows, with the product under the text; 1 for wide ones, with it beside the text.
export const wideness = (aspect) => clamp((aspect - 1) / 0.45)
export const roomAcross = (wide) => mix(0.98, 0.58, wide)
export const roomDown = (wide) => mix(0.5, 0.86, wide)
export const shiftRight = (wide) => 0.19 * wide
export const shiftDown = (wide) => mix(0.13, 0.06, wide)
export const sweepStart = (wide) => mix(-0.03, 0.36, wide)

// Where the look point is, and how many pixels one unit takes there.
export function openingView(width, height) {
  const wide = wideness(width / height)
  return {
    x: width * (0.5 + shiftRight(wide)),
    y: height * (0.5 + shiftDown(wide)),
    unit: Math.min((height / 2) * roomDown(wide) / OPENING.h, (width / 2) * roomAcross(wide) / OPENING.w),
  }
}
