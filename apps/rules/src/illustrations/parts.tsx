import { useId, type ReactNode } from 'react';
import { parseCards } from '@holdem-lab/engine';
import { PlayingCard } from '@holdem-lab/ui';

export const INK = 'var(--suit-s)';
export const LINE = 2.5;
export const DETAIL = 1.5;
// Skin and chips are the only fixed colors: they must read the same on every theme.
export const SKIN = '#f3c7a1';
export const SKIN_SHADE = '#d6976c';
export const CHIP = { blue: '#2f6fd6', red: '#d23c3c', gold: '#e3a52a', purple: '#8150d4' } as const;
const CHIP_MARK = '#ffffff';
const SHADOW_OPACITY = 0.22;
const SHADOW_OFFSET = [3, 4] as const;

export const FONT = "-apple-system, system-ui, 'Hiragino Sans', sans-serif";

export function Frame({ h, w = 320, children }: { h: number; w?: number; children: ReactNode }) {
  const clip = useId();
  return (
    <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false" fontFamily={FONT} strokeLinecap="round" strokeLinejoin="round">
      <clipPath id={clip}>
        <rect x="1" y="1" width={w - 2} height={h - 2} rx="14" />
      </clipPath>
      <rect x="1" y="1" width={w - 2} height={h - 2} rx="14" fill="var(--surface)" />
      <g clipPath={`url(#${clip})`}>{children}</g>
      <rect x="1" y="1" width={w - 2} height={h - 2} rx="14" fill="none" stroke="var(--btn-border)" strokeWidth="1.5" />
    </svg>
  );
}

export function Label({ x, y, children, size = 16, anchor = 'middle', weight = 700, fill = 'var(--fg)' }: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  weight?: number;
  fill?: string;
}) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={weight} textAnchor={anchor} fill={fill}>
      {children}
    </text>
  );
}

type Pt = readonly [number, number];

const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const unit = ([x, y]: Pt): Pt => {
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};
const normalAt = (pts: readonly Pt[], i: number): Pt => {
  const a = pts[Math.max(0, i - 1)];
  const b = pts[Math.min(pts.length - 1, i + 1)];
  const [dx, dy] = unit(sub(b, a));
  return [-dy, dx];
};
const poly = (pts: readonly Pt[]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
const offset = (pts: readonly Pt[], d: number): Pt[] =>
  pts.map((p, i) => {
    const [nx, ny] = normalAt(pts, i);
    return [p[0] + nx * d, p[1] + ny * d];
  });
const deg = ([x, y]: Pt) => (Math.atan2(y, x) * 180) / Math.PI;

export function Arrow({ d, from, to, color = 'var(--accent)', dashed = false, width = 3.5 }: {
  d: string;
  from: Pt;
  to: Pt;
  color?: string;
  dashed?: boolean;
  width?: number;
}) {
  const [ux, uy] = unit(sub(to, from));
  const s = 4 + width * 1.6;
  const head = `M${to[0]} ${to[1]} L${to[0] - ux * s - uy * s * 0.6} ${to[1] - uy * s + ux * s * 0.6} L${to[0] - ux * s + uy * s * 0.6} ${to[1] - uy * s - ux * s * 0.6} Z`;
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dashed ? `${width * 2} ${width * 1.8}` : undefined} />
      <path d={head} fill={color} stroke={color} strokeWidth={width * 0.6} />
    </g>
  );
}

type Digit = { pts: Pt[]; w: number; nail?: boolean };
type PoseShape = { palm: string; shade: string; thumb: Digit; fingers: Digit[] };

const PALM =
  'M-18 104 L-17 48 C-21 36 -23 18 -21 4 C-19 -3 -11 -5 0 -5 C10 -5 18 -2 21 5 C24 18 22 34 18 48 L19 104 Z';
const PALM_SHADE = 'M21 8 C23 20 21 34 17 48 L18 104 L11 104 L11 48 C15 34 16 20 15 8 Z';

const FINGERS_COVER: Digit[] = [
  { pts: [[15, 3], [19, -10], [21, -20], [22, -27]], w: 8.5 },
  { pts: [[5, -1], [6, -18], [7, -29], [7, -37]], w: 10 },
  { pts: [[-6, -3], [-7, -21], [-8, -33], [-8, -42]], w: 10.5 },
  { pts: [[-16, -1], [-19, -17], [-21, -28], [-22, -36]], w: 10 },
];

