import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {clamp01, Data, prog, Script, useT, wt} from '../common';
import {usePhraseScene} from '../lesson';
import {Bin, BlockGuy, Bottle, Box, Church, Cloud, Container, Dackel, Guy, House, Rain, Sign, Sky, tint, Tree} from '../block';

const DIETER: Partial<Guy> = {shirt: '#7d8f6a', pants: '#8a7a62', skin: '#f2c3a0', hair: '#8a7f75', hairStyle: 'side', mustache: true, glasses: true, socks: true};
const WIFE: Partial<Guy> = {shirt: '#c96a6a', pants: '#4a4a55', hair: '#b8a27a', hairStyle: 'bun'};
const OMA: Partial<Guy> = {shirt: '#8a6ab0', pants: '#4a4a55', hair: '#d9d6d0', hairStyle: 'bun', glasses: true};

const Ground: React.FC<{grass?: string}> = ({grass = '#7cc15a'}) => (
  <g>
    <rect y={1240} width={1080} height={680} fill={grass} />
    <rect y={1440} width={1080} height={40} fill="#cfcac0" />
    <rect y={1480} width={1080} height={440} fill="#6b6f78" />
    {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={40 + k * 240} y={1690} width={140} height={14} fill="#f4f1e8" />)}
  </g>
);

/** Camera: zoom around a point plus a small punch-in right after each cut. */
const Cam: React.FC<{lt: number; dur: number; z?: [number, number]; ox?: number; oy?: number; children: React.ReactNode; filter?: string}> = ({lt, dur, z = [1, 1.05], ox = 540, oy = 960, children, filter}) => {
  const zz = (z[0] + (z[1] - z[0]) * clamp01(lt / Math.max(0.1, dur))) * (1 + 0.05 * (1 - prog(lt, 0, 0.25)));
  // Keep the focus point centred, but never show anything outside the scene.
  const hw = 540 / zz, hh = 960 / zz;
  const cx = Math.min(1080 - hw, Math.max(hw, ox)), cy = Math.min(1920 - hh, Math.max(hh, oy));
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', filter}}>
      <g transform={`translate(540 960) scale(${zz}) translate(${-cx} ${-cy})`}>{children}</g>
    </svg>
  );
};

