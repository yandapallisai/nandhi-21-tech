import { OX } from './oxColors.js'

// The ox's face, 100 by 100. The logo and the ox in the process section both use it.
// `--x` and `--y` (-1 to 1) turn it; `working` adds the squint used while pulling.
export default function OxHead({ working = false }) {
  const line = { stroke: OX.line, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const half = (
    <>
      <path d="M29 48C20 41 9 41 4 48c2 8 13 11 24 8z" fill={OX.muzzle} {...line} />
      <path d="M26 49c-6-4-12-4-17-1 4 4 10 5 17 4z" fill={OX.shade} />
      <path d="M31 45C19 45 12 38 14 28c1-6 5-11 11-14 1 5-2 8-1 13 1 4 5 5 12 6z" fill={OX.horn} {...line} />
      <path d="M29 42c-7 0-12-4-12-10 4 5 8 5 14 5z" fill={OX.hornShade} />
    </>
  )
  return (
    <>
      <g className="ox__ears">
        {half}
        <g transform="matrix(-1 0 0 1 100 0)">{half}</g>
      </g>
      <path d="M50 29c-13 0-20 8-21 19-1 8-7 13-7 22 0 11 12 17 28 17s28-6 28-17c0-9-6-14-7-22-1-11-8-19-21-19z" fill={OX.skin} />
      <path d="M23 66c5-3 9 0 14-5h26c5 5 9 2 14 5 2 13-9 21-27 21S21 79 23 66z" fill={OX.muzzle} />
      <path d="M50 29c-13 0-20 8-21 19-1 8-7 13-7 22 0 11 12 17 28 17s28-6 28-17c0-9-6-14-7-22-1-11-8-19-21-19z" fill="none" {...line} />
      <path d="M32 36c1-9 8-13 18-13s17 4 18 13c-5-2-8-1-11 1-1 5-4 7-8 7 2-3 1-5-1-7-5-3-11-3-16-1z" fill={OX.hair} {...line} />
      <path d="M31 31c2-10 9-15 19-15s17 5 19 15c-12-5-26-5-38 0z" fill={OX.trim} {...line} />
      <path d="M39 22q5-3 11-3" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.8" strokeLinecap="round" />
      <g className="ox__face">
        <path d="M34 43q4-3 8-1M58 42q4-2 8 1" fill="none" {...line} strokeWidth="2.6" />
        <g data-p="eyes">
          <g fill="#fff" {...line} strokeWidth="1.6">
            <ellipse cx="38.5" cy="54" rx="6.2" ry="7.4" />
            <ellipse cx="61.5" cy="54" rx="6.2" ry="7.4" />
          </g>
          <g className="ox__eyes">
            <circle cx="39" cy="54.5" r="4.5" fill={OX.line} />
            <circle cx="61" cy="54.5" r="4.5" fill={OX.line} />
            <circle cx="40.6" cy="52.6" r="1.5" fill="#fff" />
            <circle cx="62.6" cy="52.6" r="1.5" fill="#fff" />
          </g>
        </g>
        {working && <path data-p="squint" d="m33 49 11 5-11 5M67 49l-11 5 11 5" fill="none" {...line} strokeWidth="3.4" />}
        <g className="ox__nose">
          <path d="M44 62h12c5 0 8 2 8 6s-4 6-8 5-8-1-12 0-8-1-8-5 3-6 8-6z" fill={OX.nose} {...line} strokeWidth="1.8" />
          <ellipse cx="43.5" cy="67.6" rx="3.2" ry="2.2" fill={OX.line} />
          <ellipse cx="56.5" cy="67.6" rx="3.2" ry="2.2" fill={OX.line} />
          <path data-p="mouth" d="M43 78q7 4 14 0" fill="none" {...line} />
        </g>
      </g>
    </>
  )
}
