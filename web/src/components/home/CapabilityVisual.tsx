import trace from './rlcTrace.json'
import styles from './Capabilities.module.css'

function Scheme() {
  const links =
    'M-6 101H30M86 101H96Q104 101 104 93V72Q104 64 112 64H122M178 64H188Q196 64 196 72V110Q196 118 204 118H214M270 118H310'
  return (
    <>
      <path className={styles.links} d={links} stroke="currentColor" strokeWidth="1.6" />
      <path
        d={links}
        pathLength="100"
        className={styles.flow}
        stroke="white"
        strokeWidth="2.5"
        strokeDasharray="5 45"
      />
      {['M-17 0Q-9 -24 0 0T17 0', 'M-10 -14L14 0L-10 14Z', 'M-16 10H-7V-10H7V10H16'].map((d, i) => (
        <g key={d} transform={`translate(${58 + i * 92} ${[101, 64, 118][i]})`}>
          <rect x="-28" y="-20" width="56" height="49" rx="8" fill="#06223a" stroke="#3476ad" />
          <rect
            x="-28"
            y="-24"
            width="56"
            height="49"
            rx="8"
            fill="url(#scheme-face)"
            stroke="url(#scheme-edge)"
            strokeWidth="1.5"
          />
          <path d={d} stroke="#d7fcff" strokeWidth="2.4" className={styles.lit} />
          {[-28, 28].map((x) => (
            <circle key={x} cx={x} r="3" fill="#082b44" stroke="currentColor" strokeWidth="1.6" />
          ))}
        </g>
      ))}
    </>
  )
}

function Layers() {
  return (
    <>
      <path d="M56 59v65m188-65v65M150 17v148" stroke="currentColor" opacity=".55" strokeDasharray="2 4" />
      {[2, 1, 0].map((n) => (
        <g key={n} transform={`translate(150 ${60 + 30 * n})`}>
          <g className={[styles.upper, '', styles.lower][n]}>
            <path d="M-94 0v5l94 39 94-39V0" fill="#153661" stroke="#5589da" />
            <path
              d="M-94 0 0-39 94 0 0 39Z"
              fill="url(#levels-face)"
              fillOpacity=".87"
              stroke="url(#levels-edge)"
              strokeWidth="1.5"
            />
            <path d="M-73 0 0-30 73 0 0 30Z" stroke="#bceaff" opacity=".38" />
            <path d="M-52 2l23-10L0 4 25-6 47 3M0 4v13" stroke="#bdeaff" />
            {[-52, 0, 47].map((x, i) => (
              <ellipse key={x} cx={x} cy={i + 2} rx="5" ry="2.6" fill="white" className={styles.lit} />
            ))}
          </g>
        </g>
      ))}
    </>
  )
}

function Chart() {
  const wave = trace.path
  return (
    <>
      <path
        d="M26 26V149H275M26 54H275M26 112H275M64 26V149M103 26V149M142 26V149M181 26V149M220 26V149M259 26V149"
        stroke="currentColor"
        opacity=".18"
      />
      <path d={wave + 'V149H26Z'} fill="url(#chart-area)" />
      <path d="M26 137H41.56V78.5H275" stroke="#62f3bd" strokeDasharray="5 5" strokeWidth="1.5" />
      <path d={wave} stroke="url(#chart-edge)" strokeWidth="2.6" className={styles.lit} />
      <g transform={`translate(${trace.peak} 0)`} className={styles.cursor}>
        <path d="M0 23V149" stroke="currentColor" strokeDasharray="2 3" />
        <circle cx="0" cy="36" r="10" stroke="currentColor" opacity=".55" />
        <circle cx="0" cy="36" r="4" fill="white" className={styles.lit} />
      </g>
    </>
  )
}

function Controller() {
  return (
    <g transform="translate(150 90)">
      {[0, 90, 180, 270].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path
            d="M-35-43V-59L-54-78M-21-43V-67M-7-43V-77L-17-87V-155M7-43V-64L26-83V-155M21-43V-55L43-77M35-43V-51L63-79V-155"
            stroke="currentColor"
            opacity=".55"
          />
          <g fill="#0f394b" stroke="currentColor">
            <circle cx="-54" cy="-78" r="2.5" />
            <circle cx="-21" cy="-67" r="2.5" />
            <circle cx="43" cy="-77" r="2.5" />
          </g>
          {Array.from({ length: 11 }, (_, i) => (
            <rect key={i} x={i * 7 - 37} y="-53" width="4" height="12" rx="1" fill="url(#realtime-edge)" />
          ))}
        </g>
      ))}
      <rect
        x="-44"
        y="-44"
        width="88"
        height="88"
        rx="9"
        stroke="url(#realtime-edge)"
        strokeWidth="2"
        fill="url(#realtime-face)"
      />
      <rect x="-34" y="-34" width="68" height="68" rx="5" stroke="#7cf5ff" fill="#051d2e" />
      <circle cx="-26" cy="-26" r="2" fill="currentColor" />
      <text
        y="7"
        textAnchor="middle"
        fill="#e1ffff"
        fontSize="22"
        fontWeight="750"
        letterSpacing="2"
        className={styles.lit}
      >
        TCP
      </text>
      <path d="M-18 20H-5V14H5V20H18" stroke="currentColor" strokeDasharray="36 8" className={styles.flow} />
    </g>
  )
}

const art = {
  scheme: Scheme,
  levels: Layers,
  chart: Chart,
  realtime: Controller,
}
export function CapabilityVisual({ kind }: { kind: keyof typeof art }) {
  const Drawing = art[kind]
  return (
    <div className={styles.visual} data-kind={kind}>
      <svg viewBox="0 0 300 180" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <defs>
          <linearGradient id={kind + '-face'} x2=".35" y2="1">
            <stop stopColor="currentColor" stopOpacity=".84" />
            <stop offset=".46" stopColor="#205d95" />
            <stop offset="1" stopColor="#092441" />
          </linearGradient>
          <linearGradient id={kind + '-edge'} x2=".7" y2="1">
            <stop stopColor="white" />
            <stop offset=".55" stopColor="currentColor" />
            <stop offset="1" stopColor="#5793ff" />
          </linearGradient>
          {kind === 'chart' && (
            <linearGradient id="chart-area" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".48" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          )}
        </defs>
        <Drawing />
      </svg>
    </div>
  )
}
