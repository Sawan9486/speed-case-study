/** A simple hand-drawn plan of the mill yard. Fictional: no real streets are named. */
export function YardMap() {
  return (
    <svg
      className="map"
      viewBox="0 0 480 348"
      role="img"
      aria-label="Plan of Dyehouse Yard: the mill wraps around two sides of the yard, the shop door is in the corner, and Piccadilly is ten minutes’ walk away"
    >
      <path className="map__building" d="M40 32 L332 26 L336 112 L142 116 L146 262 L36 266 Z" />
      <path className="map__building" d="M392 30 L446 28 L450 190 L396 192 Z" />
      <path
        className="map__windows"
        d="M66 60 h22 M106 59 h22 M146 58 h22 M186 57 h22 M226 56 h22 M266 55 h22 M64 146 v22 M64 188 v22 M64 228 v18"
      />
      <path
        className="map__bays"
        d="M250 226 v34 M282 225 v34 M314 224 v34 M346 223 v34 M378 222 v34"
      />
      <path
        className="map__walk"
        d="M170 142 C210 172 212 214 206 246 S214 300 262 308 S372 306 430 310"
      />
      <path className="map__walk-end" d="M418 300 L432 310 L419 320" />
      <g className="map__pin">
        <path d="M160 140 c-15 -17 -21 -26 -21 -37 a21 21 0 0 1 42 0 c0 11 -6 20 -21 37 z" />
        <circle cx="160" cy="103" r="8" />
      </g>
      <text x="196" y="96" className="map__strong">
        Rowe &amp; Lind
      </text>
      <text x="232" y="160">
        Dyehouse Yard
      </text>
      <text x="250" y="214">
        Free on Sundays
      </text>
      <text x="262" y="340">
        Piccadilly, 10 minutes
      </text>
      <text x="52" y="294">
        The mill
      </text>
    </svg>
  );
}