const POSES: Record<'cover' | 'push' | 'throw' | 'lift', PoseShape> = {
  cover: {
    palm: PALM,
    shade: PALM_SHADE,
    thumb: { pts: [[-14, 24], [-27, 10], [-35, -1], [-39, -9]], w: 11.5 },
    fingers: FINGERS_COVER,
  },
  push: {
    palm: PALM,
    shade: PALM_SHADE,
    thumb: { pts: [[-10, 28], [-23, 17], [-29, 7], [-31, -1]], w: 11.5 },
    fingers: [
      { pts: [[15, 3], [16, -9], [17, -18], [17, -24]], w: 8.5 },
      { pts: [[5, -1], [5, -16], [6, -27], [6, -35]], w: 10 },
      { pts: [[-5, -3], [-5, -19], [-5, -31], [-5, -40]], w: 10.5 },
      { pts: [[-15, -1], [-16, -15], [-16, -27], [-16, -35]], w: 10 },
    ],
  },
  throw: {
    palm: PALM,
    shade: PALM_SHADE,
    thumb: { pts: [[-10, 28], [-28, 20], [-41, 14], [-50, 11]], w: 11.5 },
    fingers: [
      { pts: [[15, 3], [24, -6], [30, -13], [34, -18]], w: 8.5 },
      { pts: [[5, -1], [9, -17], [12, -27], [14, -35]], w: 10 },
      { pts: [[-6, -3], [-8, -21], [-9, -32], [-10, -41]], w: 10.5 },
      { pts: [[-16, -1], [-24, -15], [-30, -25], [-33, -32]], w: 10 },
    ],
  },
  // Seen from behind the player: the fingers sit behind the raised cards, the thumb presses on their faces.
  lift: {
    palm: 'M-18 104 L-17 48 C-22 34 -22 16 -18 4 C-14 -4 -6 -7 2 -7 C12 -7 19 -3 21 6 C24 20 22 34 18 48 L19 104 Z',
    shade: PALM_SHADE,
    thumb: { pts: [[-12, 24], [-24, 8], [-28, -6], [-27, -17]], w: 11.5 },
    fingers: [
      { pts: [[15, 2], [18, -10], [19, -20]], w: 8.5 },
      { pts: [[5, -2], [6, -16], [7, -27]], w: 10 },
      { pts: [[-5, -4], [-5, -19], [-5, -30]], w: 10.5 },
      { pts: [[-14, -2], [-15, -16], [-15, -27]], w: 10 },
    ],
  },
};

export type HandPose = keyof typeof POSES;

type HandProps = {
  side: 'left' | 'right';
  pose: HandPose;
  x: number;
  y: number;
  angle?: number;
  size?: number;
  layer?: 'all' | 'back' | 'front';
  sleeve?: string;
  shadow?: boolean;
};

function DigitShape({ digit, s, nail }: { digit: Digit; s: number; nail: boolean }) {
  const { pts, w } = digit;
  const tip = pts[pts.length - 1];
  const dir = unit(sub(tip, pts[pts.length - 2]));
  const nailC: Pt = [tip[0] - dir[0] * w * 0.3, tip[1] - dir[1] * w * 0.3];
  const rim = offset(pts.slice(1), w * 0.3);
  return (
    <g>
      <path d={poly(pts)} fill="none" stroke={INK} strokeWidth={w + (2 * LINE) / s} />
      <path d={poly(pts)} fill="none" stroke={SKIN} strokeWidth={w} />
      <path d={poly(rim)} fill="none" stroke={SKIN_SHADE} strokeWidth={w * 0.3} />
      {pts.slice(1, 2).map((p, i) => {
        const [nx, ny] = normalAt(pts, i + 1);
        const [dx, dy] = unit(sub(pts[i + 2], pts[i + 1]));
        const h = w * 0.24;
        return (
          <path
            key={i}
            d={`M${p[0] - nx * h} ${p[1] - ny * h} Q${p[0] + dx * 2} ${p[1] + dy * 2} ${p[0] + nx * h} ${p[1] + ny * h}`}
            fill="none"
            stroke={SKIN_SHADE}
            strokeWidth={DETAIL / s}
          />
        );
      })}
      {nail && (
        <rect
          x={-w * 0.27}
          y={-w * 0.36}
          width={w * 0.54}
          height={w * 0.66}
          rx={w * 0.24}
          fill={SKIN}
          stroke={SKIN_SHADE}
          strokeWidth={(DETAIL * 1.1) / s}
          transform={`translate(${nailC[0]} ${nailC[1]}) rotate(${deg(dir) + 90})`}
        />
      )}
    </g>
  );
}

