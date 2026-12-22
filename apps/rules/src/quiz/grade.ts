import { HandCategory, categoryOf, compareHands, evaluate, parseCards } from '@holdem-lab/engine';
import type { Locale } from '@holdem-lab/quiz';
import type { Question } from '../content/types';

export const ROYAL_FLUSH = 9;
const ACE = 12;
const RANK_UNIT = 13 ** 4;
const CATEGORY_UNIT = 13 ** 5;

const NAMES: Record<number, { ja: string; en: string }> = {
  [ROYAL_FLUSH]: { ja: 'ロイヤルフラッシュ', en: 'Royal flush' },
  [HandCategory.StraightFlush]: { ja: 'ストレートフラッシュ', en: 'Straight flush' },
  [HandCategory.Quads]: { ja: 'フォーカード', en: 'Four of a kind' },
  [HandCategory.FullHouse]: { ja: 'フルハウス', en: 'Full house' },
  [HandCategory.Flush]: { ja: 'フラッシュ', en: 'Flush' },
  [HandCategory.Straight]: { ja: 'ストレート', en: 'Straight' },
  [HandCategory.Trips]: { ja: 'スリーカード', en: 'Three of a kind' },
  [HandCategory.TwoPair]: { ja: 'ツーペア', en: 'Two pair' },
  [HandCategory.OnePair]: { ja: 'ワンペア', en: 'One pair' },
  [HandCategory.HighCard]: { ja: 'ハイカード', en: 'High card' },
};

export const HAND_ORDER = [9, 8, 7, 6, 5, 4, 3, 2, 1, 0];

export function handName(category: number, locale: Locale): string {
  return NAMES[category][locale];
}

export function rankOfHand(cards: string): number {
  return evaluate(parseCards(cards));
}

export function categoryWithRoyal(rank: number): number {
  const category = categoryOf(rank);
  const high = Math.floor((rank % CATEGORY_UNIT) / RANK_UNIT);
  return category === HandCategory.StraightFlush && high === ACE ? ROYAL_FLUSH : category;
}

export function compareRanks(q: Extract<Question, { kind: 'compare' }>): [number, number] {
  const board = q.board ? ` ${q.board}` : '';
  return [rankOfHand(`${q.a}${board}`), rankOfHand(`${q.b}${board}`)];
}

export function correctAnswer(q: Question): number[] {
  switch (q.kind) {
    case 'choice':
      return q.answer;
    case 'compare': {
      const [a, b] = compareRanks(q);
      const c = compareHands(a, b);
      return [c > 0 ? 0 : c < 0 ? 1 : 2];
    }
    case 'best-hand':
      return [categoryWithRoyal(rankOfHand(`${q.hole} ${q.board}`))];
  }
}

export function isCorrect(q: Question, picked: number[]): boolean {
  const want = new Set(correctAnswer(q));
  const got = new Set(picked);
  return want.size === got.size && [...want].every((n) => got.has(n));
}
