// Stay page hero scene: our place on the backwater, hidden among palms and mangroves, with the sea beyond.
// Drawn in our own flat, painted style (brand palette, one gold moment). Everything moves with transform
// or opacity only, slowly, and stands still for people who prefer reduced motion.

const DEEP = '#1F6F8B', HILL = '#1A5F77', FARPALM = '#174F63', WATER = '#3B96B5', NEAR = '#123F50', MANGROVE = '#0F3443';
const PAPER = '#F5F3EC', SAND = '#D8B991', LATERITE = '#9E4A2C', GOLD = '#E1A748', CHAR = '#231F20';

// A palm: curved trunk + fronds. (x, y) = foot of the trunk, h = height, lean = top offset.
function Palm({ x, y, h, lean = 10, fill, sway = false, delay = 0, w = 1 }) {
  const tx = x + lean, ty = y - h;
  const f = (dx, dy, cx, cy) => `M${tx} ${ty} Q${tx + cx * w} ${ty + cy} ${tx + dx * w} ${ty + dy}`;
  return (
    <g className={sway ? 'ss-palm' : undefined} style={sway ? { transformOrigin: `${x}px ${y}px`, animationDelay: `${delay}s` } : undefined}>
      <path d={`M${x - 3} ${y} Q${x + lean * 0.2} ${y - h * 0.55} ${tx - 1.5} ${ty} L${tx + 1.5} ${ty} Q${x + lean * 0.35} ${y - h * 0.55} ${x + 3} ${y} Z`} fill={fill} />
      <g fill="none" stroke={fill} strokeWidth={h * 0.06} strokeLinecap="round">
        <path d={f(-h * 0.42, h * 0.18, -h * 0.2, -h * 0.12)} />
        <path d={f(h * 0.44, h * 0.16, h * 0.22, -h * 0.13)} />
        <path d={f(-h * 0.3, h * 0.3, -h * 0.25, h * 0.02)} />
        <path d={f(h * 0.32, h * 0.3, h * 0.26, h * 0.04)} />
        <path d={f(-h * 0.08, -h * 0.2, -h * 0.1, -h * 0.12)} />
      </g>
      <circle cx={tx} cy={ty + h * 0.03} r={h * 0.045} fill={fill} />
    </g>
  );
}

const FAR_PALMS = [60, 130, 190, 300, 360, 470, 540, 610, 980, 1040, 1100, 1180, 1330, 1420, 1490, 1560];

