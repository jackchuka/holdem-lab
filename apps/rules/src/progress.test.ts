import { describe, expect, it } from 'vitest';
import { fixture } from './fixture.test-util';
import { emptyProgress, loadProgress, markRead, nextLesson, recordQuiz, saveProgress } from './progress';

const KEY = 'holdem-lab:rules:progress';
const memory = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
};

describe('progress', () => {
  it('round-trips through storage', () => {
    const s = memory();
    const p = recordQuiz(markRead(emptyProgress(), 'betting'), 'basics', 2, 3);
    saveProgress(p, s);
    expect(loadProgress(s, fixture)).toEqual(p);
  });

  it('drops ids that are no longer in the content', () => {
    const s = memory();
    s.setItem(
      KEY,
      JSON.stringify({
        read: ['betting', 'gone', 7],
        quizzes: { basics: { correct: 1, total: 2 }, first_hand: { correct: 1, total: 1 }, 'first-hand': { correct: 0, total: 1 }, old: { correct: 1, total: 1 } },
      }),
    );
    expect(loadProgress(s, fixture)).toEqual({
      read: ['betting'],
      quizzes: { basics: { correct: 1, total: 2 }, 'first-hand': { correct: 0, total: 1 } },
    });
  });

  it('rejects malformed scores', () => {
    const s = memory();
    s.setItem(KEY, JSON.stringify({ read: [], quizzes: { basics: { correct: 3, total: 2 } } }));
    expect(loadProgress(s, fixture).quizzes).toEqual({});
    s.setItem(KEY, JSON.stringify({ read: [], quizzes: { basics: { correct: -1, total: 2 } } }));
    expect(loadProgress(s, fixture).quizzes).toEqual({});
    s.setItem(KEY, JSON.stringify({ read: [], quizzes: { basics: { correct: 1.5, total: 2 } } }));
    expect(loadProgress(s, fixture).quizzes).toEqual({});
  });

  it('survives broken JSON, missing storage and throwing storage', () => {
    const s = memory();
    s.setItem(KEY, '{nope');
    expect(loadProgress(s, fixture)).toEqual(emptyProgress());
    expect(loadProgress(null, fixture)).toEqual(emptyProgress());
    const bad = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } };
    expect(loadProgress(bad, fixture)).toEqual(emptyProgress());
    expect(() => saveProgress(emptyProgress(), bad)).not.toThrow();
  });

  it('markRead does not duplicate', () => {
    const p = markRead(markRead(emptyProgress(), 'betting'), 'betting');
    expect(p.read).toEqual(['betting']);
  });

  it('recordQuiz replaces the previous result', () => {
    const p = recordQuiz(recordQuiz(emptyProgress(), 'basics', 1, 3), 'basics', 3, 3);
    expect(p.quizzes.basics).toEqual({ correct: 3, total: 3 });
  });

  it('nextLesson is the first unread in section order, then undefined', () => {
    expect(nextLesson(emptyProgress(), fixture)).toEqual({ section: 'basics', lesson: 'hand-rankings' });
    const p = markRead(emptyProgress(), 'hand-rankings');
    expect(nextLesson(p, fixture)).toEqual({ section: 'basics', lesson: 'betting' });
    expect(nextLesson(markRead(markRead(p, 'betting'), 'blinds'), fixture)).toBeUndefined();
  });
});
