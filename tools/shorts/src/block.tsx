import React from 'react';
import {random} from 'remotion';

/* Blocky "voxel" look in plain SVG: every object is an oblique box with a lit
   top face and a shaded side face. Full-screen 1080x1920 coordinates. */

export const tint = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(k >= 1 ? v + (255 - v) * (k - 1) : v * k)));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

const DX = 0.5, DY = -0.4;

/** Box with front face from (x, y-h) to (x+w, y); depth d goes up and to the right. */
export const Box: React.FC<{x: number; y: number; w: number; h: number; d?: number; c: string; op?: number; noTop?: boolean; children?: React.ReactNode}> = ({x, y, w, h, d = w * 0.5, c, op = 1, noTop, children}) => {
  const dx = d * DX, dy = d * DY;
  return (
    <g opacity={op}>
      {!noTop && <polygon points={`${x},${y - h} ${x + w},${y - h} ${x + w + dx},${y - h + dy} ${x + dx},${y - h + dy}`} fill={tint(c, 1.18)} />}
      <polygon points={`${x + w},${y - h} ${x + w + dx},${y - h + dy} ${x + w + dx},${y + dy} ${x + w},${y}`} fill={tint(c, 0.72)} />
      <rect x={x} y={y - h} width={w} height={h} fill={c} />
      {children}
    </g>
  );
};

export type Expr = 'neutral' | 'happy' | 'angry' | 'shock' | 'cry' | 'whisper' | 'sad' | 'smug';

export type Guy = {
  x: number; y: number; s?: number; shirt?: string; pants?: string; skin?: string; hair?: string;
  hairStyle?: 'short' | 'bald' | 'side' | 'long' | 'bun' | 'cap' | 'none'; expr?: Expr; aL?: number; aR?: number;
  mustache?: boolean; glasses?: boolean; socks?: boolean; mask?: boolean; stripes?: boolean; t?: number; walk?: number; op?: number;
  tears?: number; holdR?: React.ReactNode; holdL?: React.ReactNode; tag?: string;
};

export const BlockGuy: React.FC<Guy> = (g) => {
  const s = g.s ?? 1, skin = g.skin ?? '#f0c6a0', shirt = g.shirt ?? '#4f7cc4', pants = g.pants ?? '#3b4252', hair = g.hair ?? '#5a3b26';
  const t = g.t ?? 0, ex = g.expr ?? 'neutral';
  const wk = g.walk ? Math.sin(g.walk) * 8 : 0;
  const shoe = g.socks ? '#7a4a2a' : '#2b2b30';
  return (
    <g transform={`translate(${g.x} ${g.y}) scale(${s})`} opacity={g.op ?? 1}>
      <ellipse cx={8} cy={2} rx={62} ry={12} fill="#000" opacity={0.18} />
      {/* legs */}
      {[-30, 4].map((lx, i) => (
        <g key={i} transform={`translate(0 ${i ? wk : -wk})`}>
          <Box x={lx} y={0} w={26} h={72} d={22} c={pants} />
          {g.socks && <Box x={lx} y={-6} w={26} h={22} d={22} c="#f4f4f2"><rect x={lx} y={-20} width={26} height={3} fill="#3d6fd6" /><rect x={lx} y={-15} width={26} height={3} fill="#d64545" /></Box>}
          <Box x={lx - 2} y={2} w={30} h={8} d={26} c={shoe} />
        </g>
      ))}
      {/* back arm (left), torso, front arm (right) */}
      <g transform={`rotate(${g.aL ?? 4} -47 -140)`}>
        <Box x={-58} y={-76} w={22} h={66} d={22} c={tint(shirt, 0.9)} />
        <Box x={-58} y={-66} w={22} h={12} d={22} c={skin} noTop />
        {g.holdL && <g transform="translate(-47 -64)">{g.holdL}</g>}
      </g>
      <Box x={-36} y={-70} w={72} h={76} d={34} c={shirt}>
        {g.stripes && [0, 1, 2, 3].map((k) => <rect key={k} x={-36} y={-140 + k * 18} width={72} height={8} fill="#1d1d22" />)}
      </Box>
      <g transform={`rotate(${-(g.aR ?? 4)} 47 -140)`}>
        <Box x={36} y={-76} w={22} h={66} d={22} c={shirt} />
        <Box x={36} y={-66} w={22} h={12} d={22} c={skin} noTop />
        {g.holdR && <g transform="translate(47 -64)">{g.holdR}</g>}
      </g>
      {/* head */}
      <Box x={-31} y={-146} w={62} h={60} d={38} c={skin} />
      <Face ex={ex} t={t} mustache={g.mustache} glasses={g.glasses} mask={g.mask} tears={g.tears ?? 0} />
      <Hair style={g.hairStyle ?? 'short'} c={hair} />
      {g.tag && (
        <g transform="translate(0 -250)">
          <rect x={-92} y={-26} width={184} height={44} rx={12} fill="#111" opacity={0.75} />
          <text x={0} y={5} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={24} fill="#fff" letterSpacing={2}>{g.tag}</text>
        </g>
      )}
    </g>
  );
};

