import OxHead from '../OxHead.jsx'
import { OX } from '../oxColors.js'

// The logo's ox with a body, for the process section. Its feet stand on 0,0 and it looks to
// the right. Climb.jsx moves everything that has a data-p name.
export default function OxWorker() {
  const line = { stroke: OX.line, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const arm = (side) => (
    <>
      <path data-p={`sleeve${side}`} fill="none" stroke={OX.line} strokeWidth="16.5" strokeLinecap="round" />
      <path data-p={`arm${side}`} fill="none" stroke={side === 'Back' ? OX.coatShade : OX.coat} strokeWidth="12" strokeLinecap="round" />
      <circle data-p={`cuff${side}`} r="7.5" fill={OX.trim} {...line} />
      <circle data-p={`paw${side}`} r="6.5" fill={OX.hair} {...line} />
    </>
  )
  const foot = (side, x) => (
    <g data-p={`foot${side}`}>
      <path d={`M${x - 7}-22h14v14h-14z`} fill={OX.coatShade} {...line} />
      <path d={`M${x - 9}-2c-2-7 2-10 8-10 9 0 15 4 16 10z`} fill={OX.coat} {...line} />
      <path d={`M${x - 9}-1h24`} {...line} strokeWidth="3.5" />
    </g>
  )
  return (
    <g data-p="ox" style={{ '--x': 0.9 }}>
      <g data-p="tail">
        <path d="M-18-18C-36-14-42-26-46-38" fill="none" {...line} strokeWidth="6.5" />
        <path d="M-18-18C-36-14-42-26-46-38" fill="none" stroke={OX.skin} strokeWidth="3" strokeLinecap="round" />
        <path d="M-44-36c-9-1-13-9-9-18 2 4 5 4 7 6 4 4 5 8 2 12z" fill={OX.hair} {...line} />
      </g>
      {arm('Back')}
      {foot('Back', -11)}
      {foot('Front', 10)}
      <path d="M-15-52h30v38h-30z" fill={OX.shirt} />
      <path d="M-16-52C-25-42-28-26-29-13q14 5 28 3C0-24 0-38-2-52zM16-52C24-42 28-26 29-13q-6 4-14 4C15-24 14-40 11-52z" fill={OX.coat} {...line} />
      <path d="M-29-13q14 5 28 3C0-24 0-38-2-52M29-13q-6 4-14 4C15-24 14-40 11-52" fill="none" stroke={OX.trim} strokeWidth="4" strokeLinejoin="round" />
      <path d="M-29-13q14 5 28 3M29-13q-6 4-14 4" transform="translate(0 2.5)" fill="none" {...line} />
      <g fill={OX.muzzle} {...line} strokeWidth="1.2">
        {[-38, -29, -20].map((y) => <circle key={y} cx="-7" cy={y} r="2.3" />)}
        {[-38, -29, -20].map((y) => <circle key={y} cx="20" cy={y} r="2.3" />)}
      </g>
      {arm('Front')}
      <g data-p="head">
        <g transform="translate(-43 -119) scale(.9)"><OxHead working /></g>
      </g>
    </g>
  )
}
