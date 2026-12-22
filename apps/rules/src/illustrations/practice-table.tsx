import { parseCards, cardToString } from '@holdem-lab/engine';
import { tx } from '../content/text';
import { useI18n } from '../i18n/i18n';
import type { HandScript } from '../practice/script';
import type { TableState } from '../practice/table';
import { CHIP, CardBack, CardFace, Chip, DealerButton, Frame, INK, LINE, Label, Seat } from './parts';

const W = 360;
const H = 380;
const CX = W / 2;
const CY = 190;
const COLORS = ['var(--player-2)', 'var(--player-1)', 'var(--player-3)', 'var(--player-4)', 'var(--player-5)', 'var(--player-6)'];

// The hero sits at the bottom; seat numbers go clockwise from there, which is "to the left" at a real table.
const angleOf = (seat: number, hero: number, n: number) => 90 + ((seat - hero + n) % n) * (360 / n);
const at = (deg: number, rx: number, ry: number): [number, number] => {
  const r = (deg * Math.PI) / 180;
  return [CX + Math.cos(r) * rx, CY + Math.sin(r) * ry];
};

export function PracticeTable({ script, state, reveal }: { script: HandScript; state: TableState; reveal: number[] }) {
  const { t, locale } = useI18n();
  const n = script.seats.length;
  const pot = state.contributed.reduce((a, b) => a + b, 0) - state.committed.reduce((a, b) => a + b, 0);
  const board = state.board ? parseCards(state.board).map(cardToString) : [];
  const label = t('practice.table', { board: board.length ? board.join(' ') : t('practice.noBoard'), pot });
  return (
    <div className="illus practice-table" role="img" aria-label={label}>
      <Frame w={W} h={H}>
        <ellipse cx={CX} cy={CY} rx={122} ry={84} fill={INK} />
        <ellipse cx={CX} cy={CY} rx={112} ry={74} fill="var(--ok)" stroke={INK} strokeWidth={LINE} />
        {board.map((c, i) => (
          <CardFace key={c} card={c} x={CX + (i - 2) * 31} y={CY - 8} w={28} />
        ))}
        {pot > 0 && (
          <Label x={CX} y={CY + 40} size={15} fill="var(--card-bg)">
            {t('practice.pot', { amount: pot })}
          </Label>
        )}
        {script.seats.map((seat, i) => {
          const a = angleOf(i, script.hero, n);
          const [x, y] = at(a, 140, 120);
          // Labels go on the outer side of the seat so they never sit on the felt.
          const [nameY, statusY] = y < CY - 1 ? [y - 50, y - 33] : [y + 41, y + 58];
          const [bx, by] = at(a, 100, 64);
          const [dx, dy] = at(a + 22, 104, 70);
          const side = x < CX - 1 ? 1 : x > CX + 1 ? -1 : 1;
          const folded = state.folded[i];
          const hole = script.holes[i];
          const faceUp = hole && (i === script.hero || reveal.includes(i)) ? parseCards(hole).map(cardToString) : null;
          const turn = state.toAct === i;
          const status = folded ? t('practice.folded') : state.allIn[i] ? t('practice.allInTag') : String(state.stacks[i]);
          return (
            <g key={i}>
              {turn && <ellipse cx={x} cy={y - 4} rx={27} ry={27} fill="none" stroke="var(--accent)" strokeWidth={4} />}
              <g opacity={folded ? 0.4 : 1}>
                <Seat x={x} y={y} color={COLORS[i % COLORS.length]} />
              </g>
              <Label x={x} y={nameY} size={15}>
                {tx(seat.name, locale)}
              </Label>
              <Label x={x} y={statusY} size={14} weight={600} fill={folded ? 'var(--muted)' : 'var(--fg)'}>
                {status}
              </Label>
              {!folded &&
                [0, 1].map((k) =>
                  faceUp ? (
                    <CardFace key={k} card={faceUp[k]} x={x + side * (34 + k * 16)} y={y - 2} w={20} />
                  ) : (
                    <CardBack key={k} x={x + side * (34 + k * 9)} y={y - 2} w={18} angle={k * 8} />
                  ),
                )}
              {state.committed[i] > 0 && (
                <g>
                  <Chip x={bx} y={by - 6} r={9} color={CHIP.blue} />
                  <Label x={bx} y={by + 18} size={14} fill="var(--card-bg)">
                    {state.committed[i]}
                  </Label>
                </g>
              )}
              {script.button === i && <DealerButton x={dx} y={dy} r={10} />}
            </g>
          );
        })}
      </Frame>
    </div>
  );
}