const Face: React.FC<{ex: Expr; t: number; mustache?: boolean; glasses?: boolean; mask?: boolean; tears: number}> = ({ex, t, mustache, glasses, mask, tears}) => {
  const ink = '#1c1a1d';
  const blink = Math.floor(t * 10) % 37 === 0;
  const eyeH = blink ? 2 : ex === 'shock' ? 13 : 10;
  const brow = {neutral: [0, 0], happy: [-2, 2], angry: [8, -8], shock: [-6, 6], cry: [-7, 7], whisper: [0, 0], sad: [-7, 7], smug: [4, 0]}[ex];
  return (
    <g>
      {mask && <rect x={-31} y={-131} width={62} height={18} fill="#111" />}
      {[-14, 14].map((ex0, i) => (
        <g key={i}>
          <rect x={ex0 - 4} y={-124 - eyeH / 2} width={8} height={eyeH} fill={mask ? '#fff' : ink} />
          <line x1={ex0 - 8} y1={-138 + (i ? brow[1] : brow[0]) / 2} x2={ex0 + 8} y2={-138 - (i ? brow[1] : brow[0]) / 2} stroke={ink} strokeWidth={4} strokeLinecap="round"
            transform={i ? undefined : `rotate(${0} ${ex0} -138)`} />
        </g>
      ))}
      {glasses && <g fill="none" stroke={ink} strokeWidth={3}><rect x={-24} y={-132} width={20} height={16} /><rect x={4} y={-132} width={20} height={16} /><line x1={-4} y1={-125} x2={4} y2={-125} /></g>}
      {mustache && <rect x={-16} y={-111} width={32} height={8} fill="#6b4a32" />}
      {ex === 'happy' || ex === 'smug' ? <path d="M -12 -102 Q 0 -92 12 -102" stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" />
        : ex === 'shock' ? <ellipse cx={0} cy={-100} rx={7} ry={9} fill={ink} />
        : ex === 'whisper' ? <ellipse cx={0} cy={-101} rx={4} ry={3} fill={ink} />
        : ex === 'sad' || ex === 'cry' ? <path d="M -11 -96 Q 0 -104 11 -96" stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" />
        : <line x1={-10} y1={-100} x2={10} y2={-100} stroke={ink} strokeWidth={4} strokeLinecap="round" />}
      {tears > 0 && [-14, 14].map((x, i) => {
        const yy = -116 + ((t * 60 + i * 13) % 40);
        return <path key={i} d={`M ${x} ${yy} q 4 8 0 11 q -4 -3 0 -11 Z`} fill="#6fb6ff" opacity={tears} />;
      })}
    </g>
  );
};

const Hair: React.FC<{style: Guy['hairStyle']; c: string}> = ({style, c}) => {
  switch (style) {
    case 'bald': case 'none': return null;
    case 'side': return <g><Box x={-35} y={-120} w={8} h={26} d={34} c={c} /><Box x={27} y={-120} w={8} h={26} d={34} c={c} /></g>;
    case 'long': return <g><Box x={-35} y={-146} w={70} h={14} d={42} c={c} /><Box x={-37} y={-86} w={10} h={56} d={38} c={c} /><Box x={27} y={-86} w={10} h={56} d={38} c={c} /></g>;
    case 'bun': return <g><Box x={-34} y={-146} w={68} h={12} d={40} c={c} /><Box x={-10} y={-158} w={20} h={16} d={16} c={c} /></g>;
    case 'cap': return <g><Box x={-34} y={-146} w={68} h={16} d={40} c={c} /><Box x={-34} y={-146} w={78} h={5} d={20} c={tint(c, 0.85)} /></g>;
    default: return <Box x={-34} y={-146} w={68} h={14} d={40} c={c} />;
  }
};

