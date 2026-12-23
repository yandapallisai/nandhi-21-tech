import FoxHead from '../FoxHead.jsx'
import { PALETTE as P } from '../palette.js'

// The logo's fox with a body, for the process section. Its feet stand on 0,0 and it looks to
// the right. Climb.jsx moves everything that has a data-p name.
export default function FoxWorker() {
  const limb = { fill: 'none', stroke: P.copper, strokeWidth: 10, strokeLinecap: 'round' }
  return (
    <g data-p="fox" style={{ '--x': 0.9 }}>
      <g data-p="tail">
        <path d="M-12-4C-38 6-68-6-70-34c-1-14 6-24 14-30 2 11 9 14 16 21 10 10 14 22 28 25z" fill={P.amber} />
        <path d="M-70-34c-1-14 6-24 14-30 2 11 9 14 16 21-6 11-20 15-30 9z" fill={P.ivory} />
      </g>
      <path data-p="armBack" {...limb} />
      <circle data-p="pawBack" r="6.5" fill={P.ivory} />
      <ellipse data-p="footBack" cx="-12" cy="-5" rx="13" ry="6" fill={P.copper} />
      <path d="M0-56c18 0 25 20 25 33S15 0 0 0s-25-10-25-23S-18-56 0-56z" fill={P.amber} />
      <ellipse cx="7" cy="-20" rx="14" ry="18" fill={P.ivory} />
      <ellipse data-p="footFront" cx="13" cy="-5" rx="14" ry="6" fill={P.copper} />
      <g data-p="head">
        <g transform="translate(-35 -112) scale(.78)"><FoxHead working /></g>
      </g>
      <path data-p="armFront" {...limb} />
      <circle data-p="pawFront" r="6.5" fill={P.ivory} />
    </g>
  )
}
