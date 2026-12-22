import { describe, expect, it } from 'vitest';
import { fixture } from './fixture.test-util';
import { parseRoute, routeHash } from './route';

describe('route', () => {
  it.each(['', '#/', '#/nope', '#/read/basics/unknown', '#/read/tournament/betting', '#/quiz/tournament', '#/practice/x'])(
    'sends %j to the table of contents',
    (h) => expect(parseRoute(h, fixture)).toEqual({ page: 'toc' }),
  );

  it('parses known pages', () => {
    expect(parseRoute('#/read/basics/hand-rankings', fixture)).toEqual({ page: 'read', section: 'basics', lesson: 'hand-rankings' });
    expect(parseRoute('#/quiz/basics', fixture)).toEqual({ page: 'quiz', quiz: 'basics' });
    expect(parseRoute('#/practice/first-hand', fixture)).toEqual({ page: 'practice', practice: 'first-hand' });
  });

  it('round-trips', () => {
    for (const h of ['#/', '#/read/basics/hand-rankings', '#/quiz/basics', '#/practice/first-hand']) {
      expect(routeHash(parseRoute(h, fixture))).toBe(h);
    }
  });
});