function HandSilhouette({ shape }: { shape: PoseShape }) {
  return (
    <g fill={INK} stroke={INK}>
      <path d={shape.palm} strokeWidth="0" />
      {[shape.thumb, ...shape.fingers].map((d, i) => (
        <path key={i} d={poly(d.pts)} fill="none" strokeWidth={d.w} />
      ))}
    </g>
  );
}

export function Hand({ side, pose, x, y, angle = 0, size = 1, layer = 'all', sleeve = 'var(--player-2)', shadow = true }: HandProps) {
  const shape = POSES[pose];
  const flip = side === 'left' ? -1 : 1;
  const local = (dx: number, dy: number) => `translate(${x + dx} ${y + dy}) rotate(${angle}) scale(${flip * size} ${size})`;
  const s = size;
  const back = layer !== 'front';
  const front = layer !== 'back';
  const nails = pose !== 'lift';
  return (
    <g>
      {shadow && back && (
        <g transform={local(...SHADOW_OFFSET)} opacity={SHADOW_OPACITY}>
          <HandSilhouette shape={shape} />
        </g>
      )}
      <g transform={local(0, 0)}>
        {back && pose !== 'lift' && <DigitShape digit={shape.thumb} s={s} nail />}
        {back && (
          <>
            <path d={shape.palm} fill={SKIN} stroke={INK} strokeWidth={(2 * LINE) / s} />
            {shape.fingers.map((f, i) => (
              <DigitShape key={i} digit={f} s={s} nail={nails} />
            ))}
            <path d={shape.palm} fill={SKIN} />
            <path d={shape.shade} fill={SKIN_SHADE} />
            {sleeve && (
              <g>
                <path d="M-24 66 L24 66 L25 110 L-25 110 Z" fill={sleeve} stroke={INK} strokeWidth={LINE / s} />
                <path d="M-24 74 L24 74" fill="none" stroke={INK} strokeWidth={DETAIL / s} />
              </g>
            )}
          </>
        )}
        {front && pose === 'lift' && <DigitShape digit={shape.thumb} s={s} nail />}
      </g>
    </g>
  );
}

export const CARD_W = 56;
export const CARD_H = 78;

function cardTransform(x: number, y: number, angle: number, w: number) {
  return `translate(${x} ${y}) rotate(${angle}) scale(${w / CARD_W})`;
}

export function CardShadow({ x, y, angle = 0, w = CARD_W }: { x: number; y: number; angle?: number; w?: number }) {
  return (
    <rect
      x={-CARD_W / 2}
      y={-CARD_H / 2}
      width={CARD_W}
      height={CARD_H}
      rx="6"
      fill={INK}
      opacity={SHADOW_OPACITY}
      transform={cardTransform(x + SHADOW_OFFSET[0], y + SHADOW_OFFSET[1], angle, w)}
    />
  );
}

