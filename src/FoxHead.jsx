import { PALETTE as P } from './palette.js'

// The fox's face, 100 by 100. The logo and the fox in the process section both use it.
// `--x` and `--y` (-1 to 1) turn it; `working` adds the squint used while pulling.
export default function FoxHead({ working = false }) {
  return (
    <>
      <g className="fox__ears">
        <path d="M17 47 19 9q1-5 5-2l25 22zM83 47 81 9q-1-5-5-2L51 29z" fill={P.amber} />
        <path d="m23 27 1-13 11 10zM77 27l-1-13-11 10z" fill={P.night} />
      </g>
      <path d="M50 24c24 0 37 15 37 34 0 20-17 34-37 34S13 78 13 58c0-19 13-34 37-34z" fill={P.amber} />
      <g className="fox__face">
        <path d="M50 60c5-9 17-12 33-8 1 22-13 35-33 35S16 74 17 52c16-4 28-1 33 8z" fill={P.ivory} />
        <g className="fox__eyes">
          <g data-p="eyes" fill={P.night}>
            <ellipse cx="34" cy="51" rx="4.6" ry="6" />
            <ellipse cx="66" cy="51" rx="4.6" ry="6" />
          </g>
          {working && <path data-p="squint" d="m28 46 11 5-11 5M72 46l-11 5 11 5" fill="none" stroke={P.night} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />}
        </g>
        <g className="fox__nose">
          <ellipse cx="50" cy="66" rx="6.5" ry="4.6" fill={P.night} />
          <path data-p="mouth" d="M42 75q8 5 15-1" fill="none" stroke={P.night} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </g>
    </>
  )
}