export const Dackel: React.FC<{x: number; y: number; s?: number; socks?: boolean; t?: number; face?: 1 | -1}> = ({x, y, s = 1, socks, t = 0, face = 1}) => {
  const c = '#8a4a24';
  const wag = Math.sin(t * 12) * 10;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * face} ${s})`}>
      <ellipse cx={0} cy={2} rx={90} ry={10} fill="#000" opacity={0.18} />
      {[-62, -40, 30, 52].map((lx) => (
        <g key={lx}>
          <Box x={lx} y={0} w={14} h={26} d={12} c={tint(c, 0.85)} />
          {socks && <Box x={lx} y={0} w={14} h={12} d={12} c="#f4f4f2" />}
        </g>
      ))}
      <g transform={`rotate(${wag} -70 -50)`}><Box x={-96} y={-48} w={30} h={8} d={8} c={c} /></g>
      <Box x={-70} y={-22} w={140} h={40} d={30} c={c} />
      <Box x={58} y={-48} w={46} h={42} d={30} c={c} />
      <Box x={98} y={-52} w={30} h={20} d={22} c={tint(c, 1.05)} />
      <rect x={122} y={-68} width={8} height={7} fill="#1c1a1d" />
      <rect x={82} y={-80} width={7} height={8} fill="#1c1a1d" />
      <Box x={62} y={-30} w={14} h={30} d={14} c="#5a2e14" />
    </g>
  );
};

export const Sky: React.FC<{mode: 'day' | 'grey' | 'dusk' | 'night' | 'dawn'}> = ({mode}) => {
  const c = {day: ['#5fb0ef', '#bfe3fb'], grey: ['#8e98a3', '#c3c9cf'], dusk: ['#4a3f7a', '#f19a6b'], night: ['#0d1430', '#23305a'], dawn: ['#6a8fd0', '#f5b88a']}[mode];
  return (
    <g>
      <defs><linearGradient id={`sky-${mode}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="1" stopColor={c[1]} /></linearGradient></defs>
      <rect width={1080} height={1920} fill={`url(#sky-${mode})`} />
    </g>
  );
};

export const Cloud: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#ffffff'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Box x={-90} y={0} w={180} h={40} d={40} c={c} />
    <Box x={-40} y={-40} w={90} h={36} d={36} c={c} />
  </g>
);

export const Tree: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Box x={-12} y={0} w={24} h={90} d={20} c="#7a5236" />
    <Box x={-60} y={-80} w={120} h={90} d={70} c="#4f9a46" />
    <Box x={-36} y={-160} w={72} h={60} d={50} c="#5cab52" />
  </g>
);

/** Gable house; win: [cols, rows]; heads: window index -> face expression. */
export const House: React.FC<{x: number; y: number; w: number; h: number; c: string; roof?: string; win?: [number, number]; door?: boolean;
  lit?: string; sign?: string; signC?: string; awning?: boolean; heads?: Record<number, Expr>; t?: number}> = ({x, y, w, h, c, roof = '#b84a3a', win = [3, 2], door = true, lit, sign, signC = '#2b3a67', awning, heads = {}, t = 0}) => {
  const d = 110, rh = 0.42 * w;
  const [cols, rows] = win;
  const ww = (w - 60) / cols - 20, wh = Math.min(90, (h - (door ? 150 : 60)) / rows - 30);
  return (
    <g>
      <Box x={x} y={y} w={w} h={h} d={d} c={c} />
      <polygon points={`${x - 10},${y - h} ${x + w / 2},${y - h - rh} ${x + w + 10},${y - h}`} fill={tint(c, 0.95)} />
      <polygon points={`${x + w / 2},${y - h - rh} ${x + w / 2 + d * DX},${y - h - rh + d * DY} ${x + w + 10 + d * DX},${y - h + d * DY} ${x + w + 10},${y - h}`} fill={roof} />
      <polygon points={`${x - 10},${y - h} ${x + w / 2},${y - h - rh} ${x + w / 2 - 14},${y - h - rh - 4} ${x - 26},${y - h - 2}`} fill={tint(roof, 0.8)} />
      {Array.from({length: cols * rows}).map((_, k) => {
        const cx = x + 30 + (k % cols) * ((w - 60) / cols) + 10, cy = y - h + 40 + Math.floor(k / cols) * (wh + 30);
        const head = heads[k];
        return (
          <g key={k}>
            <rect x={cx - 6} y={cy - 6} width={ww + 12} height={wh + 12} fill="#f4efe6" />
            <rect x={cx} y={cy} width={ww} height={wh} fill={lit ?? '#9fd0f2'} />
            {head && (
              <g transform={`translate(${cx + ww / 2} ${cy + wh + 6 + 2 * Math.sin(t * 9 + k)}) scale(0.62)`}>
                <BlockGuy x={0} y={146} expr={head} t={t} shirt={['#c44f4f', '#6a8f4f', '#8a6ab0'][k % 3]} hairStyle={(['short', 'bun', 'side'] as const)[k % 3]} hair={['#3a2a20', '#9a9590', '#5a3b26'][k % 3]} aL={head === 'angry' ? 120 : 4} aR={head === 'angry' ? 120 : 4} />
              </g>
            )}
            <rect x={cx + ww / 2 - 3} y={cy} width={6} height={wh} fill="#f4efe6" />
          </g>
        );
      })}
      {door && <rect x={x + w / 2 - 40} y={y - 140} width={80} height={140} fill="#7a5236" />}
      {awning && Array.from({length: 8}).map((_, k) => <rect key={k} x={x + 10 + k * ((w - 20) / 8)} y={y - 220} width={(w - 20) / 8} height={40} fill={k % 2 ? '#ffffff' : '#c8453a'} />)}
      {sign && (
        <g>
          <rect x={x + w / 2 - 190} y={y - h + (rows ? -10 : 20) - 70} width={380} height={64} rx={6} fill={signC} />
          <text x={x + w / 2} y={y - h - 63 + (rows ? -10 : 20) + 41} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={40} fill="#fff" letterSpacing={3}>{sign}</text>
        </g>
      )}
    </g>
  );
};

