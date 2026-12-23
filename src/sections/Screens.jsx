import { PALETTE as P } from '../palette.js'
import { Box, Grid, Menu, Pill, T } from './ScreenParts.jsx'

// Dummy interfaces standing in for real screenshots: made-up layouts with made-up values.
// Folder.jsx shows them; swap in an <img> there once real ones are cleared for use.
const INK = P.indigo
const line = { fill: 'none', strokeLinejoin: 'round', strokeLinecap: 'round' }

// A made-up signal. Each channel wobbles differently.
const signal = (i, channel) =>
  Math.sin(i * 0.42 + channel * 1.7) * 0.5 + Math.sin(i * 1.13 + channel) * 0.28 + Math.sin(i * 0.17) * 0.22
const trace = (from, to, x, y, dx, height, channel) =>
  Array.from({ length: to - from }, (_, k) =>
    `${k ? 'L' : 'M'}${(x + (from + k) * dx).toFixed(1)} ${(y - signal(from + k, channel) * height).toFixed(1)}`).join('')
export const SCREENS = {
  pressure: {
    color: P.haze,
    files: [
      ['Live dashboard', () => (
        <>
          <Menu items={['Live', 'Channels', 'Packets', 'Export']} active={0} fill={P.dusk} />
          {[['P-01', '101.3'], ['P-02', '98.7'], ['P-03', '104.2']].map(([name, value], i) => (
            <g key={name}>
              <Box x={118 + i * 118} y={44} w={110} h={58} />
              <T x={130 + i * 118} y={64}>{name}</T>
              <T x={130 + i * 118} y={90} size={21} weight={800}>{value}</T>
              <T x={218 + i * 118} y={90} size={11} end>kPa</T>
            </g>
          ))}
          <Box x={118} y={114} w={346} h={172} />
          <Grid x={130} y={146} w={322} gap={31} rows={5} />
          <T x={130} y={134}>Pressure, last 60 seconds</T>
          {[P.copper, P.mint, P.indigo].map((color, c) => (
            <path key={color} d={trace(0, 54, 130, 180 + c * 32, 6.05, 24, c)} stroke={color} strokeWidth="3" {...line} />
          ))}
        </>
      )],
      ['Channels', () => (
        <>
          <T x={18} y={58} size={18} weight={800}>All channels</T>
          <Pill x={386} y={43} w={76} fill={P.mint}>Streaming</Pill>
          {Array.from({ length: 9 }, (_, i) => {
            const x = 18 + (i % 3) * 150, y = 74 + Math.floor(i / 3) * 74
            return (
              <g key={i}>
                <Box x={x} y={y} w={144} h={66} fill={i === 4 ? P.ivory : P.pale} />
                <T x={x + 11} y={y + 19}>{`P-0${i + 1}`}</T>
                <T x={x + 133} y={y + 19} weight={800} end>{(98 + ((i * 37) % 80) / 10).toFixed(1)}</T>
                <path d={trace(0, 25, x + 11, y + 43, 5.08, 13, i)} stroke={i === 4 ? P.copper : P.haze} strokeWidth="2.6" {...line} />
              </g>
            )
          })}
        </>
      )],
      ['Packet log', () => (
        <>
          <rect y="30" width="480" height="270" fill={P.night} />
          <g fontFamily="VT323, monospace">
            {Array.from({ length: 10 }, (_, i) => (
              <g key={i} fontSize="19" fill={i === 6 ? P.copper : P.mist}>
                <text x="18" y={56 + i * 25}>{`12:04:0${i}`}</text>
                <text x="104" y={56 + i * 25}>
                  {Array.from({ length: 8 }, (_, k) => ((i * 71 + k * 47 + i * k * 13) % 256).toString(16).padStart(2, '0')).join(' ').toUpperCase()}
                </text>
                <text x="462" y={56 + i * 25} textAnchor="end" fill={i === 6 ? P.copper : P.mint}>{i === 6 ? 'RETRY' : 'OK'}</text>
              </g>
            ))}
          </g>
        </>
      )],
    ],
  },
  testdb: {
    color: P.mint,
    files: [
      ['Requisitions', () => (
        <>
          <Menu items={['Requests', 'Approvals', 'Sensors', 'Reports']} active={0} fill={P.pine} />
          <T x={120} y={62} size={18} weight={800}>Requisitions</T>
          <Pill x={384} y={46} w={80} fill={P.copper}>+ New</Pill>
          {['No.', 'Test', 'Status'].map((name, i) => <T key={name} x={[120, 176, 384][i]} y={92} size={11} fill={P.bronze}>{name}</T>)}
          {[['Load test', 'Approved'], ['Leak check', 'In review'], ['Static fire', 'Approved'], ['Vibration', 'Draft'], ['Pressure hold', 'In review'], ['Thermal soak', 'Approved']].map(([name, status], i) => (
            <g key={name}>
              <Box x={112} y={101 + i * 31} w={356} h={26} r={6} />
              <T x={120} y={118 + i * 31}>{`R-${104 + i}`}</T>
              <T x={176} y={118 + i * 31} weight={700}>{name}</T>
              <Pill x={384} y={104 + i * 31} w={80} fill={{ Approved: P.mint, Draft: P.mist, 'In review': P.copper }[status]}>{status}</Pill>
            </g>
          ))}
        </>
      )],
      ['Approval', () => (
        <>
          <T x={24} y={64} size={18} weight={800}>R-105, Leak check</T>
          <path d="M66 104h232" stroke={P.mint} strokeWidth="4" />
          <path d="M298 104h116" stroke={P.mist} strokeWidth="4" />
          {['Request', 'Lead', 'Safety', 'Test bay'].map((name, i) => (
            <g key={name}>
              <circle cx={66 + i * 116} cy="104" r="14" fill={[P.mint, P.mint, P.copper, P.mist][i]} />
              {i < 2 ? <path d={`m${60 + i * 116} 104 4 5 8-9`} stroke={P.night} strokeWidth="3" {...line} />
                : <T x={66 + i * 116} y={108} weight={800} mid>{i + 1}</T>}
              <T x={66 + i * 116} y={138} mid>{name}</T>
            </g>
          ))}
          <Box x={24} y={156} w={432} h={76} />
          {[['Sensors', '12'], ['Test bay', '2'], ['Calibration', 'Valid']].map(([name, value], i) => (
            <g key={name}>
              <T x={42 + i * 144} y={182} size={11} fill={P.bronze}>{name}</T>
              <T x={42 + i * 144} y={210} size={20} weight={800}>{value}</T>
            </g>
          ))}
          <Box x={24} y={246} w={130} h={36} fill={P.pine} />
          <T x={89} y={269} size={13} fill={P.paper} weight={700} mid>Approve</T>
          <Box x={164} y={246} w={110} h={36} fill={P.mist} />
          <T x={219} y={269} size={13} weight={700} mid>Send back</T>
        </>
      )],
      ['Calibration', () => (
        <>
          <T x={24} y={64} size={18} weight={800}>Calibration</T>
          <Box x={24} y={80} w={248} h={204} />
          <T x={38} y={102}>Checks per month</T>
          <Grid x={38} y={126} w={220} gap={34} rows={5} />
          {[0.45, 0.7, 0.55, 0.9, 0.65, 0.8, 0.5].map((h, i) => (
            <Box key={i} x={42 + i * 31} y={264 - h * 138} w={20} h={h * 138} r={5} fill={i === 3 ? P.copper : P.mint} />
          ))}
          {['Load cell', 'Pressure', 'Thermo', 'Flow'].map((name, i) => (
            <g key={name}>
              <Box x={284} y={80 + i * 52} w={172} h={46} />
              <circle cx="304" cy={103 + i * 52} r="7" fill={i === 1 ? P.copper : P.mint} />
              <T x={320} y={107 + i * 52} weight={700}>{name}</T>
              <T x={444} y={107 + i * 52} size={11} end>{i === 1 ? 'Due soon' : 'Valid'}</T>
            </g>
          ))}
        </>
      )],
    ],
  },
  predict: {
    color: P.copper,
    files: [
      ['Filled gap', () => (
        <>
          <Menu items={['Signals', 'Models', 'Results', 'Data']} active={0} fill={P.plum} />
          <T x={120} y={62} size={18} weight={800}>Sensor 14</T>
          <Pill x={372} y={46} w={92} fill={P.ivory}>Gap filled</Pill>
          <Box x={118} y={78} w={346} h={174} />
          <rect x="234" y="78" width="96" height="174" fill={P.copper} opacity=".34" />
          <Grid x={130} y={105} w={322} gap={30} rows={5} />
          <path d={trace(0, 20, 130, 166, 6.05, 62, 2)} stroke={INK} strokeWidth="3.5" {...line} />
          <path d={trace(32, 54, 130, 166, 6.05, 62, 2)} stroke={INK} strokeWidth="3.5" {...line} />
          <path d={trace(19, 33, 130, 166, 6.05, 62, 2)} stroke={P.plum} strokeWidth="4" strokeDasharray="1 8" {...line} />
          <path d="M122 273h20" stroke={INK} strokeWidth="4" {...line} />
          <T x={150} y={277}>Measured</T>
          <path d="M236 273h20" stroke={P.plum} strokeWidth="4" strokeDasharray="1 8" {...line} />
          <T x={264} y={277}>Predicted</T>
        </>
      )],
      ['Models', () => (
        <>
          <T x={24} y={64} size={18} weight={800}>Compare models</T>
          {[['Random forest', [0.4, 0.34, 0.86]], ['Gradient boosting', [0.32, 0.28, 0.92]], ['Baseline', [0.84, 0.74, 0.42]]].map(([name, bars], i) => (
            <g key={name}>
              <Box x={24} y={80 + i * 69} w={432} h={61} fill={i === 1 ? P.ivory : P.pale} />
              <circle cx="44" cy={110 + i * 69} r="7" fill={i === 1 ? P.copper : P.mist} />
              <T x={60} y={115 + i * 69} size={13} weight={700}>{name}</T>
              {bars.map((w, k) => (
                <g key={k}>
                  <T x={236} y={98 + i * 69 + k * 16} size={11} end>{['RMSE', 'MAE', 'R²'][k]}</T>
                  <Box x={246} y={90 + i * 69 + k * 16} w={194} h={8} r={4} fill={P.mist} />
                  <Box x={246} y={90 + i * 69 + k * 16} w={194 * w} h={8} r={4} fill={k === 2 ? P.mint : P.plum} />
                </g>
              ))}
            </g>
          ))}
        </>
      )],
      ['Results', () => (
        <>
          <T x={24} y={64} size={18} weight={800}>Predicted and measured</T>
          <Box x={24} y={80} w={286} h={204} />
          <Grid x={38} y={106} w={258} gap={38} rows={5} />
          <path d="M44 270 290 94" stroke={P.haze} strokeWidth="2.5" strokeDasharray="5 6" {...line} />
          {Array.from({ length: 34 }, (_, i) => (
            <circle key={i} cx={50 + i * 7} cy={265 - i * 5 + Math.sin(i * 5) * 13} r="4.6" fill={i % 4 ? P.plum : P.copper} />
          ))}
          <T x={324} y={98}>Sensors used</T>
          {[0.92, 0.74, 0.6, 0.45, 0.3].map((w, i) => (
            <g key={i}>
              <T x={324} y={128 + i * 33} size={11}>{`S-${11 + i}`}</T>
              <Box x={356} y={119 + i * 33} w={100} h={10} r={5} fill={P.mist} />
              <Box x={356} y={119 + i * 33} w={100 * w} h={10} r={5} fill={P.mint} />
            </g>
          ))}
        </>
      )],
    ],
  },
}
