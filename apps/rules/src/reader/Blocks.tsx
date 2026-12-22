import type { ReactNode } from 'react';
import { parseCards } from '@holdem-lab/engine';
import { PlayingCard } from '@holdem-lab/ui';
import type { Locale } from '@holdem-lab/quiz';
import { tx } from '../content/text';
import type { Block, Figure } from '../content/types';
import { Illustration, VERDICTS } from '../illustrations';

const Cards = ({ cards, size }: { cards: string; size?: 'sm' | 'md' | 'lg' }) => (
  <>
    {parseCards(cards).map((c, i) => (
      <PlayingCard key={i} card={c} size={size} />
    ))}
  </>
);

export function FigureView({ figure, locale, verdicts = true }: { figure: Figure; locale: Locale; verdicts?: boolean }) {
  if (figure.kind === 'image') {
    return (
      <figure className="block-image">
        <img
          src={`${import.meta.env.BASE_URL}${tx(figure.src, locale)}`}
          alt={tx(figure.alt, locale)}
          width={figure.width}
          height={figure.height}
          loading="lazy"
        />
      </figure>
    );
  }
  return (
    <figure className="block-illustration">
      <Illustration id={figure.id} verdict={verdicts ? VERDICTS[figure.id] : undefined} />
      <figcaption>{tx(figure.caption, locale)}</figcaption>
    </figure>
  );
}

export function renderBlock(block: Block, locale: Locale, key: number): ReactNode {
  switch (block.kind) {
    case 'heading':
      return (
        <h3 key={key} className="block-heading">
          {tx(block.text, locale)}
        </h3>
      );
    case 'paragraph':
      return (
        <p key={key} className="block-paragraph">
          {tx(block.text, locale)}
        </p>
      );
    case 'cards':
      return (
        <figure key={key} className="block-cards">
          <div className="card-row">
            <Cards cards={block.cards} />
          </div>
          {block.caption && <figcaption>{tx(block.caption, locale)}</figcaption>}
        </figure>
      );
    case 'hand-row':
      return (
        <div key={key} className="hand-row">
          <div className="hand-row-text">
            <div className="hand-row-name">{tx(block.name, locale)}</div>
            <div className="hand-row-note">{tx(block.note, locale)}</div>
          </div>
          <div className="card-row">
            <Cards cards={block.cards} size="sm" />
          </div>
        </div>
      );
    case 'illustration':
    case 'image':
      return <FigureView key={key} figure={block} locale={locale} />;
    case 'callout':
      return (
        <div key={key} className="callout">
          {tx(block.text, locale)}
        </div>
      );
  }
}
