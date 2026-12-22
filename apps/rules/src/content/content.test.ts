import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { categoryOf, compareHands, evaluate, parseCards } from '@holdem-lab/engine';
import { describe, expect, it } from 'vitest';
import {
  cardProblems,
  choiceProblems,
  duplicates,
  idProblems,
  imageSources,
  lessonRefProblems,
  textProblems,
  uncoveredLessons,
} from './checks';
import { PRACTICES, QUIZZES, SECTIONS, lessonById } from './index';
import { replay } from '../practice/script';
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

  it('every practice replays cleanly', () => {
    expect(PRACTICES.map((p) => p.id)).toEqual(['basic-hand', 'tournament-hand']);
    for (const p of PRACTICES) {
      const frames = replay(p.script);
      const start = p.script.seats.reduce((a, x) => a + x.stack, 0);
      const end = frames[frames.length - 1].showdown!.stacks.reduce((a, b) => a + b, 0);
      expect(end, p.id).toBe(start);
      expect(frames.some((f) => f.legal), p.id).toBe(true);
    }
  });

  it('the tournament hand has a BB ante, a short all-in call and two pots with different winners', () => {
    const p = PRACTICES.find((x) => x.id === 'tournament-hand')!;
    expect(p.script.bbAnte).toBeGreaterThan(0);
    const frames = replay(p.script);
    const shortCall = frames.some((f) => f.event?.kind === 'act' && f.event.action.type === 'call' && f.state.allIn[f.event.seat]);
    expect(shortCall).toBe(true);
    const awards = frames[frames.length - 1].showdown!.awards;
    expect(awards).toHaveLength(2);
    expect(awards[0].winners).not.toEqual(awards[1].winners);
  });

  it('choice answers are in range', () => {
    expect(choiceProblems(QUIZZES)).toEqual([]);
  });

  it('has the two sections', () => {
    expect(SECTIONS.map((s) => s.id)).toEqual(['basics', 'tournament']);
  });

  it('every lesson has a picture', () => {
    const bare = SECTIONS.flatMap((s) => s.lessons)
      .filter((l) => !l.blocks.some((b) => ['cards', 'hand-row', 'illustration', 'image'].includes(b.kind)))
      .map((l) => l.id);
    expect(bare).toEqual([]);
  });

  it('basics has the ten lessons in order', () => {
    expect(SECTIONS[0].lessons.map((l) => l.id)).toEqual([
      'cards',
      'hand-rankings',
      'best-five',
      'ties',
      'hand-flow',
      'your-turn',
      'all-in',
      'side-pots',
      'handling-cards',
      'table-manners',
    ]);
  });

  it('tournament has the two lessons in order', () => {
    expect(SECTIONS[1].lessons.map((l) => l.id)).toEqual(['how-tournaments-work', 'blinds-go-up']);
  });

  it('every lesson is covered by a question', () => {
    expect(uncoveredLessons(SECTIONS, QUIZZES)).toEqual([]);
  });

  it('every image exists in public/', () => {
    const sources = imageSources(SECTIONS, QUIZZES);
    expect(sources.length).toBeGreaterThan(0);
    const missing = sources.filter((src) => !existsSync(resolve(import.meta.dirname, '../../public', src)));
    expect(missing).toEqual([]);
  });

  it('image sizes match the PNG files', () => {
    const images = SECTIONS.flatMap((s) => s.lessons.flatMap((l) => l.blocks)).flatMap((b) => (b.kind === 'image' ? [b] : []));
    for (const img of images) {
      for (const src of [img.src.ja, img.src.en]) {
        const png = readFileSync(resolve(import.meta.dirname, '../../public', src));
        expect([png.readUInt32BE(16), png.readUInt32BE(20)], src).toEqual([img.width, img.height]);
      }
    }
  });

  it('the quizzes have the planned number of questions', () => {
    const size = (id: string) => QUIZZES.find((q) => q.id === id)!.questions.length;
    expect(size('basics')).toBeGreaterThanOrEqual(16);
    expect(size('basics')).toBeLessThanOrEqual(20);
    expect(size('tournament')).toBeGreaterThanOrEqual(4);
    expect(size('tournament')).toBeLessThanOrEqual(6);
  });

  it('player 2 wins the example hands with a board and two players', () => {
    for (const id of ['how-tournaments-work', 'all-in']) {
      const [board, p1, p2] = lessonById(id)!.lesson.blocks.flatMap((b) => (b.kind === 'cards' ? [b.cards] : []));
      const rank = (hole: string) => evaluate(parseCards(`${hole} ${board}`));
      expect(compareHands(rank(p2), rank(p1)), id).toBeGreaterThan(0);
    }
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

  it('reports a practice id that a quiz already uses, since both share the saved scores', () => {
    const p = { id: 'basics', title: t('p'), script: {} } as unknown as Practice;
    expect(idProblems([], [quiz()], [p])).toEqual(['duplicate quiz or practice id: basics']);
  });

  it('reports a practice card dealt twice across seats and the board', () => {
    const script = (holes: (string | null)[], board: string) =>
      ({ id: 'p', title: t('p'), script: { holes, events: [{ kind: 'deal', cards: board }] } }) as unknown as Practice;
    expect(cardProblems([], [], [script(['As Kd', 'Qs Qc', null], '2c 3c 4c')])).toEqual([]);
    expect(cardProblems([], [], [script(['As Kd', 'As Qc'], '2c 3c 4c')])).toEqual(['practice p: duplicate card in "As Qc"']);
    expect(cardProblems([], [], [script(['As Kd', 'Qs Qc'], '2c Kd 4c')])).toEqual(['practice p: duplicate card in "2c Kd 4c"']);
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

describe('coverage checks can fail', () => {
  it('reports lessons no question points at', () => {
    expect(uncoveredLessons([section(lesson('l1'), lesson('l2'))], [quiz(choice('q1', [0], 'l1'))])).toEqual(['l2']);
  });

  it('collects image sources from lessons and question figures', () => {
    const img = { kind: 'image' as const, src: { ja: 'a.png', en: 'b.png' }, alt: t('x'), width: 4, height: 3 };
    const q = { ...choice('q1', [0]), figure: { ...img, src: { ja: 'c.png', en: 'd.png' } } } as Quiz['questions'][number];
    expect(imageSources([section(lesson('l1', [img]))], [quiz(q)])).toEqual(['a.png', 'b.png', 'c.png', 'd.png']);
  });
});

describe('tx', () => {
  it('picks the locale', () => {
    expect(tx({ ja: 'あ', en: 'a' }, 'ja')).toBe('あ');
    expect(tx({ ja: 'あ', en: 'a' }, 'en')).toBe('a');
  });
});

describe('table quiz figures', () => {
  it('shows no board preflop and only the flop on the flop question', () => {
    const qs = QUIZZES.flatMap((q) => q.questions);
    const fig = (id: string) => {
      const q = qs.find((x) => x.id === id);
      const f = q && 'figure' in q ? q.figure : undefined;
      return f && f.kind === 'illustration' ? f.id : undefined;
    };
    expect(fig('first-preflop')).toBe('table-order-preflop');
    expect(fig('first-flop')).toBe('table-order-flop');
  });
});
