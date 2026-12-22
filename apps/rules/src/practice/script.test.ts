import { describe, expect, it } from 'vitest';
import { replay, type HandScript } from './script';
import { IllegalAction } from './table';

const t = (s: string) => ({ ja: s, en: s });

const headsUp = (events: HandScript['events'], holes: HandScript['holes'] = ['Ah Kd', 'Qs Qc']): HandScript => ({
  seats: [
    { name: t('Hero'), stack: 1000 },
    { name: t('Villain'), stack: 1000 },
  ],
  hero: 0,
  button: 0,
  sb: 50,
  bb: 100,
  holes,
  events,
});

const toShowdown: HandScript['events'] = [
  { kind: 'act', seat: 0, action: { type: 'call' } },
  { kind: 'act', seat: 1, action: { type: 'check' } },
  { kind: 'deal', cards: '2c 7d 9h' },
  { kind: 'say', text: t('The flop') },
  { kind: 'act', seat: 1, action: { type: 'bet', to: 100 } },
  { kind: 'act', seat: 0, action: { type: 'call' } },
  { kind: 'deal', cards: '3s' },
  { kind: 'act', seat: 1, action: { type: 'check' } },
  { kind: 'act', seat: 0, action: { type: 'check' } },
  { kind: 'deal', cards: '4s' },
  { kind: 'act', seat: 1, action: { type: 'check' } },
  { kind: 'act', seat: 0, action: { type: 'check' } },
];

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('replay', () => {
  it('gives one frame per event after the starting frame', () => {
    const frames = replay(headsUp(toShowdown));
    expect(frames).toHaveLength(toShowdown.length + 1);
    expect(frames[1].event).toEqual(toShowdown[0]);
  });

  it("offers the legal actions and the scripted choice on the hero's turn only", () => {
    const frames = replay(headsUp(toShowdown));
    expect(frames[0].legal).toMatchObject({ check: false, call: 50 });
    expect(frames[0].next).toEqual({ type: 'call' });
    expect(frames[1].legal).toBeUndefined();
    expect(frames[5].legal).toMatchObject({ call: 100 });
  });

  it('pays the pot to the best hand and keeps every chip', () => {
    const frames = replay(headsUp(toShowdown));
    const end = frames[frames.length - 1].showdown!;
    expect(end.awards).toEqual([{ amount: 400, eligible: [0, 1], winners: [1] }]);
    expect(end.shown).toEqual([0, 1]);
    expect(end.stacks).toEqual([800, 1200]);
    expect(sum(end.stacks)).toBe(2000);
  });

  it('splits a tied pot', () => {
    const frames = replay(headsUp(toShowdown, ['Ah Kd', 'As Kc']));
    expect(frames[frames.length - 1].showdown!.stacks).toEqual([1000, 1000]);
  });

  it('gives the odd chip of a split pot to the first winner left of the button', () => {
    const script = { ...headsUp(toShowdown, ['Ah Kd', 'As Kc']), sb: 25, bb: 50, bbAnte: 25 };
    const events = toShowdown.map((e) => (e.kind === 'act' && e.action.type === 'bet' ? { ...e, action: { type: 'bet' as const, to: 50 } } : e));
    const end = replay({ ...script, events }).at(-1)!.showdown!;
    expect(end.awards[0].amount).toBe(225);
    expect(end.stacks).toEqual([1012, 988]);
  });

  it('pays the main pot to the best hand and splits a tied side pot', () => {
    const script: HandScript = {
      seats: [{ name: t('A'), stack: 300 }, { name: t('B'), stack: 1000 }, { name: t('C'), stack: 1000 }],
      hero: 0,
      button: 0,
      sb: 50,
      bb: 100,
      holes: ['Ah Ad', 'Kc Kd', 'Kh Ks'],
      events: [
        { kind: 'act', seat: 0, action: { type: 'all-in' } },
        { kind: 'act', seat: 1, action: { type: 'all-in' } },
        { kind: 'act', seat: 2, action: { type: 'call' } },
        { kind: 'deal', cards: '2c 7d 9h' },
        { kind: 'deal', cards: '3s' },
        { kind: 'deal', cards: 'Jd' },
      ],
    };
    const end = replay(script).at(-1)!.showdown!;
    expect(end.awards).toEqual([
      { amount: 900, eligible: [0, 1, 2], winners: [0] },
      { amount: 1400, eligible: [1, 2], winners: [1, 2] },
    ]);
    expect(end.stacks).toEqual([900, 700, 700]);
  });

  it('gives the pot to the last player left without showing cards', () => {
    const frames = replay(headsUp([{ kind: 'act', seat: 0, action: { type: 'fold' } }], ['Ah Kd', null]));
    const end = frames[frames.length - 1].showdown!;
    expect(end.shown).toEqual([]);
    expect(end.stacks).toEqual([950, 1050]);
  });

  it('throws on an illegal action in the script', () => {
    expect(() => replay(headsUp([{ kind: 'act', seat: 0, action: { type: 'check' } }]))).toThrow(IllegalAction);
    expect(() => replay(headsUp([{ kind: 'act', seat: 0, action: { type: 'raise', to: 150 } }]))).toThrow(IllegalAction);
  });

  it('throws when the script stops before the hand is over', () => {
    expect(() => replay(headsUp(toShowdown.slice(0, 4)))).toThrow(/not over/);
  });

  it('throws when a player at showdown has no cards', () => {
    expect(() => replay(headsUp(toShowdown, ['Ah Kd', null]))).toThrow(/no hole cards/);
  });
});