// `peel` lifts the bottom-right corner by that many card units so the face's index shows.
export function CardBack({ x, y, angle = 0, w = CARD_W, shadow = true, peel, index }: {
  x: number;
  y: number;
  angle?: number;
  w?: number;
  shadow?: boolean;
  peel?: number;
  index?: { rank: string; suit: string; color: string };
}) {
  const clip = useId();
  const s = w / CARD_W;
  const hw = CARD_W / 2;
  const hh = CARD_H / 2;
  const p = peel ?? 0;
  const a: Pt = [hw, hh - p];
  const b: Pt = [hw - p, hh];
  const c: Pt = [hw - p, hh - p];
  return (
    <g>
      {shadow && !peel && <CardShadow x={x} y={y} angle={angle} w={w} />}
      <g transform={cardTransform(x, y, angle, w)}>
        {peel && (
          <clipPath id={clip}>
            <path d={`M${-hw - 5} ${-hh - 5} L${hw + 5} ${-hh - 5} L${a[0] + 5} ${a[1] - 5} L${b[0] - 5} ${b[1] + 5} L${-hw - 5} ${hh + 5} Z`} />
          </clipPath>
        )}
        <g clipPath={peel ? `url(#${clip})` : undefined}>
          {shadow && peel && <rect x={-hw + 3 / s} y={-hh + 4 / s} width={CARD_W} height={CARD_H} rx="6" fill={INK} opacity={SHADOW_OPACITY} />}
          <rect x={-hw} y={-hh} width={CARD_W} height={CARD_H} rx="6" fill="var(--card-bg)" stroke={INK} strokeWidth={LINE / s} />
          <rect x={-hw + 5} y={-hh + 5} width={CARD_W - 10} height={CARD_H - 10} rx="3.5" fill="var(--suit-h)" />
          <rect x={-hw + 8.5} y={-hh + 8.5} width={CARD_W - 17} height={CARD_H - 17} rx="2" fill="none" stroke="var(--card-bg)" strokeWidth={DETAIL / s} />
          <path d="M0 -17 L11 0 L0 17 L-11 0 Z" fill="none" stroke="var(--card-bg)" strokeWidth={DETAIL / s} />
          <path d="M0 -9 L6 0 L0 9 L-6 0 Z" fill="var(--card-bg)" />
          {peel && <path d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke={INK} strokeWidth={LINE / s} />}
        </g>
        {peel && (
          <g>
            <path d={`M${a[0]} ${a[1]} L${hw + 3} ${hh + 4} L${b[0]} ${b[1]} Z`} fill={INK} opacity={SHADOW_OPACITY} />
            <path
              d={`M${a[0]} ${a[1]} Q${c[0] + p * 0.35} ${c[1] - p * 0.05} ${c[0]} ${c[1]} Q${c[0] - p * 0.05} ${c[1] + p * 0.35} ${b[0]} ${b[1]} Z`}
              fill="var(--card-bg)"
              stroke={INK}
              strokeWidth={LINE / s}
            />
            {index && (
              <g fill={index.color} fontWeight="800" textAnchor="middle" transform={`translate(${c[0]} ${c[1]})`}>
                <text x={p * 0.25} y={p * 0.47} fontSize={p * 0.46}>
                  {index.rank}
                </text>
                <text x={p * 0.52} y={p * 0.33} fontSize={p * 0.27}>
                  {index.suit}
                </text>
              </g>
            )}
          </g>
        )}
      </g>
    </g>
  );
}

