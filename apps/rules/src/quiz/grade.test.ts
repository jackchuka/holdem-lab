import { describe, expect, it } from 'vitest';
import type { Question } from '../content/types';
import { correctAnswer, handName, isCorrect } from './grade';

const t = (s: string) => ({ ja: s, en: s });

const compare = (a: string, b: string, board?: string): Question => ({ id: 'c', lesson: 'l', kind: 'compare', a, b, board });
const best = (hole: string, board: string): Question => ({ id: 'b', lesson: 'l', kind: 'best-hand', hole, board });
const choice = (answer: number[]): Question => ({
  id: 'ch',
  lesson: 'l',
  kind: 'choice',
  prompt: t('p'),
  options: [{ label: t('a') }, { label: t('b') }, { label: t('c') }],
  answer,
  why: t('w'),
});

describe('correctAnswer', () => {
  it('compare: A wins', () => {
    expect(correctAnswer(compare('Ah Ad As 2c 5s', 'Kc Kd Qs Qh 3c'))).toEqual([0]);
  });
  it('compare: B wins', () => {
    expect(correctAnswer(compare('Kc Kd Qs Qh 3c', 'Ah Ad As 2c 5s'))).toEqual([1]);
  });
  it('compare: same five cards in other suits tie', () => {
    expect(correctAnswer(compare('Ah Kd Qs Jh 9c', 'As Kh Qd Jc 9d'))).toEqual([2]);
  });
  it('compare with a shared board uses each hole pair with the board', () => {
    expect(correctAnswer(compare('Ah Ad', 'Kc Qd', '2s 7h 9c Jd 3s'))).toEqual([0]);
  });
  it('best-hand: royal flush played entirely from the board is 9', () => {
    expect(correctAnswer(best('2c 3d', 'Ah Kh Qh Jh Th'))).toEqual([9]);
  });
  it('best-hand: a lower straight flush stays 8', () => {
    expect(correctAnswer(best('2c 3d', '9h 8h 7h 6h 5h'))).toEqual([8]);
  });
  it('best-hand: other categories use the engine value', () => {
    expect(correctAnswer(best('Jc Jd', 'Js 8h 8d 2c 3s'))).toEqual([6]);
  });
  it('choice returns its answer', () => {
    expect(correctAnswer(choice([2, 0]))).toEqual([2, 0]);
  });
});

describe('isCorrect', () => {
  it('ignores order', () => {
    expect(isCorrect(choice([0, 2]), [2, 0])).toBe(true);
  });
  it('fails when one is missing', () => {
    expect(isCorrect(choice([0, 2]), [0])).toBe(false);
  });
  it('fails when an extra is picked', () => {
    expect(isCorrect(choice([0]), [0, 1])).toBe(false);
  });
});

describe('handName', () => {
  it('names all ten hands in both languages', () => {
    for (let c = 0; c <= 9; c++) {
      expect(handName(c, 'ja')).not.toBe('');
      expect(handName(c, 'en')).not.toBe('');
    }
    expect(handName(9, 'ja')).toBe('ロイヤルフラッシュ');
    expect(handName(0, 'en')).toBe('High card');
  });
});
