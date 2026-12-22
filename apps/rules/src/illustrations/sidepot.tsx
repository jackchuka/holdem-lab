import { useI18n } from '../i18n/i18n';
import { CHIP, ChipStack, DETAIL, Frame, Label } from './parts';

const BASE = 150;
const CHIP_H = 12;
const RX = 24;
const COLS = [
  { name: 'A', x: 44, chips: 2, amount: 100 },
  { name: 'B', x: 104, chips: 6, amount: 300 },
  { name: 'C', x: 164, chips: 6, amount: 300 },
];

export function SidePot() {
  const { t } = useI18n();
  const split = BASE - 2 * CHIP_H;
  const top = BASE - 6 * CHIP_H;
  const ry = RX * 0.38;
  const bracket = (y1: number, y2: number) => {
    const m = (y1 + y2) / 2;
    return `M200 ${y1} q6 0 6 6 V${m - 6} q0 6 6 6 q-6 0 -6 6 V${y2 - 6} q0 6 -6 6`;
  };
  return (
    <Frame h={218}>
      {COLS.map((c) => (
        <g key={c.name}>
          <ChipStack x={c.x} y={BASE} count={c.chips} color={CHIP.red} colors={[CHIP.blue, CHIP.blue]} rx={RX} chipH={CHIP_H} />
          <Label x={c.x} y={BASE + 34} size={20}>
            {c.name}
          </Label>
          <Label x={c.x} y={BASE + 54} size={15} weight={400} fill="var(--muted)">
            {c.amount}
          </Label>
        </g>
      ))}
      <Label x={40} y={split - ry - 12} size={13}>
        {t('illus.text.allIn')}
      </Label>
      <path d={`M14 ${split - 1} H196`} fill="none" stroke="var(--fg)" strokeWidth={DETAIL * 1.4} strokeDasharray="6 5" />
      <path d={bracket(top - ry - 2, split - 4)} fill="none" stroke="var(--fg)" strokeWidth={DETAIL * 1.4} />
      <path d={bracket(split + 2, BASE + ry)} fill="none" stroke="var(--fg)" strokeWidth={DETAIL * 1.4} />
      <Label x={218} y={(top + split) / 2 - 6} anchor="start" size={15}>
        {t('illus.text.sidePot')}
      </Label>
      <Label x={218} y={(top + split) / 2 + 14} anchor="start" size={15} weight={400}>
        400 · B C
      </Label>
      <Label x={218} y={split + 22} anchor="start" size={15}>
        {t('illus.text.mainPot')}
      </Label>
      <Label x={218} y={split + 42} anchor="start" size={15} weight={400}>
        300 · A B C
      </Label>
    </Frame>
  );
}
