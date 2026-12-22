import { CHIP, CardBack, CardFace, Chip, DETAIL, Frame, Hand, INK, LINE, SKIN, SKIN_SHADE } from './parts';

export function PeekCover() {
  return (
    <Frame h={220}>
      <CardBack x={150} y={100} angle={-6} w={70} />
      <CardBack x={172} y={98} angle={5} w={70} />
      <Hand side="left" pose="cover" x={98} y={162} angle={30} size={1.4} />
      <Hand side="right" pose="cover" x={222} y={162} angle={-30} size={1.4} />
    </Frame>
  );
}

// The right thumb tip sits in the gap under the peeled corner, lifting it.
export function PeekCorner() {
  return (
    <Frame h={220}>
      <CardBack x={136} y={110} angle={-7} w={72} />
      <CardBack x={150} y={104} w={72} peel={40} index={{ rank: 'A', suit: '♠', color: 'var(--suit-s)' }} />
      <Hand side="left" pose="cover" x={74} y={146} angle={58} size={1.4} />
      <Hand side="right" pose="push" x={209} y={144} angle={10} size={1.4} />
    </Frame>
  );
}

export function Protector() {
  return (
    <Frame h={210}>
      <CardBack x={150} y={104} angle={-6} w={64} />
      <CardBack x={168} y={102} angle={5} w={64} />
      <Chip x={160} y={102} r={18} color={CHIP.red} />
      <Hand side="right" pose="push" x={250} y={168} angle={-60} size={1.3} />
    </Frame>
  );
}

function Person({ x, y, shirt, facing }: { x: number; y: number; shirt: string; facing: 'away' | 'left' }) {
  if (facing === 'away') {
    return (
      <g>
        <path d={`M${x - 70} 232 C${x - 70} ${y + 52} ${x - 46} ${y + 36} ${x} ${y + 36} C${x + 46} ${y + 36} ${x + 70} ${y + 52} ${x + 70} 232 Z`} fill={shirt} stroke={INK} strokeWidth={LINE} />
        <ellipse cx={x - 30} cy={y + 4} rx="6" ry="9" fill={SKIN} stroke={INK} strokeWidth={LINE} />
        <ellipse cx={x + 30} cy={y + 4} rx="6" ry="9" fill={SKIN} stroke={INK} strokeWidth={LINE} />
        <path d={`M${x - 9} ${y + 26} L${x - 9} ${y + 40} L${x + 9} ${y + 40} L${x + 9} ${y + 26} Z`} fill={SKIN_SHADE} stroke={INK} strokeWidth={LINE} />
        <circle cx={x} cy={y} r="30" fill={INK} stroke={INK} strokeWidth={LINE} />
        <path d={`M${x - 14} ${y - 18} q8 -6 18 -4`} fill="none" stroke="var(--card-bg)" strokeWidth={DETAIL} opacity="0.5" />
      </g>
    );
  }
  return (
    <g>
      <path d={`M${x - 50} 232 C${x - 50} ${y + 50} ${x - 30} ${y + 36} ${x + 6} ${y + 36} C${x + 40} ${y + 36} ${x + 56} ${y + 50} ${x + 56} 232 Z`} fill={shirt} stroke={INK} strokeWidth={LINE} />
      <path d={`M${x - 6} ${y + 22} L${x - 6} ${y + 40} L${x + 12} ${y + 40} L${x + 12} ${y + 22} Z`} fill={SKIN_SHADE} stroke={INK} strokeWidth={LINE} />
      <path
        d={`M${x + 22} ${y - 18} C${x + 30} ${y + 4} ${x + 22} ${y + 26} ${x} ${y + 28} C${x - 14} ${y + 28} ${x - 20} ${y + 20} ${x - 22} ${y + 10} L${x - 30} ${y + 4} L${x - 23} ${y - 2} C${x - 24} ${y - 16} ${x - 16} ${y - 28} ${x} ${y - 28} C${x + 12} ${y - 28} ${x + 18} ${y - 24} ${x + 22} ${y - 18} Z`}
        fill={SKIN}
        stroke={INK}
        strokeWidth={LINE}
      />
      <path d={`M${x - 20} ${y - 12} C${x - 18} ${y - 32} ${x + 18} ${y - 38} ${x + 28} ${y - 14} C${x + 32} ${y} ${x + 26} ${y + 14} ${x + 18} ${y + 18} C${x + 18} ${y + 6} ${x + 10} ${y - 4} ${x - 2} ${y - 8} C${x - 8} ${y - 10} ${x - 14} ${y - 10} ${x - 20} ${y - 12} Z`} fill={INK} />
      <ellipse cx={x + 8} cy={y + 4} rx="5" ry="6.5" fill={SKIN} stroke={INK} strokeWidth={DETAIL} />
      <ellipse cx={x - 13} cy={y - 1} rx="3.6" ry="4.6" fill="var(--card-bg)" stroke={INK} strokeWidth={DETAIL} />
      <circle cx={x - 15} cy={y - 2} r="2.4" fill={INK} />
      <path d={`M${x - 20} ${y - 9} q5 -4 10 -1`} fill="none" stroke={INK} strokeWidth={DETAIL} />
      <path d={`M${x - 18} ${y + 17} q4 2 8 0`} fill="none" stroke={INK} strokeWidth={DETAIL} />
    </g>
  );
}

export function PeekBadLift() {
  return (
    <Frame h={232}>
      <Person x={272} y={128} shirt="var(--player-3)" facing="left" />
      <Person x={132} y={150} shirt="var(--player-2)" facing="away" />
      <Hand side="right" pose="lift" x={206} y={96} angle={10} size={1.15} layer="back" shadow={false} />
      <CardFace card="As" x={194} y={64} angle={-12} w={46} shadow={false} />
      <CardFace card="Kh" x={220} y={62} angle={8} w={46} shadow={false} />
      <Hand side="right" pose="lift" x={206} y={96} angle={10} size={1.15} layer="front" shadow={false} />
      <path d="M254 124 L240 84" fill="none" stroke="var(--accent)" strokeWidth="3" strokeDasharray="6 5" />
    </Frame>
  );
}