export const Church: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Box x={-70} y={0} w={140} h={420} d={90} c="#e8dcc6" />
    <polygon points="-80,-420 0,-600 80,-420" fill="#5a6b7a" />
    <polygon points="0,-600 45,-636 125,-456 80,-420" fill="#45535f" />
    <circle cx={0} cy={-330} r={40} fill="#fff" stroke="#3a3a40" strokeWidth={6} />
    <line x1={0} y1={-330} x2={0} y2={-358} stroke="#3a3a40" strokeWidth={5} />
    <line x1={0} y1={-330} x2={20} y2={-330} stroke="#3a3a40" strokeWidth={5} />
    <rect x={-30} y={-110} width={60} height={110} rx={30} fill="#7a5236" />
  </g>
);

export const Bin: React.FC<{x: number; y: number; c: string; label?: string; s?: number}> = ({x, y, c, label, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Box x={-45} y={0} w={90} h={150} d={60} c={c} />
    <Box x={-50} y={-150} w={100} h={14} d={66} c={tint(c, 0.85)} />
    {label && <text x={0} y={-80} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={label.length > 6 ? 16 : 22} fill="#fff">{label}</text>}
  </g>
);

export const Bottle: React.FC<{x?: number; y?: number; s?: number; c?: string}> = ({x = 0, y = 0, s = 1, c = '#2f8a4a'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-12} y={-56} width={24} height={50} rx={6} fill={c} />
    <rect x={-5} y={-76} width={10} height={22} fill={c} />
    <rect x={-6} y={-80} width={12} height={6} fill="#c9a24a" />
    <rect x={-8} y={-44} width={4} height={30} fill="#fff" opacity={0.35} />
  </g>
);

export const Container: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g>
    <Box x={x} y={y} w={420} h={260} d={140} c="#3e8a52" />
    {[0, 1, 2].map((k) => <ellipse key={k} cx={x + 80 + k * 130} cy={y - 200} rx={34} ry={26} fill="#1d3a26" />)}
    {['WEISS', 'GRÜN', 'BRAUN'].map((l, k) => <text key={l} x={x + 80 + k * 130} y={y - 140} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={22} fill="#fff">{l}</text>)}
    <text x={x + 210} y={y - 60} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={44} fill="#fff" letterSpacing={4}>ALTGLAS</text>
  </g>
);

export const Sign: React.FC<{x: number; y: number; lines: string[]; w?: number; stamp?: number}> = ({x, y, lines, w = 300, stamp = 0}) => (
  <g>
    <Box x={x + w / 2 - 6} y={y} w={12} h={360} d={10} c="#8a8f99" />
    <rect x={x} y={y - 360} width={w} height={40 + lines.length * 40} rx={8} fill="#f6f4ee" stroke="#c8453a" strokeWidth={6} />
    {lines.map((l, k) => <text key={k} x={x + w / 2} y={y - 320 + k * 40} textAnchor="middle" fontFamily="Inter" fontWeight={k ? 700 : 900} fontSize={k ? 26 : 28} fill="#2b2a2e">{l}</text>)}
    {stamp > 0 && (
      <g transform={`translate(${x + w / 2} ${y - 290}) rotate(-12) scale(${1.6 - 0.6 * stamp})`} opacity={stamp}>
        <rect x={-150} y={-40} width={300} height={80} fill="none" stroke="#d63c3c" strokeWidth={8} />
        <text x={0} y={18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={48} fill="#d63c3c" letterSpacing={4}>VERBOTEN</text>
      </g>
    )}
  </g>
);

export const Rain: React.FC<{t: number; n?: number}> = ({t, n = 70}) => (
  <g stroke="#e8eef5" strokeWidth={3} opacity={0.55}>
    {Array.from({length: n}).map((_, i) => {
      const y = ((random(`ry${i}`) * 1920 + t * 1100) % 1920);
      const x = random(`rx${i}`) * 1080;
      return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 30} />;
    })}
  </g>
);
