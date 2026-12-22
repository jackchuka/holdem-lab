import { useI18n } from '../i18n/i18n';
import { Arrow, CHIP, Chip, ChipStack, DETAIL, Frame, Hand, INK, LINE, Label } from './parts';

export function ChipsOneMotion() {
  const { t } = useI18n();
  return (
    <Frame h={230}>
      <Arrow d="M100 196 L100 92" from={[100, 196]} to={[100, 86]} width={4} />
      <path d="M124 150 L124 188 M200 150 L200 188" fill="none" stroke="var(--accent)" strokeWidth={DETAIL * 2} />
      <ChipStack x={160} y={112} count={6} color={CHIP.red} />
      <Hand side="right" pose="push" x={162} y={172} angle={0} size={1.3} />
      <Label x={196} y={84} anchor="start" size={18}>
        {t('illus.text.once')}
      </Label>
    </Frame>
  );
}

export function ChipsStringBet() {
  const { t } = useI18n();
  return (
    <Frame h={240}>
      <ChipStack x={124} y={92} count={3} color={CHIP.red} />
      <ChipStack x={204} y={134} count={3} color={CHIP.red} />
      <ChipStack x={58} y={214} count={4} color={CHIP.red} />
      <Arrow d="M70 176 C76 130 92 104 106 92" from={[96, 104]} to={[108, 90]} />
      <Arrow d="M84 196 C124 186 160 170 184 150" from={[170, 162]} to={[186, 148]} />
      <Hand side="right" pose="push" x={214} y={196} angle={-6} size={1.25} />
      <Label x={54} y={120}>{t('illus.text.first')}</Label>
      <Label x={126} y={208}>{t('illus.text.second')}</Label>
    </Frame>
  );
}

export function ChipsSingleBig() {
  const { t } = useI18n();
  return (
    <Frame h={240}>
      <ChipStack x={110} y={62} count={2} color={CHIP.blue} rx={16} />
      <Label x={136} y={58} anchor="start">
        {t('illus.text.bet')} 200
      </Label>
      <Chip x={160} y={130} r={24} color={CHIP.gold} value="1000" />
      <Hand side="right" pose="push" x={162} y={204} angle={0} size={1.25} />
      <g>
        <path d="M38 150 h62 a10 10 0 0 1 10 10 v20 a10 10 0 0 1 -10 10 h-34 l-10 12 l-2 -12 h-16 a10 10 0 0 1 -10 -10 v-20 a10 10 0 0 1 10 -10 Z" fill="var(--card-bg)" stroke={INK} strokeWidth={LINE} />
        <text x="69" y="177" fontSize="15" fontWeight="700" textAnchor="middle" fill="var(--suit-s)">
          {t('illus.text.silent')}
        </text>
      </g>
      <Arrow d="M196 130 L224 130" from={[196, 130]} to={[228, 130]} width={3} />
      <Label x={236} y={137} anchor="start" size={20}>
        {t('illus.text.call')}
      </Label>
    </Frame>
  );
}
