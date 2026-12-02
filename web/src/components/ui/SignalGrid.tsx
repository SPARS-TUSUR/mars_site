export function SignalGrid() {
  return (
    <svg className="signal-grid" viewBox="0 0 1200 720" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id="dots" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" /></pattern>
        <linearGradient id="signal" x1="0" x2="1"><stop stopColor="#17d5ff" /><stop offset="1" stopColor="#3a7bff" /></linearGradient>
        <filter id="node-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect width="100%" height="100%" fill="url(#dots)" />
      <g className="signal-grid__lines">
        <path id="grid-line-1" d="M-80 510H170V390H330V480H520V260H720V340H900V190H1280" />
        <path id="grid-line-2" d="M-40 590H230V540H430V610H650V460H850V510H1050V420H1260" />
      </g>
      <g className="signal-grid__pulses">
        <circle r="4" fill="#20d6ff" filter="url(#node-glow)">
          <animateMotion dur="9s" repeatCount="indefinite" path="M-80 510H170V390H330V480H520V260H720V340H900V190H1280" />
        </circle>
        <circle r="3" fill="#31e6a4" filter="url(#node-glow)">
          <animateMotion dur="12s" begin="3.5s" repeatCount="indefinite" path="M-40 590H230V540H430V610H650V460H850V510H1050V420H1260" />
        </circle>
        <circle r="3" fill="#ffbf49" filter="url(#node-glow)">
          <animateMotion dur="14s" begin="7s" repeatCount="indefinite" path="M-80 510H170V390H330V480H520V260H720V340H900V190H1280" />
        </circle>
      </g>
      <g className="signal-grid__nodes">
        <circle cx="330" cy="480" r="5" />
        <circle cx="720" cy="340" r="5" />
        <circle cx="1050" cy="420" r="5" />
        <circle cx="330" cy="480" r="11" fill="none" stroke="rgba(32,214,255,0.4)" strokeWidth="1" className="node-ring" />
        <circle cx="720" cy="340" r="11" fill="none" stroke="rgba(32,214,255,0.4)" strokeWidth="1" className="node-ring" />
      </g>
    </svg>
  )
}

