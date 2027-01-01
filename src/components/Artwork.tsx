const glyphs = {
  history: 'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2',
  time: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',
  demo: 'M3 4h18v12H3zM8 21l4-5 4 5M10 8l4 2-4 2z',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  rerun: 'M20 10a8 8 0 0 0-14-4L3 9m0-5v5h5m-4 5a8 8 0 0 0 14 4l3-3m0 5v-5h-5',
  plus: 'M5 12h14M12 5v14', minus: 'M5 12h14', close: 'M6 6l12 12M18 6 6 18',
  check: 'M4 12l5 5L20 6', next: 'M9 5l7 7-7 7', down: 'M5 9l7 7 7-7',
  choice: 'M9 5h6v4H9zM9 7H5v14h14V7h-4M9 14l2 2 4-4',
  product: 'M3 4h18v16H3zM3 9h18M10 9v11',
  engineering: 'M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18',
  skeptic: 'M6 3h12M6 21h12M7 3v3c0 3 5 5 5 6s-5 3-5 6v3m10 0v-3c0-3-5-5-5-6s5-3 5-6V3',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.5',
  blocked: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M5 5l14 14',
  flag: 'M5 22V4q4-3 8 0t7 0v10q-3 3-7 0t-8 0',
  layers: 'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
}

export function Icon({ name, size = 17 }: { name: keyof typeof glyphs, size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={glyphs[name]} />
  </svg>
}

export function Brand() {
  return <div className="brand">
    <svg aria-hidden="true" width="32" height="34" viewBox="0 0 32 34">
      <path fill="#c8baff" d="M1 2h22l8 8-9 10h-9l9-11H7z"/>
      <path fill="#9b81ff" d="M1 7l7 7v10l-7 8zm10 15h11l9 10H19z"/>
    </svg>Ragnox
  </div>
}

// A deterministic contour drawing. The same paths are reused for every comparison.
const contours = Array.from({ length: 38 }, (_, i) => {
  const y = 17 + i * 4
  return 'M0 ' + (y + 120) + ' Q110 ' + (y + 65) + ' 210 ' + (y + 92)
    + ' T410 ' + (y + 55 + i) + ' Q510 ' + (y - 32 + i * 1.8)
    + ' 635 ' + (y + 40) + ' T900 ' + (y + 5)
})

export function Horizon() {
  return <svg className="horizon" aria-hidden="true" viewBox="0 0 820 240" fill="none">
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stopColor="#dcd3ff"/><stop offset=".5" stopColor="#a990ff"/>
        <stop offset="1" stopColor="#5b40c2" stopOpacity=".05"/>
      </linearGradient>
      <radialGradient id="glow">
        <stop stopColor="#8661fa" stopOpacity=".42"/><stop offset="1" stopColor="#7857fc" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="545" cy="100" rx="265" ry="155" fill="url(#glow)"/>
    <circle cx="545" cy="100" r="92" stroke="#c5b6ff" strokeOpacity=".2" strokeDasharray="2 6"/>
    <circle cx="545" cy="100" r="70" stroke="#c5b6ff" strokeOpacity=".25"/>
    <circle cx="545" cy="100" r="55" fill="url(#sky)"/>
    {[[245, 75], [380, 23], [689, 44], [441, 56], [750, 87], [612, 45]].map(([x, y]) =>
      <path key={x} transform={'translate(' + x + ' ' + y + ')'} d="M0-5 1-1 5 0 1 1 0 5-1 1-5 0-1-1Z" fill="#e7deff"/>)}
    <g stroke="#a992ff" strokeWidth=".85">
      {contours.map((d, i) => <path key={i} d={d} opacity={.75 - i * .016}/>)}
    </g>
    <g transform="translate(830 48) scale(-1 .86)" stroke="#a386ff" strokeWidth=".85">
      {contours.map((d, i) => <path key={i} d={d} opacity={.6 - i * .014}/>)}
    </g>
  </svg>
}
