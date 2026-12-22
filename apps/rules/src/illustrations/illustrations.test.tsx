import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { IllustrationId } from '../content/types';
import { I18nProvider, createTranslator } from '../i18n/i18n';
import { UI_MESSAGES } from '../i18n/messages';
import { ILLUSTRATIONS, Illustration } from '.';

afterEach(cleanup);

const IDS: IllustrationId[] = [
  'peek-cover',
  'peek-corner',
  'protector',
  'peek-bad-lift',
  'fold-slide',
  'fold-bad-throw',
  'table-order',
  'table-order-preflop',
  'table-order-flop',
  'chips-one-motion',
  'chips-string-bet',
  'chips-single-big',
  'side-pot',
];

const renderIn = (locale: 'ja' | 'en', ui: React.ReactNode) =>
  render(<I18nProvider value={createTranslator(locale)}>{ui}</I18nProvider>);

describe('illustrations', () => {
  it('has a drawing for every id', () => {
    expect(Object.keys(ILLUSTRATIONS).sort()).toEqual([...IDS].sort());
  });

  for (const locale of ['ja', 'en'] as const) {
    it(`labels every drawing in ${locale}`, () => {
      for (const id of IDS) {
        renderIn(locale, <Illustration id={id} />);
        const label = UI_MESSAGES[locale][`illus.${id}`];
        expect(label.length).toBeGreaterThan(0);
        const img = screen.getByRole('img', { name: label });
        expect(img.querySelector('svg')).toBeTruthy();
        cleanup();
      }
    });
  }

  it('gives each drawing its own label', () => {
    const labels = IDS.map((id) => UI_MESSAGES.ja[`illus.${id}`]);
    expect(new Set(labels).size).toBe(IDS.length);
  });

  it('shows the good mark with a word', () => {
    renderIn('ja', <Illustration id="fold-slide" verdict="good" />);
    expect(screen.getByText('○')).toBeTruthy();
    expect(screen.getByText('良い例')).toBeTruthy();
    expect(screen.getByRole('img', { name: `良い例：${UI_MESSAGES.ja['illus.fold-slide']}` })).toBeTruthy();
  });

  it('shows the bad mark with a word', () => {
    renderIn('en', <Illustration id="fold-bad-throw" verdict="bad" />);
    expect(screen.getByText('✕')).toBeTruthy();
    expect(screen.getByText('Avoid')).toBeTruthy();
  });

  it('shows no mark without a verdict', () => {
    renderIn('ja', <Illustration id="fold-slide" />);
    expect(screen.queryByText('○')).toBeNull();
    expect(screen.queryByText('✕')).toBeNull();
  });

  it('draws the board cards matching the street', () => {
    const cards = (id: IllustrationId) => {
      const { container } = renderIn('ja', <Illustration id={id} />);
      const n = container.querySelectorAll('svg text').length;
      cleanup();
      return n;
    };
    const full = cards('table-order');
    expect(cards('table-order-flop')).toBeLessThan(full);
    expect(cards('table-order-preflop')).toBeLessThan(cards('table-order-flop'));
  });

  it('uses no gradient', () => {
    for (const id of IDS) {
      const { container } = renderIn('ja', <Illustration id={id} />);
      expect(container.querySelector('linearGradient, radialGradient'), id).toBeNull();
      cleanup();
    }
  });
});
