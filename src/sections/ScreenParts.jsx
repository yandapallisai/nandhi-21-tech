import { PALETTE as P } from '../palette.js'

// The pieces the dummy interfaces are drawn with.
const INK = P.indigo

export const T = ({ x, y, size = 12, fill = INK, weight = 600, end, mid, children }) => (
  <text x={x} y={y} fontSize={size} fill={fill} fontWeight={weight} textAnchor={end ? 'end' : mid ? 'middle' : 'start'}>{children}</text>
)
export const Box = ({ x, y, w, h, r = 8, fill = P.pale }) => <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />
export const Pill = ({ x, y, w, fill, color = P.night, children }) => (
  <>
    <Box x={x} y={y} w={w} h={20} r={10} fill={fill} />
    <T x={x + w / 2} y={y + 14} size={11} fill={color} weight={700} mid>{children}</T>
  </>
)

export const Grid = ({ x, y, w, gap, rows }) => Array.from({ length: rows }, (_, i) => (
  <path key={i} d={`M${x} ${y + i * gap}h${w}`} stroke={P.mist} />
))

export const Menu = ({ items, active, fill }) => (
  <>
    <rect y="30" width="104" height="270" fill={fill} />
    {items.map((name, i) => (
      <g key={name}>
        {i === active && <Box x={8} y={46 + i * 32} w={88} h={26} fill={P.haze} />}
        <T x={18} y={63 + i * 32} fill={i === active ? P.night : P.mist}>{name}</T>
      </g>
    ))}
  </>
)

// One interface in a plain window frame.
export function Screen({ name, draw }) {
  return (
    <svg viewBox="0 0 480 300">
      <rect width="480" height="300" fill={P.paper} />
      {draw()}
      <rect width="480" height="30" fill={P.indigo} />
      {[P.copper, P.ivory, P.mint].map((color, i) => <circle key={color} cx={18 + i * 16} cy="15" r="4.5" fill={color} />)}
      <T x={240} y={19} fill={P.mist} mid>{name}</T>
    </svg>
  )
}
