import type { JSX } from 'react';
import type { IllustrationId } from '../content/types';
import { useI18n } from '../i18n/i18n';
import { ChipsOneMotion, ChipsSingleBig, ChipsStringBet } from './chips';
import { FoldBadThrow, FoldSlide } from './fold';
import { Verdict } from './parts';
import { PeekBadLift, PeekCorner, PeekCover, Protector } from './peek';
import { SidePot } from './sidepot';
import { TableOrder, TableOrderFlop, TableOrderPreflop } from './table';

export const ILLUSTRATIONS: Record<IllustrationId, () => JSX.Element> = {
  'peek-cover': PeekCover,
  'peek-corner': PeekCorner,
  protector: Protector,
  'peek-bad-lift': PeekBadLift,
  'fold-slide': FoldSlide,
  'fold-bad-throw': FoldBadThrow,
  'table-order': TableOrder,
  'table-order-preflop': TableOrderPreflop,
  'table-order-flop': TableOrderFlop,
  'chips-one-motion': ChipsOneMotion,
  'chips-string-bet': ChipsStringBet,
  'chips-single-big': ChipsSingleBig,
  'side-pot': SidePot,
};

export type VerdictKind = 'good' | 'bad';

// The reader shows these marks; a quiz leaves them out until the question is answered.
export const VERDICTS: Partial<Record<IllustrationId, VerdictKind>> = {
  'peek-cover': 'good',
  'peek-corner': 'good',
  protector: 'good',
  'peek-bad-lift': 'bad',
  'fold-slide': 'good',
  'fold-bad-throw': 'bad',
  'chips-one-motion': 'good',
  'chips-string-bet': 'bad',
};

export function Illustration({ id, verdict }: { id: IllustrationId; verdict?: VerdictKind }) {
  const { t } = useI18n();
  const Drawing = ILLUSTRATIONS[id];
  const label = t(`illus.${id}`);
  const word = verdict && t(`illus.${verdict}`);
  return (
    <div className="illus" role="img" aria-label={word ? t('illus.withVerdict', { verdict: word, label }) : label}>
      <Drawing />
      {verdict && word && <Verdict kind={verdict} word={word} />}
    </div>
  );
}
