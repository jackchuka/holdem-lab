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

// Both trips land in the same bet spot; the hand is back at the player's stack for the second one.
export function ChipsStringBet() {
  const { t } = useI18n();
  return (
    <Frame h={240}>
      <ellipse cx="176" cy="88" rx="50" ry="22" fill="none" stroke="var(--muted)" strokeWidth={DETAIL} strokeDasharray="5 5" />
      <ChipStack x={176} y={96} count={3} color={CHIP.red} />
      <ChipStack x={52} y={214} count={4} color={CHIP.red} />
      <Arrow d="M56 168 C62 118 96 86 140 80" from={[120, 82]} to={[144, 79]} dashed />
      <ChipStack x={124} y={162} count={2} color={CHIP.red} />
      <Hand side="right" pose="push" x={106} y={216} angle={22} size={1.25} />
      <Arrow d="M148 146 C160 136 168 126 172 114" from={[168, 124]} to={[174, 110]} />
      <Label x={52} y={104}>{t('illus.text.first')}</Label>
      <Label x={186} y={140} anchor="start">{t('illus.text.second')}</Label>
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
