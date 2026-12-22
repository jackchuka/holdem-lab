import { useI18n } from '../i18n/i18n';
import { Arrow, CHIP, CardFace, Chip, DealerButton, Frame, INK, LINE, Label, Seat } from './parts';

const CX = 160;
const CY = 140;
const at = (deg: number, rx: number, ry: number): [number, number] => {
  const r = (deg * Math.PI) / 180;
  return [CX + Math.cos(r) * rx, CY + Math.sin(r) * ry];
};

const SEATS = [90, 150, 210, 270, 330, 30];
const COLORS = ['var(--player-2)', 'var(--player-1)', 'var(--player-3)', 'var(--player-4)', 'var(--player-5)', 'var(--player-6)'];
const BOARD = ['Ah', '9c', '5d', 'Js', '2h'];

function OrderArrow({ from, to }: { from: number; to: number }) {
  const pts = Array.from({ length: 9 }, (_, i) => at(from + ((to - from) * i) / 8, 132, 92));
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  return <Arrow d={d} from={pts[7]} to={pts[8]} width={3} />;
}

export function TableOrder({ board = BOARD }: { board?: string[] } = {}) {
  const { t } = useI18n();
  const [dx, dy] = [96, 172];
  const [sbx, sby] = [94, 112];
  const [bbx, bby] = [166, 96];
  return (
    <Frame h={280}>
      <ellipse cx={CX} cy={CY} rx={112} ry={72} fill={INK} />
      <ellipse cx={CX} cy={CY} rx={102} ry={62} fill="var(--ok)" stroke={INK} strokeWidth={LINE} />
      {SEATS.map((a) => (
        <OrderArrow key={a} from={a + 14} to={a + 46} />
      ))}
      {SEATS.map((a, i) => {
        const [x, y] = at(a, 142, 108);
        return <Seat key={a} x={x} y={y} color={COLORS[i]} />;
      })}
      <DealerButton x={dx} y={dy} />
      <Chip x={sbx} y={sby} r={10} color={CHIP.blue} />
      <Label x={sbx + 16} y={sby + 6} anchor="start" fill="var(--card-bg)">
        SB
      </Label>
      <Chip x={bbx - 12} y={bby} r={10} color={CHIP.blue} />
      <Chip x={bbx + 2} y={bby + 2} r={10} color={CHIP.blue} />
      <Label x={bbx + 18} y={bby + 7} anchor="start" fill="var(--card-bg)">
        BB
      </Label>
      {board.map((c, i) => (
        <CardFace key={c} card={c} x={CX + 6 + (i - (board.length - 1) / 2) * 28} y={CY - 2} w={25} />
      ))}
      {board.length > 0 && (
        <Label x={CX + 6} y={CY + 36} size={14} fill="var(--card-bg)">
          {t('illus.text.board')}
        </Label>
      )}
    </Frame>
  );
}

export const TableOrderPreflop = () => <TableOrder board={[]} />;
export const TableOrderFlop = () => <TableOrder board={BOARD.slice(0, 3)} />;
