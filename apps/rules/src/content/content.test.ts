import { categoryOf, evaluate, parseCards } from '@holdem-lab/engine';
import { describe, expect, it } from 'vitest';
import {
  cardProblems,
  choiceProblems,
  duplicates,
  idProblems,
  lessonRefProblems,
  textProblems,
} from './checks';
import { PRACTICES, QUIZZES, SECTIONS, lessonById } from './index';
import { tx } from './text';
import type { Practice, Quiz, Section } from './types';

const t = (s: string) => ({ ja: s, en: s });
const lesson = (id: string, blocks: Section['lessons'][number]['blocks'] = []) => ({ id, title: t(id), blocks });
const section = (...lessons: Section['lessons']): Section => ({ id: 'basics', title: t('s'), lessons });
const quiz = (...questions: Quiz['questions']): Quiz => ({ id: 'basics', title: t('q'), questions });
const choice = (id: string, answer: number[], lessonId = 'l1'): Quiz['questions'][number] => ({
  id,
  lesson: lessonId,
  kind: 'choice',
  prompt: t('p'),
  options: [{ label: t('a') }, { label: t('b') }],
  answer,
  why: t('w'),
});

describe('content', () => {
  it('every Text has both languages', () => {
    expect(textProblems({ SECTIONS, QUIZZES, PRACTICES })).toEqual([]);
  });

  it('ids are unique', () => {
    expect(idProblems(SECTIONS, QUIZZES, PRACTICES)).toEqual([]);
  });

  it('every question points at a real lesson', () => {
    expect(lessonRefProblems(QUIZZES, lessonById)).toEqual([]);
  });

  it('card strings parse', () => {
    expect(cardProblems(SECTIONS, QUIZZES, PRACTICES)).toEqual([]);
  });

  it('choice answers are in range', () => {
    expect(choiceProblems(QUIZZES)).toEqual([]);
  });

  it('has the two sections', () => {
    expect(SECTIONS.map((s) => s.id)).toEqual(['basics', 'tournament']);
  });

  it('every lesson has a picture', () => {
    const bare = SECTIONS.flatMap((s) => s.lessons)
      .filter((l) => !l.blocks.some((b) => b.kind === 'cards' || b.kind === 'hand-row' || b.kind === 'illustration'))
      .map((l) => l.id);
    expect(bare).toEqual([]);
  });

  it('basics has the eight lessons in order', () => {
    expect(SECTIONS[0].lessons.map((l) => l.id)).toEqual([
      'cards',
      'hand-rankings',
      'best-five',
      'ties',
      'hand-flow',
      'your-turn',
      'handling-cards',
      'table-manners',
    ]);
  });

  it('the hand rankings show each hand from strongest to weakest', () => {
    const rows = lessonById('hand-rankings')!.lesson.blocks.flatMap((b) => (b.kind === 'hand-row' ? [b.cards] : []));
    const ranks = rows.map((c) => evaluate(parseCards(c)));
    expect(ranks.map(categoryOf)).toEqual([8, 8, 7, 6, 5, 4, 3, 2, 1, 0]);
    expect(ranks[0]).toBeGreaterThan(ranks[1]);
  });
});

describe('checks can fail', () => {
  it('reports an empty or missing language', () => {
    expect(textProblems({ a: [{ ja: 'x', en: '' }] })).toEqual(['$.a[0].en is empty']);
    expect(textProblems({ b: { ja: '  ', en: 'x' } })).toEqual(['$.b.ja is empty']);
    expect(textProblems({ c: { ja: 'x' } })).toEqual(['$.c.en is empty']);
    expect(textProblems({ d: { ja: 'x', en: 'y' } })).toEqual([]);
  });

  it('reports duplicate ids', () => {
    expect(duplicates(['a', 'b', 'a'])).toEqual(['a']);
    expect(idProblems([section(lesson('l1'), lesson('l1'))], [quiz(choice('q1', [0]), choice('q1', [0]))], [])).toEqual([
      'duplicate lesson id: l1',
      'duplicate question id: q1',
    ]);
    const p = { id: 'p', title: t('p'), script: {} } as unknown as Practice;
    expect(idProblems([], [], [p, p])).toEqual(['duplicate practice id: p']);
  });

  it('reports a question with an unknown lesson', () => {
    const lookup = (id: string) => (id === 'l1' ? {} : undefined);
    expect(lessonRefProblems([quiz(choice('q1', [0], 'l1'), choice('q2', [0], 'nope'))], lookup)).toEqual([
      'question q2 points at unknown lesson nope',
    ]);
  });

  it('reports unparsable and duplicated cards', () => {
    const bad = section(
      lesson('l1', [
        { kind: 'cards', cards: 'As Xx' },
        { kind: 'hand-row', name: t('n'), note: t('n'), cards: 'As As' },
        { kind: 'cards', cards: 'As Kd' },
      ]),
    );
    expect(cardProblems([bad], [], [])).toHaveLength(2);
    const q = quiz(
      { id: 'c', lesson: 'l1', kind: 'compare', a: 'As Kd', b: 'As Qd', board: '2c 3c 4c' },
      { id: 'b', lesson: 'l1', kind: 'best-hand', hole: 'As Kd', board: 'Kd 2c 3c 4c 5c' },
      { id: 'ok', lesson: 'l1', kind: 'best-hand', hole: 'As Kd', board: 'Qd 2c 3c 4c 5c' },
    );
    expect(cardProblems([], [q], [])).toEqual([
      'question c: duplicate card in "As Qd"',
      'question b: duplicate card in "Kd 2c 3c 4c 5c"',
    ]);
  });

  it('reports choice answers that are empty or out of range', () => {
    expect(choiceProblems([quiz(choice('a', []), choice('b', [2]), choice('c', [-1, 1]), choice('d', [0, 1]))])).toEqual([
      'question a has no answer',
      'question b answer 2 is out of range',
      'question c answer -1 is out of range',
    ]);
  });
});

describe('tx', () => {
  it('picks the locale', () => {
    expect(tx({ ja: 'あ', en: 'a' }, 'ja')).toBe('あ');
    expect(tx({ ja: 'あ', en: 'a' }, 'en')).toBe('a');
  });
});
