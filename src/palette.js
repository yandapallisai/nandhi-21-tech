// Every colour on the site comes from Fibonacci numbers.
// Hue: start at the brand indigo and step by the golden angle, the turn a sunflower makes
// between seeds. Saturation and lightness: Fibonacci numbers (8, 13, 21, 34, 55, 89).
// The two page backgrounds are the lightest: 100 minus 3 and 100 minus 8.
const GOLDEN_ANGLE = 137.5
const START = 250

const tone = (step, saturation, lightness) =>
  `hsl(${(START + step * GOLDEN_ANGLE) % 360}, ${saturation}%, ${lightness}%)`

export const PALETTE = {
  night: tone(0, 34, 8),
  indigo: tone(0, 34, 13),
  dusk: tone(0, 34, 21),
  haze: tone(0, 21, 55),
  mist: tone(0, 21, 89),
  amber: tone(1, 89, 55),
  copper: tone(1, 55, 55),
  bronze: tone(1, 34, 34),
  ivory: tone(1, 55, 89),
  pale: tone(1, 34, 100 - 8),
  paper: tone(1, 34, 100 - 3),
  pine: tone(2, 34, 21),
  mint: tone(2, 34, 55),
  plum: tone(3, 21, 34),
}

// Makes each one a CSS variable: --night, --indigo and so on.
export function applyPalette() {
  for (const [name, color] of Object.entries(PALETTE))
    document.documentElement.style.setProperty(`--${name}`, color)
}