const Bubble: React.FC<{x: number; y: number; text: string; size?: number; p?: number}> = ({x, y, text, size = 40, p = 1}) => {
  const w = text.length * size * 0.56 + 60;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.8 + 0.2 * p})`} opacity={p}>
      <rect x={-w / 2} y={-size - 14} width={w} height={size + 40} rx={22} fill="#fff" stroke="#1c1a1d" strokeWidth={5} />
      <path d="M -14 26 L -30 56 L 12 26 Z" fill="#fff" stroke="#1c1a1d" strokeWidth={5} strokeLinejoin="round" />
      <rect x={-18} y={20} width={34} height={10} fill="#fff" />
      <text x={0} y={8} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={size} fill="#1c1a1d">{text}</text>
    </g>
  );
};

/* ---------- sets ---------- */

const Street: React.FC<{t: number; robber?: number; angry?: boolean}> = ({t, robber = -1, angry}) => (
  <g>
    <Sky mode="day" />
    <Cloud x={220} y={330} s={1.1} /><Cloud x={820} y={240} s={0.8} />
    <Ground />
    <House x={30} y={1260} w={440} h={420} c="#f1e3c4" heads={angry ? {0: 'angry', 1: 'angry', 3: 'angry', 4: 'angry'} : {}} t={t} />
    <House x={560} y={1260} w={470} h={460} c="#f4d58a" roof="#a8473a" heads={angry ? {0: 'angry', 2: 'angry', 4: 'angry', 5: 'angry'} : {}} t={t} />
    <Tree x={505} y={1300} s={0.9} />
    {angry && (
      <g>
        <BlockGuy x={330} y={1400} s={1.1} shirt="#4f7cc4" t={t} expr="happy" aR={40} />
        <g transform={`translate(${430 + 8 * Math.sin(t * 20)} 1400)`}>
          <Box x={-50} y={0} w={110} h={40} d={60} c="#d63c3c" />
          <line x1={-40} y1={-40} x2={-90} y2={-150} stroke="#2b2b30" strokeWidth={8} />
          {Array.from({length: 8}).map((_, k) => <rect key={k} x={60 + random(`g${k}`) * 80} y={-20 - ((t * 300 + k * 40) % 120)} width={8} height={14} fill="#3e8a3a" />)}
        </g>
      </g>
    )}
    {robber >= 0 && (
      <g transform={`translate(${-200 + robber * 1500} 1600)`}>
        <BlockGuy x={0} y={0} s={1.15} stripes shirt="#f4f4f2" pants="#1d1d22" mask expr="smug" walk={t * 18} t={t} aL={30} aR={50}
          holdR={<g><ellipse cx={20} cy={20} rx={40} ry={46} fill="#d8c39a" stroke="#8a7a52" strokeWidth={4} /><text x={20} y={36} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={40} fill="#3e8a3a">€</text></g>} />
      </g>
    )}
  </g>
);

const Front: React.FC<{t: number; children: React.ReactNode; bg?: 'house' | 'garage'}> = ({t, children, bg = 'house'}) => (
  <g>
    <Sky mode="day" />
    <Cloud x={800} y={300} s={0.9} />
    <Ground />
    {bg === 'house' ? <House x={120} y={1260} w={840} h={600} c="#f1e3c4" win={[3, 2]} t={t} /> : (
      <g>
        <House x={80} y={1260} w={520} h={520} c="#f1e3c4" t={t} />
        <Box x={620} y={1260} w={400} h={330} d={90} c="#d9d2c4"><rect x={650} y={1180} width={340} height={250} fill="#b9b2a4" /></Box>
      </g>
    )}
    {children}
  </g>
);

const Bakery: React.FC<{t: number; pan: number}> = ({t, pan}) => (
  <g transform={`translate(${-900 * pan} 0)`}>
    <Sky mode="day" />
    <rect x={0} y={0} width={3000} height={1920} fill="url(#sky-day)" />
    <Cloud x={300} y={300} /><Cloud x={1300} y={260} s={0.8} /><Cloud x={2100} y={320} />
    <rect y={1240} width={3000} height={680} fill="#7cc15a" />
    <rect y={1440} width={3000} height={40} fill="#cfcac0" />
    <rect y={1480} width={3000} height={440} fill="#6b6f78" />
    <House x={60} y={1260} w={560} h={480} c="#f7e7c9" roof="#8a3f30" win={[2, 1]} sign="BÄCKEREI" awning t={t} />
    <rect x={300} y={1130} width={120} height={60} rx={6} fill="#fff" stroke="#2b2a2e" strokeWidth={4} />
    <text x={360} y={1158} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={18} fill="#2b2a2e">Sonntag</text>
    <text x={360} y={1180} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={20} fill="#c8453a">7–11 Uhr</text>
    {Array.from({length: 16}).map((_, k) => (
      <BlockGuy key={k} x={560 + k * 115} y={1460 - (k % 2) * 14} s={0.82} t={t + k} shirt={['#4f7cc4', '#c44f4f', '#6a8f4f', '#8a6ab0', '#d9a441'][k % 5]}
        hairStyle={(['short', 'bun', 'side', 'cap', 'long'] as const)[k % 5]} hair={['#3a2a20', '#b8a27a', '#9a9590', '#2f4a8a', '#5a3b26'][k % 5]} expr={k % 3 ? 'neutral' : 'sad'} />
    ))}
    <Church x={2500} y={1330} s={0.9} />
    <Tree x={2250} y={1290} s={0.8} />
  </g>
);

const Bins: React.FC<{t: number}> = ({t}) => (
  <Front t={t} bg="garage">
    {[['#2f5fb0', 'PAPIER'], ['#f2c230', 'GELB'], ['#7a5236', 'BIO'], ['#2b2b30', 'REST'], ['#3e8a52', 'GLAS'], ['#c8453a', 'BATTERIE']].map(([c, l], k) => (
      <Bin key={l} x={120 + k * 140} y={1430} c={c} label={l} s={0.95} />
    ))}
    <Bin x={950} y={1430} c="#e98ab0" label="DECKEL" s={0.42} />
    <BlockGuy x={760} y={1620} s={1.05} {...DIETER} t={t} expr="smug" aR={60} />
  </Front>
);

const AltglasSet: React.FC<{t: number; stamp?: number; away?: number; whisper?: boolean; dawn?: boolean; clock?: string; klirr?: number; tears?: number}> = ({t, stamp = 0, away = 0, whisper, dawn, clock, klirr = 0, tears = 0}) => (
  <g>
    <Sky mode={dawn ? 'dawn' : 'day'} />
    {!dawn && <Cloud x={260} y={320} />}
    <Ground grass={dawn ? '#6d9a5b' : '#7cc15a'} />
    <Tree x={120} y={1280} />
    <Container x={330} y={1380} />
    <Sign x={760} y={1420} w={290} lines={['EINWURFZEITEN', 'Mo–Sa 7–20 Uhr', 'Sonntag: NIE']} stamp={stamp} />
    {clock && (
      <g>
        <rect x={360} y={930} width={360} height={150} rx={18} fill="#1c1a1d" />
        <text x={540} y={1035} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize={96} fill={clock === '7:00' ? '#5fe07a' : '#ff6b5f'}>{clock}</text>
      </g>
    )}
    <g transform={`translate(${-320 * away} 0)`}>
      <BlockGuy x={whisper ? 540 : 300} y={1640} s={whisper ? 1.5 : 1.2} {...DIETER} t={t} expr={tears ? 'cry' : whisper ? 'whisper' : 'neutral'} tears={tears}
        walk={away > 0 && away < 1 ? t * 14 : 0} aR={klirr > 0 ? 130 : 50} holdR={klirr > 0 ? null : <Bottle x={10} y={30} s={1.1} />} />
    </g>
    {whisper && <Bubble x={720} y={980} text="Bis morgen." size={44} />}
    {klirr > 0 && (
      <g transform={`translate(560 1120) scale(${0.6 + 0.6 * klirr})`} opacity={clamp01(2 - klirr * 1.5)}>
        <polygon points="0,-120 30,-40 120,-60 50,10 110,90 10,50 -40,130 -40,40 -130,60 -60,-10 -110,-90 -20,-50" fill="#fff36b" stroke="#1c1a1d" strokeWidth={6} />
        <text x={0} y={18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={54} fill="#1c1a1d">KLIRR!</text>
        {Array.from({length: 8}).map((_, k) => <polygon key={k} points="0,0 18,6 6,20" fill="#7fd08a" transform={`rotate(${k * 45}) translate(${140 * klirr} 0)`} />)}
      </g>
    )}
  </g>
);

const Facade: React.FC<{t: number; drill: number}> = ({t, drill}) => (
  <g>
    <Sky mode="day" />
    <Box x={-20} y={1920} w={1120} h={1700} d={0} c="#f0dfc0" />
    {[[120, 'drill'], [600, 'dieter']].map(([x, who]) => (
      <g key={who as string}>
        <rect x={(x as number) - 14} y={566} width={388} height={468} fill="#f8f4ec" />
        <rect x={x as number} y={580} width={360} height={440} fill="#9fd0f2" />
        {who === 'drill' ? (
          <g transform={`translate(${drill > 0 ? 6 * Math.sin(t * 70) : 0} 0)`}>
            <BlockGuy x={(x as number) + 180} y={1180} s={1.25} shirt="#6a8f4f" hairStyle="cap" hair="#c8453a" t={t} expr="happy" aR={95}
              holdR={<g><rect x={0} y={-14} width={90} height={34} fill="#2f5fb0" /><rect x={88} y={-4} width={50} height={12} fill="#9aa0aa" /><rect x={-10} y={10} width={30} height={46} fill="#2f5fb0" /></g>} />
            {drill > 0 && [0, 1, 2].map((k) => <path key={k} d={`M ${(x as number) + 360 + k * 18} ${700 + k * 20} q 10 10 0 20 q -10 10 0 20`} stroke="#1c1a1d" strokeWidth={4} fill="none" />)}
          </g>
        ) : (
          <BlockGuy x={(x as number) + 180} y={1180} s={1.25} {...DIETER} t={t} expr="angry" aL={20} aR={20} />
        )}
        <rect x={(x as number) - 14} y={1020} width={388} height={30} fill="#d9cdb4" />
      </g>
    ))}
  </g>
);

const Note: React.FC<{t: number; pages?: boolean; foot?: boolean; sign?: boolean; hate?: number; write?: number}> = ({t, pages, foot, sign, hate = 0, write = 1}) => (
  <g>
    <rect width={1080} height={1920} fill="#8a6a4f" />
    {[0, 1, 2, 3, 4, 5, 6].map((k) => <rect key={k} y={k * 290} width={1080} height={8} fill="#7a5c43" />)}
    {pages && <g transform="rotate(5 540 960)"><rect x={170} y={380} width={740} height={1040} fill="#f1ede2" /></g>}
    <g transform="rotate(-2 540 960)">
      <rect x={150} y={360} width={760} height={1060} fill="#fbf9f4" />
      <text x={200} y={460} fontFamily="DejaVu Serif" fontSize={40} fill="#2a3a6a">Sehr geehrter Herr Nachbar,</text>
      {Array.from({length: 12}).map((_, k) => (
        <path key={k} d={`M 200 ${540 + k * 52} q 40 -8 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0`} stroke="#2a3a6a" strokeWidth={4} fill="none"
          strokeDasharray={1} pathLength={1} style={{strokeDashoffset: 1 - clamp01(write * 12 - k)}} />
      ))}
      {foot && ['¹ gemäß Hausordnung § 7', '² Mittagsruhe 13–15 Uhr', '³ siehe Fußnote ¹'].map((l, k) => (
        <text key={k} x={200} y={1250 + k * 40} fontFamily="DejaVu Serif" fontSize={28} fill="#2a3a6a">{l}</text>
      ))}
      {sign && <text x={200} y={1380} fontFamily="DejaVu Serif" fontStyle="italic" fontSize={42} fill="#2a3a6a">Mit freundlichen Grüßen, D. Müller</text>}
    </g>
    {hate > 0 && (
      <g transform={`translate(560 1150) rotate(-10) scale(${1.5 - 0.5 * hate})`} opacity={hate}>
        <rect x={-300} y={-70} width={600} height={140} fill="none" stroke="#d63c3c" strokeWidth={10} />
        <text x={0} y={26} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={72} fill="#d63c3c">= ICH HASSE DICH</text>
      </g>
    )}
  </g>
);

const Coffee: React.FC<{t: number; clock: number; shock?: boolean; silent?: boolean}> = ({t, clock, shock, silent}) => {
  const m = clock;
  const ex = shock ? 'shock' : silent ? 'sad' : 'happy';
  return (
    <g>
      <rect width={1080} height={1920} fill="#e9d9b6" />
      <rect y={1300} width={1080} height={620} fill="#a8835f" />
      <g transform="translate(820 780) scale(0.9)">
        <circle r={110} fill="#fff" stroke="#3a3a40" strokeWidth={12} />
        {Array.from({length: 12}).map((_, k) => <rect key={k} x={-3} y={-100} width={6} height={18} fill="#3a3a40" transform={`rotate(${k * 30})`} />)}
        <rect x={-5} y={-62} width={10} height={64} fill="#3a3a40" transform={`rotate(${90 + m * 0.5})`} />
        <rect x={-3} y={-92} width={6} height={94} fill={shock ? '#d63c3c' : '#3a3a40'} transform={`rotate(${m * 6})`} />
      </g>
      <BlockGuy x={250} y={1420} s={1.2} {...DIETER} t={t} expr={ex} aR={shock ? 140 : 30} />
      <BlockGuy x={540} y={1420} s={1.2} {...OMA} t={t + 1} expr={ex} aL={shock ? 140 : 10} aR={shock ? 140 : 10} />
      <BlockGuy x={830} y={1420} s={1.2} {...WIFE} t={t + 2} expr={ex} aL={shock ? 120 : 10} />
      <Box x={100} y={1520} w={880} h={40} d={120} c="#f4f4f2" />
      <Box x={140} y={1720} w={30} h={200} d={20} c="#8a6a4f" />
      <Box x={910} y={1720} w={30} h={200} d={20} c="#8a6a4f" />
      <g transform="translate(470 1480)">
        <Box x={0} y={0} w={170} h={40} d={90} c="#5a3420" />
        <Box x={0} y={-40} w={170} h={14} d={90} c="#f4efe6" />
        <Box x={0} y={-54} w={170} h={36} d={90} c="#5a3420" />
        {[20, 70, 120].map((x) => <circle key={x} cx={x + 20} cy={-104} r={11} fill="#c8162e" />)}
      </g>
      {[220, 790].map((x) => <Box key={x} x={x} y={1478} w={50} h={44} d={40} c="#ffffff"><rect x={x + 8} y={1440} width={34} height={6} fill="#5a3420" /></Box>)}
    </g>
  );
};

const Grill: React.FC<{t: number; bubble: number}> = ({t, bubble}) => (
  <g>
    <Sky mode="grey" />
    <Cloud x={300} y={380} s={1.4} c="#9aa2ab" /><Cloud x={850} y={300} s={1.2} c="#8e96a0" />
    <Ground grass="#6d9a5b" />
    <House x={560} y={1260} w={470} h={460} c="#e8dcc6" t={t} />
    <g transform="translate(330 1470)">
      <path d="M -110 -120 A 110 90 0 0 0 110 -120 Z" fill="#1d1d22" />
      <rect x={-118} y={-126} width={236} height={12} fill="#3a3a40" />
      {[-70, 0, 70].map((x) => <rect key={x} x={x - 4} y={-60} width={8} height={70} fill="#3a3a40" />)}
      {[-60, -10, 40].map((x) => <rect key={x} x={x} y={-142} width={46} height={14} rx={7} fill="#b8572e" />)}
      {[0, 1, 2].map((k) => <path key={k} d={`M ${-40 + k * 40} ${-170 - ((t * 60 + k * 30) % 120)} q 15 -20 0 -40`} stroke="#d9d9d6" strokeWidth={10} fill="none" opacity={0.6} />)}
    </g>
    <BlockGuy x={600} y={1560} s={1.3} {...DIETER} shirt="#3b5a3b" t={t} expr="happy" aR={70}
      holdR={<g><rect x={0} y={0} width={10} height={80} fill="#9aa0aa" /></g>} />
    <Rain t={t} n={60} />
    <rect x={30} y={240} width={0} height={0} />
    <Bubble x={720} y={980} text="Grillwetter!" size={50} p={bubble} />
  </g>
);

const Living: React.FC<{t: number; dog?: boolean}> = ({t, dog}) => (
  <g>
    <rect width={1080} height={1920} fill="#1a2238" />
    <rect y={1350} width={1080} height={570} fill="#141a2b" />
    <g transform="translate(540 760)">
      <Box x={-300} y={200} w={600} h={380} d={60} c="#1c1c22" />
      <rect x={-278} y={-160} width={556} height={340} fill="#0a2a5a" />
      <rect x={-278} y={-160} width={556} height={340} fill="#3a7bd5" opacity={0.25 + 0.1 * Math.sin(t * 7)} />
      <circle cx={0} cy={10} r={90} fill="none" stroke="#e8eef5" strokeWidth={6} opacity={0.8} />
      <line x1={-130} y1={10} x2={130} y2={10} stroke="#e8eef5" strokeWidth={4} opacity={0.8} />
      <line x1={0} y1={-120} x2={0} y2={140} stroke="#e8eef5" strokeWidth={4} opacity={0.8} />
      <text x={0} y={-60} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={70} fill="#fff" letterSpacing={10}>TATORT</text>
    </g>
    <ellipse cx={540} cy={1400} rx={600} ry={300} fill="#3a7bd5" opacity={0.12} />
    {dog ? <Dackel x={540} y={1640} s={1.8} socks t={0} /> : (
      <g>
        <Box x={120} y={1700} w={840} h={150} d={160} c="#4a3f5a" />
        <Box x={120} y={1560} w={840} h={180} d={60} c="#5a4f6a" />
        <BlockGuy x={380} y={1620} s={1.1} {...DIETER} t={t} expr="neutral" />
        <BlockGuy x={700} y={1620} s={1.1} {...WIFE} t={t} expr="neutral" />
        <Dackel x={540} y={1700} s={0.9} socks t={0} />
      </g>
    )}
  </g>
);

const NightTown: React.FC<{t: number}> = ({t}) => (
  <g>
    <Sky mode="night" />
    {Array.from({length: 40}).map((_, k) => <circle key={k} cx={random(`st${k}`) * 1080} cy={random(`sy${k}`) * 800} r={2} fill="#fff" opacity={0.7} />)}
    <rect y={1240} width={1080} height={680} fill="#1d2a1f" />
    {[[20, 380, 400], [430, 300, 520], [760, 300, 440]].map(([x, w, h], k) => (
      <House key={k} x={x} y={1300} w={w} h={h} c="#3a3f55" roof="#2a2238" lit="#6fa8ff" door={false} t={t} />
    ))}
  </g>
);

const Final: React.FC<{t: number}> = ({t}) => (
  <g>
    <Street t={t} />
    <BlockGuy x={430} y={1640} s={1.6} {...DIETER} t={t} expr="happy" aR={140 + 20 * Math.sin(t * 8)} />
    <Dackel x={760} y={1660} s={1.2} socks t={t} />
  </g>
);

/* ---------- overlays ---------- */

const STAMPS: [number, number, string][] = [
  [1, 3, 'DIETER · 58'], [4, 6, 'SONNTAG · 8:00'], [13, 14, '13:01'], [19, 19, '15:00'], [20, 20, '15:02'], [21, 22, '1994'],
  [23, 24, '11 °C'], [25, 27, '20:15'], [28, 29, 'MONTAG · 6:59'], [30, 31, '7:00'],
];

const Stamp: React.FC<{i: number}> = ({i}) => {
  const s = STAMPS.find(([a, b]) => i >= a && i <= b);
  if (!s) return null;
  return (
    <svg width={1080} height={300} style={{position: 'absolute', top: 170}}>
      <text x={540} y={80} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={62} fill="#fff" stroke="#000" strokeWidth={10}
        paintOrder="stroke" letterSpacing={3}>{s[2]}</text>
    </svg>
  );
};

const Caption: React.FC<{d: Data; t: number}> = ({d, t}) => {
  const ws = d.words;
  const i = ws.findIndex((w, k) => {
    const nx = ws[k + 1];
    const end = nx && nx.s - w.e < 0.6 ? nx.s - 0.02 : w.e + 0.3;
    return t >= w.s - 0.03 && t < end;
  });
  if (i < 0) return null;
  const word = ws[i].w.replace(/[„“":,.]/g, '').toUpperCase();
  const size = Math.min(96, 1500 / Math.max(4, word.length));
  const p = clamp01((t - ws[i].s + 0.03) / 0.08);
  return (
    <svg width={1080} height={260} style={{position: 'absolute', top: 1290}}>
      <text x={540} y={150} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={size * (0.9 + 0.1 * p)} fill="#ffe14d" stroke="#000"
        strokeWidth={size * 0.17} paintOrder="stroke" strokeLinejoin="round">{word}</text>
    </svg>
  );
};

const EndText: React.FC<{t: number; at: number}> = ({t, at}) => {
  const p = prog(t, at, at + 0.3);
  if (p <= 0) return null;
  return (
    <svg width={1080} height={400} style={{position: 'absolute', top: 160}} opacity={p}>
      <text x={540} y={110} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={70} fill="#fff" stroke="#000" strokeWidth={12} paintOrder="stroke">Welches Land ist</text>
      <text x={540} y={200} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={70} fill="#fff" stroke="#000" strokeWidth={12} paintOrder="stroke">als Nächstes dran? 👇</text>
    </svg>
  );
};

/* ---------- timeline ---------- */

export const V17: React.FC<{d: Data; sc: Script}> = ({d}) => {
  const Pp = d.phrases;
  const {i, lt, dur, t} = usePhraseScene(d, Pp.map((_, k) => k));
  const T = useT();
  const after = (w: string, n = 0) => T >= wt(d, w, n);
  const D = (g: React.ReactNode, z?: [number, number], ox?: number, oy?: number, filter?: string) => <Cam lt={lt} dur={dur} z={z} ox={ox} oy={oy} filter={filter}>{g}</Cam>;
  let scene: React.ReactNode;
  switch (i) {
    case 0: scene = after('Banküberfall') ? D(<Street t={t} angry robber={prog(T, wt(d, 'Banküberfall') - 0.2, Pp[0].e + 0.5, (x) => x)} />, [1.4, 1.5], 540, 1450)
      : D(<Street t={t} angry />, [1.35, 1.45], 380, 1240); break;
    case 1: scene = D(<Front t={t}><BlockGuy x={540} y={1620} s={2.2} {...DIETER} t={t} expr="smug" aR={20} /></Front>, [1.25, 1.3], 540, 1350); break;
    case 2: scene = D(<Front t={t}><BlockGuy x={540} y={1620} s={2.2} {...DIETER} t={t} /></Front>, [2.4, 2.6], 540, 1600); break;
    case 3: scene = D(<Front t={t}><Dackel x={520} y={1640} s={2.4} socks t={t} /></Front>, [1.3, 1.4], 560, 1560); break;
    case 4: scene = D(<Bakery t={t} pan={0} />, [1.2, 1.25], 380, 1150); break;
    case 5: scene = D(<Bakery t={t} pan={0} />, [1.8, 1.9], 360, 1150); break;
    case 6: scene = D(<Bakery t={t} pan={prog(lt, 0, dur, (x) => x) * 1.6} />, [1.25, 1.25], 540, 1350); break;
    case 7: scene = D(<Bins t={t} />, [1.35, 1.4], 560, 1380); break;
    case 8: scene = D(<Bins t={t} />, [2.2, 2.4], 950, 1390); break;
    case 9: scene = D(<AltglasSet t={t} />, [1.3, 1.35], 500, 1350); break;
    case 10: scene = D(<AltglasSet t={t} stamp={prog(T, wt(d, 'Verboten'), wt(d, 'Verboten') + 0.3)} />, [1.5, 1.6], 905, 1150); break;
    case 11: scene = D(<AltglasSet t={t} away={prog(lt, 0, dur, (x) => x)} />, [1.2, 1.25], 400, 1400); break;
    case 12: scene = D(<AltglasSet t={t} whisper />, [1.4, 1.5], 620, 1150); break;
    case 13: case 14: scene = D(<Facade t={t} drill={i === 14 && after('bohrt') ? 1 : 0} />, i === 13 ? [1.0, 1.05] : [1.35, 1.45], i === 13 ? 540 : 300, i === 13 ? 960 : 850); break;
    case 15: scene = D(<Note t={t} write={prog(lt, 0, dur, (x) => x)} />, [1.0, 1.05]); break;
    case 16: scene = D(<Note t={t} pages foot={after('Fußnoten')} />, [1.0, 1.06], 540, 1200); break;
    case 17: scene = D(<Note t={t} pages foot sign />, [1.25, 1.3], 540, 1330); break;
    case 18: scene = D(<Note t={t} pages foot sign hate={prog(T, wt(d, 'hasse'), wt(d, 'hasse') + 0.3)} />, [1.15, 1.2], 540, 1200); break;
    case 19: scene = D(<Coffee t={t} clock={0} />, [1.25, 1.3], 540, 1300); break;
    case 20: scene = D(<Coffee t={t} clock={2} shock />, [1.3, 1.35], 540, 900); break;
    case 21: scene = D(<Coffee t={t} clock={2} shock />, [1.25, 1.3], 540, 1100, 'sepia(0.9) contrast(1.1)'); break;
    case 22: scene = D(<Coffee t={t} clock={5} silent />, [1.4, 1.45], 540, 1250); break;
    case 23: case 24: scene = D(<Grill t={t} bubble={i === 24 ? prog(T, wt(d, 'Grillwetter'), wt(d, 'Grillwetter') + 0.25) : 0} />, i === 23 ? [1.2, 1.25] : [1.4, 1.5], i === 23 ? 500 : 600, i === 23 ? 1350 : 1200); break;
    case 25: scene = D(<Living t={t} />, [1.0, 1.06], 540, 900); break;
    case 26: scene = D(<NightTown t={t} />, [1.0, 1.06], 540, 1100); break;
    case 27: scene = D(<Living t={t} dog />, [1.2, 1.28], 560, 1560); break;
    case 28: scene = D(<AltglasSet t={t} dawn clock="6:59" />, [1.2, 1.25], 540, 1200); break;
    case 29: scene = D(<AltglasSet t={t} dawn clock="6:59" />, [1.5, 1.6], 330, 1300); break;
    case 30: {
      const k = after('Klirr') ? prog(T, wt(d, 'Klirr'), wt(d, 'Klirr') + 0.6) : 0;
      scene = D(<AltglasSet t={t} dawn clock={after('Sieben', 1) ? '7:00' : '6:59'} klirr={k} />, [1.15, 1.2], 540, 1100);
      break;
    }
    case 31: scene = D(<AltglasSet t={t} dawn clock="7:00" tears={1} klirr={0} />, [1.9, 2.0], 300, 1420); break;
    default: scene = D(<Final t={t} />, [1.2, 1.25], 560, 1450);
  }
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {scene}
      {i < 32 && <Stamp i={i} />}
      {i >= 32 && <EndText t={T} at={Pp[32].s} />}
      <Caption d={d} t={T} />
    </AbsoluteFill>
  );
};

export {tint};