export default function StayScene() {
  return (
    <div className="stay-scene" aria-hidden="true">
      <svg viewBox="0 190 1600 330" preserveAspectRatio="xMidYMax slice">
        <rect width="1600" height="520" fill={DEEP} />
        {/* the one gold moment: the sun setting behind the far bank */}
        <circle cx="1250" cy="312" r="46" fill={GOLD} />
        {/* birds crossing the sky */}
        <g className="ss-flock" fill="none" stroke={PAPER} strokeWidth="2.4" strokeLinecap="round">
          {[[0, 0], [26, 10], [50, -4], [70, 14]].map(([dx, dy], i) => (
            <path key={i} className="ss-wing" style={{ animationDelay: `${i * 0.18}s`, transformOrigin: `${380 + dx}px ${250 + dy}px` }}
              d={`M${368 + dx} ${246 + dy} q6 -7 12 0 q6 -7 12 0`} />
          ))}
        </g>
        {/* far bank: hills and a line of palms */}
        <path d="M0 336 C140 300 250 306 380 292 S620 306 760 298 S1000 276 1140 296 S1400 306 1600 290 L1600 346 L0 346 Z" fill={HILL} />
        {FAR_PALMS.map((x, i) => <Palm key={x} x={x} y={338} h={44 + (i % 3) * 12} lean={i % 2 ? 7 : -6} fill={FARPALM} />)}
        {/* the backwater */}
        <rect y="334" width="1600" height="186" fill={WATER} />
        <g className="ss-glint">{[0, 1, 2, 3].map((i) => <rect key={i} x={1222 - i * 6} y={346 + i * 11} width={56 + i * 12} height="3" rx="1.5" fill={GOLD} opacity={0.75 - i * 0.15} />)}</g>
        <g className="ss-ripples" fill="none" stroke={PAPER} strokeWidth="2" strokeLinecap="round" opacity=".38">
          {[[120, 380], [430, 404], [690, 452], [1010, 396], [1300, 430], [1480, 470], [260, 470], [900, 486]].map(([x, y]) => <path key={x} d={`M${x} ${y} h46 M${x + 60} ${y} h18`} />)}
        </g>
        {/* our place on its strip of land */}
        <path d="M600 372 C660 350 760 346 840 348 S980 356 1040 372 C960 384 700 386 600 372 Z" fill={SAND} />
        <Palm x={640} y={366} h={120} lean={-14} fill={NEAR} sway delay={0} />
        <Palm x={690} y={360} h={96} lean={10} fill={NEAR} sway delay={1.1} />
        <Palm x={985} y={366} h={130} lean={16} fill={NEAR} sway delay={0.6} />
        {/* tents under the palms */}
        <path d="M712 362 L742 328 L772 362 Z" fill={PAPER} /><path d="M736 362 L742 344 L748 362 Z" fill={CHAR} />
        {/* the hostel: laterite tiled roof, warm windows */}
        <rect x="800" y="318" width="150" height="46" fill={PAPER} />
        <path d="M786 322 L826 292 H924 L964 322 Z" fill={LATERITE} />
        <path d="M786 322 H964" stroke={CHAR} strokeWidth="3" opacity=".35" />
        {[814, 846, 900, 928].map((x, i) => <rect key={x} className="ss-window" style={{ animationDelay: `${i * 0.9}s` }} x={x} y="332" width="14" height="14" fill={GOLD} />)}
        <rect x="868" y="334" width="16" height="30" fill={CHAR} />
        {/* a little jetty into the water */}
        <g stroke={SAND} strokeWidth="5" strokeLinecap="round"><path d="M876 372 L884 418" /><path d="M896 372 L904 418" /></g>
        <path d="M872 382 L904 382 M874 394 L906 394 M876 406 L908 406" stroke={SAND} strokeWidth="4" />
        {/* reflections */}
        <g opacity=".22" fill={NEAR}><rect x="800" y="384" width="150" height="10" /><rect x="820" y="400" width="110" height="6" /></g>
        {/* a kayaker paddling slowly across */}
        <g className="ss-kayak">
          <g className="ss-bob">
            <path d="M0 0 C18 -6 62 -6 80 0 C62 8 18 8 0 0 Z" fill={PAPER} />
            <circle cx="40" cy="-26" r="5" fill={PAPER} />
            <path d="M31 -19 H49 L44 -6 H36 Z" fill={PAPER} />
            <g className="ss-paddle" style={{ transformOrigin: '40px -14px' }}><path d="M14 -2 L66 -26" stroke={PAPER} strokeWidth="3" strokeLinecap="round" /></g>
          </g>
        </g>
        {/* mangroves in the foreground, with fireflies */}
        <g fill={MANGROVE}>
          <path d="M-20 520 L-20 400 C10 370 60 360 100 376 C150 352 220 368 236 404 C270 410 290 440 280 470 L300 520 Z" />
          <path d="M1620 520 L1620 392 C1590 362 1530 356 1500 374 C1450 350 1380 370 1370 404 C1330 414 1316 446 1330 470 L1300 520 Z" />
        </g>
        <g stroke={MANGROVE} strokeWidth="4" fill="none" strokeLinecap="round">
          <path d="M60 470 q-10 26 -30 40 M110 470 q4 28 -6 44 M160 466 q14 26 10 46 M220 460 q18 22 20 50" />
          <path d="M1540 466 q10 26 30 40 M1490 470 q-4 28 6 44 M1440 466 q-14 26 -10 46 M1390 460 q-18 22 -20 50" />
        </g>
        {[[90, 410], [180, 396], [240, 438], [1420, 400], [1500, 420], [1360, 440], [1560, 404]].map(([x, y], i) => (
          <circle key={i} className="ss-fly" style={{ animationDelay: `${i * 0.7}s` }} cx={x} cy={y} r="3" fill={GOLD} />
        ))}
      </svg>
    </div>
  );
}
