export function SignalGrid() {
  return (
    <svg className="signal-grid" viewBox="0 0 1200 720" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id="dots" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" /></pattern>
        <linearGradient id="signal" x1="0" x2="1"><stop stopColor="#17d5ff" /><stop offset="1" stopColor="#3a7bff" /></linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#dots)" />
      <g className="signal-grid__lines">
        <path d="M-80 510H170V390H330V480H520V260H720V340H900V190H1280" />
        <path d="M-40 590H230V540H430V610H650V460H850V510H1050V420H1260" />
      </g>
      <g className="signal-grid__nodes"><circle cx="330" cy="480" r="5" /><circle cx="720" cy="340" r="5" /><circle cx="1050" cy="420" r="5" /></g>
    </svg>
  )
}