export function CardFace({ card, x, y, angle = 0, w = CARD_W, shadow = true }: { card: string; x: number; y: number; angle?: number; w?: number; shadow?: boolean }) {
  const [c] = parseCards(card);
  const s = w / 60;
  return (
    <g>
      {shadow && <CardShadow x={x} y={y} angle={angle} w={w} />}
      <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s}) translate(-30 -42)`} className="illus-card">
        <svg width="60" height="84" viewBox="0 0 60 84">
          <PlayingCard card={c} />
        </svg>
        <rect x="1" y="1" width="58" height="82" rx="7" fill="none" stroke={INK} strokeWidth={LINE / s} />
      </g>
    </g>
  );
}

export function Chip({ x, y, color, value, r = 14, shadow = true }: { x: number; y: number; color: string; value?: string; r?: number; shadow?: boolean }) {
  const spots = [0, 60, 120, 180, 240, 300];
  return (
    <g>
      {shadow && <circle cx={x + SHADOW_OFFSET[0]} cy={y + SHADOW_OFFSET[1]} r={r} fill={INK} opacity={SHADOW_OPACITY} />}
      <circle cx={x} cy={y} r={r} fill={color} stroke={INK} strokeWidth={LINE} />
      {spots.map((a) => (
        <rect
          key={a}
          x={x - r * 0.16}
          y={y - r + LINE / 2}
          width={r * 0.32}
          height={r * 0.26}
          rx="1"
          fill={CHIP_MARK}
          transform={`rotate(${a} ${x} ${y})`}
        />
      ))}
      <circle cx={x} cy={y} r={r * 0.6} fill="none" stroke={CHIP_MARK} strokeWidth={DETAIL} />
      {value && (
        <text x={x} y={y + r * 0.2} fontSize={(r * 1.5) / Math.max(2.4, value.length)} fontWeight="800" textAnchor="middle" fill={CHIP_MARK}>
          {value}
        </text>
      )}
    </g>
  );
}

export const CHIP_H = 8;

export function ChipStack({ x, y, count, color, rx = 20, colors, shadow = true, chipH = CHIP_H }: {
  x: number;
  y: number;
  count: number;
  color: string;
  rx?: number;
  colors?: string[];
  shadow?: boolean;
  chipH?: number;
}) {
  const ry = rx * 0.38;
  const chips = Array.from({ length: count }, (_, i) => colors?.[i] ?? color);
  return (
    <g>
      {shadow && <ellipse cx={x + SHADOW_OFFSET[0] + 2} cy={y + SHADOW_OFFSET[1] - 2} rx={rx + 2} ry={ry + 1} fill={INK} opacity={SHADOW_OPACITY} />}
      {chips.map((c, i) => {
        const cy = y - i * chipH;
        const top = cy - chipH;
        return (
          <g key={i}>
            <path
              d={`M${x - rx} ${top} L${x - rx} ${cy} A${rx} ${ry} 0 0 0 ${x + rx} ${cy} L${x + rx} ${top} Z`}
              fill={c}
              stroke={INK}
              strokeWidth={LINE}
            />
            {[-0.62, 0, 0.62].map((k) => (
              <rect key={k} x={x + k * rx - 2.5} y={top + ry * (1 - k * k) * 0.95 + 1.5} width="5" height={chipH - 3} rx="1" fill={CHIP_MARK} />
            ))}
            <ellipse cx={x} cy={top} rx={rx} ry={ry} fill={c} stroke={INK} strokeWidth={LINE} />
          </g>
        );
      })}
      <ellipse cx={x} cy={y - count * chipH} rx={rx * 0.62} ry={ry * 0.62} fill="none" stroke={CHIP_MARK} strokeWidth={DETAIL} />
    </g>
  );
}

export function DealerButton({ x, y, r = 12 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x + SHADOW_OFFSET[0]} cy={y + SHADOW_OFFSET[1]} r={r} fill={INK} opacity={SHADOW_OPACITY} />
      <circle cx={x} cy={y} r={r} fill="var(--card-bg)" stroke={INK} strokeWidth={LINE} />
      <text x={x} y={y + r * 0.42} fontSize={r * 1.2} fontWeight="800" textAnchor="middle" fill={INK}>
        D
      </text>
    </g>
  );
}

// A player as a head-and-shoulders bust; upright busts read as people even in a top-down table plan.
export function Seat({ x, y, color, size = 1 }: { x: number; y: number; color: string; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-21 18 C-21 4 -12 -1 0 -1 C12 -1 21 4 21 18 Z" fill={INK} opacity={SHADOW_OPACITY} transform="translate(2 3)" />
      <path d="M-21 18 C-21 4 -12 -1 0 -1 C12 -1 21 4 21 18 Z" fill={color} stroke={INK} strokeWidth={LINE / size} />
      <circle cx="0" cy="-12" r="11" fill={SKIN} stroke={INK} strokeWidth={LINE / size} />
      <path d="M-11 -12 C-11 -20 -6 -24 0 -24 C7 -24 11 -20 11 -12 C8 -15 3 -17 -3 -17 C-6 -17 -9 -15 -11 -12 Z" fill={INK} stroke={INK} strokeWidth={LINE / size} />
      <circle cx="-4" cy="-10" r="1.6" fill={INK} />
      <circle cx="4" cy="-10" r="1.6" fill={INK} />
      <path d="M-3.5 -5.5 Q0 -3 3.5 -5.5" fill="none" stroke={INK} strokeWidth={DETAIL / size} />
    </g>
  );
}

export function Verdict({ kind, word }: { kind: 'good' | 'bad'; word: string }) {
  return (
    <span className={`illus-verdict illus-verdict--${kind}`}>
      <span className="illus-verdict-mark">{kind === 'good' ? '○' : '✕'}</span>
      <span>{word}</span>
    </span>
  );
}
