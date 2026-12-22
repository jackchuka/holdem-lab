import { useI18n } from '../i18n/i18n';
import { Arrow, CardBack, CardFace, DETAIL, Frame, Hand, Label, Seat } from './parts';

export function FoldSlide() {
  const { t } = useI18n();
  return (
    <Frame h={250}>
      <Seat x={160} y={42} color="var(--player-7)" />
      <Label x={188} y={46} anchor="start">
        {t('illus.text.dealer')}
      </Label>
      <Arrow d="M160 102 L160 66" from={[160, 102]} to={[160, 62]} dashed />
      <path d="M118 128 L118 168 M110 150 L110 186 M202 128 L202 168 M210 150 L210 186" fill="none" stroke="var(--accent)" strokeWidth={DETAIL * 2} />
      <CardBack x={152} y={150} angle={-4} w={58} />
      <CardBack x={168} y={148} angle={4} w={58} />
      <Hand side="right" pose="push" x={162} y={200} angle={0} size={1.4} />
    </Frame>
  );
}

export function FoldBadThrow() {
  const { t } = useI18n();
  return (
    <Frame h={250}>
      <Seat x={160} y={42} color="var(--player-7)" />
      <Label x={188} y={46} anchor="start">
        {t('illus.text.dealer')}
      </Label>
      <path d="M210 190 C180 166 150 146 120 124 M226 176 C218 160 210 150 204 142" fill="none" stroke="var(--accent)" strokeWidth={DETAIL * 2} strokeDasharray="5 6" />
      <CardBack x={96} y={106} angle={-38} w={54} />
      <CardFace card="Kh" x={188} y={118} angle={28} w={54} />
      <path d="M60 82 q-8 10 -4 22 M132 74 q10 6 10 18 M218 88 q10 8 8 20 M156 92 q-10 6 -10 18" fill="none" stroke="var(--fg)" strokeWidth={DETAIL * 2} />
      <Hand side="right" pose="throw" x={232} y={214} angle={-24} size={1.35} />
    </Frame>
  );
}
