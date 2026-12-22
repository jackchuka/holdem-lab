import { parseCards } from '@holdem-lab/engine';
import { PlayingCard } from '@holdem-lab/ui';
import type { ReactNode } from 'react';
import { tx } from '../content/text';
import type { Question as QuestionData } from '../content/types';
import { useI18n } from '../i18n/i18n';
import { Illustration, VERDICTS } from '../illustrations';
import { FigureView } from '../reader/Blocks';
import { HAND_ORDER, handName } from './grade';

type Props = {
  q: QuestionData;
  selected: number[];
  answered: boolean;
  right: number[];
  onPick: (i: number) => void;
};

const Cards = ({ cards }: { cards: string }) => (
  <span className="card-row">
    {parseCards(cards).map((c, i) => (
      <PlayingCard key={i} card={c} size="sm" />
    ))}
  </span>
);

type Item = { key: number; label: ReactNode; wide?: boolean };

export function Question({ q, selected, answered, right, onPick }: Props) {
  const { t, locale } = useI18n();
  let prompt: string;
  let context: ReactNode = null;
  let items: Item[];

  if (q.kind === 'choice') {
    prompt = tx(q.prompt, locale);
    if (q.figure) context = <FigureView figure={q.figure} locale={locale} verdicts={false} />;
    items = q.options.map((o, i) => ({
      key: i,
      wide: 'illustration' in o,
      label:
        'illustration' in o ? (
          <>
            <Illustration id={o.illustration} verdict={answered ? VERDICTS[o.illustration] : undefined} />
            <span className="opt-label">{tx(o.label, locale)}</span>
          </>
        ) : (
          <span className="opt-label">{tx(o.label, locale)}</span>
        ),
    }));
  } else if (q.kind === 'compare') {
    prompt = t('quiz.compare');
    if (q.board) {
      context = (
        <div className="quiz-context">
          <span className="quiz-context-label">{t('quiz.board')}</span>
          <Cards cards={q.board} />
        </div>
      );
    }
    items = [
      {
        key: 0,
        label: (
          <>
            <span className="opt-label">A</span>
            <Cards cards={q.a} />
          </>
        ),
      },
      {
        key: 1,
        label: (
          <>
            <span className="opt-label">B</span>
            <Cards cards={q.b} />
          </>
        ),
      },
      { key: 2, label: <span className="opt-label">{t('quiz.tie')}</span> },
    ];
  } else {
    prompt = t('quiz.bestHand');
    context = (
      <>
        <div className="quiz-context">
          <span className="quiz-context-label">{t('quiz.hole')}</span>
          <Cards cards={q.hole} />
        </div>
        <div className="quiz-context">
          <span className="quiz-context-label">{t('quiz.board')}</span>
          <Cards cards={q.board} />
        </div>
      </>
    );
    items = HAND_ORDER.map((c) => ({ key: c, label: <span className="opt-label">{handName(c, locale)}</span> }));
  }

  return (
    <div className="quiz-question">
      <h2 className="quiz-prompt">{prompt}</h2>
      {q.kind === 'choice' && q.answer.length > 1 && <p className="quiz-hint">{t('quiz.multi')}</p>}
      {context}
      <div className="quiz-options">
        {items.map(({ key, label, wide }) => {
          const isRight = answered && right.includes(key);
          const isWrong = answered && selected.includes(key) && !right.includes(key);
          return (
            <button
              key={key}
              className={`opt${wide ? ' opt--wide' : ''}${selected.includes(key) ? ' opt--picked' : ''}${isRight ? ' opt--right' : ''}${isWrong ? ' opt--wrong' : ''}`}
              aria-pressed={q.kind === 'choice' && q.answer.length > 1 ? selected.includes(key) : undefined}
              disabled={answered}
              onClick={() => onPick(key)}
            >
              {label}
              {isRight && <span className="opt-mark" aria-hidden="true">✓</span>}
              {isWrong && <span className="opt-mark" aria-hidden="true">✕</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
