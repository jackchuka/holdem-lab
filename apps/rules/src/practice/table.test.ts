import { describe, expect, it } from 'vitest';
import { IllegalAction, apply, deal, legalActions, pots, raiseBlock, startHand, type TableState } from './table';
import type { Action } from './script';

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const chips = (s: TableState) => sum(s.stacks) + sum(s.contributed);

function run(s: TableState, steps: [number, Action][]): TableState {
  const start = chips(s);
  for (const [seat, a] of steps) {
    s = apply(s, seat, a);
    expect(chips(s)).toBe(start);
  }
  return s;
}

// Four players, button 0: seat 1 posts SB 50, seat 2 posts BB 100, seat 3 acts first.
const four = () => startHand({ stacks: [5000, 5000, 5000, 5000], button: 0, sb: 50, bb: 100 });

const flop = (stacks: number[]): TableState => ({
  stacks,
  committed: stacks.map(() => 0),
  contributed: stacks.map(() => 0),
  antes: stacks.map(() => 0),
  folded: stacks.map(() => false),
  allIn: stacks.map(() => false),
  acted: stacks.map(() => false),
  toAct: 1,
  street: 'flop',
  currentBet: 0,
  lastRaise: 0,
  facedAt: stacks.map(() => 0),
  board: 'Kc 7d 2s',
  button: 0,
  bb: 100,
});

describe('startHand', () => {
  it('posts the blinds and starts left of the big blind', () => {
    const s = four();
    expect(s.stacks).toEqual([5000, 4950, 4900, 5000]);
    expect(s.committed).toEqual([0, 50, 100, 0]);
    expect(s.toAct).toBe(3);
    expect(s.currentBet).toBe(100);
    expect(s.street).toBe('preflop');
  });

  it('heads-up, the button posts the small blind and acts first preflop', () => {
    const s = startHand({ stacks: [1000, 1000], button: 0, sb: 50, bb: 100 });
    expect(s.committed).toEqual([50, 100]);
    expect(s.toAct).toBe(0);
  });

  it('the big blind pays the ante into the pot, apart from the blind', () => {
    const s = startHand({ stacks: [5000, 5000, 5000], button: 0, sb: 50, bb: 100, bbAnte: 100 });
    expect(s.stacks[2]).toBe(4800);
    expect(s.committed[2]).toBe(100);
    expect(s.currentBet).toBe(100);
    expect(pots(s)).toEqual([{ amount: 250, eligible: [0, 1, 2] }]);
    expect(s.antes).toEqual([0, 0, 100]);
  });

  it('a big blind short of the ante pays the blind first, then what is left as ante', () => {
    const s = startHand({ stacks: [1000, 1000, 150], button: 0, sb: 50, bb: 100, bbAnte: 100 });
    expect([s.committed[2], s.antes[2], s.stacks[2], s.allIn[2]]).toEqual([100, 50, 0, true]);
  });
});

describe('legalActions', () => {
  it('a raise must add at least the last raise', () => {
    const s = run(four(), [[3, { type: 'raise', to: 300 }]]);
    const legal = legalActions(s);
    expect(legal.raise).toEqual({ min: 500, max: 5000 });
    expect(legal.call).toBe(300);
  });

  it('cannot check facing a bet, and cannot call when nothing is bet', () => {
    const facing = legalActions(four());
    expect(facing.check).toBe(false);
    expect(facing.call).toBe(100);
    expect(facing.bet).toBeNull();
    const open = legalActions(flop([1000, 1000, 1000]));
    expect(open.check).toBe(true);
    expect(open.call).toBeNull();
    expect(open.bet).toEqual({ min: 100, max: 1000 });
    expect(open.raise).toBeNull();
    expect(open.allIn).toBe(1000);
  });

  it('the big blind may check when everyone just called', () => {
    const s = run(four(), [
      [3, { type: 'call' }],
      [0, { type: 'call' }],
      [1, { type: 'call' }],
    ]);
    expect(s.toAct).toBe(2);
    expect(legalActions(s).check).toBe(true);
    const done = apply(s, 2, { type: 'check' });
    expect(done.toAct).toBe(-1);
  });
});

describe('short all-in raises', () => {
  // On the flop, seat 1 (A) acts first, then seat 2 (B), then seat 0 (C).
  it('do not reopen the betting for a player who already acted', () => {
    const s = run(flop([1000, 1000, 150]), [
      [1, { type: 'bet', to: 100 }],
      [2, { type: 'all-in' }],
      [0, { type: 'call' }],
    ]);
    expect(s.toAct).toBe(1);
    expect(legalActions(s)).toMatchObject({ raise: null, call: 50, allIn: null });
    expect(raiseBlock(s)).toBe('acted');
    expect(() => apply(s, 1, { type: 'raise', to: 400 })).toThrow(IllegalAction);
    expect(() => apply(s, 1, { type: 'all-in' })).toThrow(IllegalAction);
    expect(apply(s, 1, { type: 'call' }).toAct).toBe(-1);
  });

  it('still let a player who has not acted raise', () => {
    const s = run(flop([1000, 1000, 150]), [
      [1, { type: 'bet', to: 100 }],
      [2, { type: 'all-in' }],
    ]);
    expect(s.toAct).toBe(0);
    expect(legalActions(s).raise).toEqual({ min: 250, max: 1000 });
  });

  it('reopen the betting once they add up to a full raise', () => {
    const s = run(flop([1000, 1000, 150, 210]), [
      [1, { type: 'bet', to: 100 }],
      [2, { type: 'all-in' }],
      [3, { type: 'all-in' }],
      [0, { type: 'call' }],
    ]);
    expect(s.toAct).toBe(1);
    expect(legalActions(s).raise).toEqual({ min: 310, max: 1000 });
  });

  it('reopen the betting only for players facing a full raise since they last acted', () => {
    // Five seats, button 0: P1 acts first on the flop, then P2, P3, P4, P0.
    let s = run(flop([1000, 1000, 150, 1000, 210]), [
      [1, { type: 'bet', to: 100 }],
      [2, { type: 'all-in' }],
      [3, { type: 'call' }],
      [4, { type: 'all-in' }],
      [0, { type: 'call' }],
    ]);
    expect(s.toAct).toBe(1);
    expect(legalActions(s).raise).toEqual({ min: 310, max: 1000 });
    s = apply(s, 1, { type: 'call' });
    expect(s.toAct).toBe(3);
    expect(raiseBlock(s)).toBe('acted');
    expect(legalActions(s)).toMatchObject({ raise: null, call: 60, allIn: null });
    expect(() => apply(s, 3, { type: 'raise', to: 310 })).toThrow(IllegalAction);
    expect(apply(s, 3, { type: 'call' }).toAct).toBe(-1);
  });
});

describe('apply', () => {
  it('offers no raise when everyone else is all-in', () => {
    const s = run(startHand({ stacks: [1000, 300], button: 0, sb: 50, bb: 100 }), [
      [0, { type: 'call' }],
      [1, { type: 'all-in' }],
    ]);
    expect(s.toAct).toBe(0);
    expect(legalActions(s)).toMatchObject({ raise: null, call: 200, allIn: null });
    expect(raiseBlock(s)).toBe('alone');
    expect(() => apply(s, 0, { type: 'raise', to: 1000 })).toThrow(IllegalAction);
  });

  it('rejects a bet while facing a bet and a raise with nothing bet, even for the whole stack', () => {
    expect(() => apply(four(), 3, { type: 'bet', to: 5000 })).toThrow(IllegalAction);
    expect(() => apply(flop([1000, 1000, 1000]), 1, { type: 'raise', to: 1000 })).toThrow(IllegalAction);
  });

  it('rejects a raise below the minimum', () => {
    const s = run(four(), [[3, { type: 'raise', to: 300 }]]);
    expect(() => apply(s, 0, { type: 'raise', to: 400 })).toThrow(IllegalAction);
    expect(apply(s, 0, { type: 'raise', to: 500 }).currentBet).toBe(500);
  });

  it('rejects acting out of turn, checking facing a bet, and a bet below the big blind', () => {
    const s = four();
    expect(() => apply(s, 0, { type: 'call' })).toThrow(IllegalAction);
    expect(() => apply(s, 3, { type: 'check' })).toThrow(IllegalAction);
    expect(() => apply(flop([1000, 1000, 1000]), 1, { type: 'bet', to: 50 })).toThrow(IllegalAction);
    expect(() => apply(flop([1000, 1000, 1000]), 1, { type: 'call' })).toThrow(IllegalAction);
  });

  it('a short call becomes all-in and builds a side pot', () => {
    const s = run(flop([300, 1000, 1000]), [
      [1, { type: 'bet', to: 1000 }],
      [2, { type: 'call' }],
      [0, { type: 'call' }],
    ]);
    expect(s.allIn).toEqual([true, true, true]);
    expect(s.stacks).toEqual([0, 0, 0]);
    expect(pots(s)).toEqual([
      { amount: 900, eligible: [0, 1, 2] },
      { amount: 1400, eligible: [1, 2] },
    ]);
  });

  it('folded chips stay in the pot but the folder cannot win it', () => {
    const s = run(four(), [
      [3, { type: 'raise', to: 300 }],
      [0, { type: 'fold' }],
      [1, { type: 'fold' }],
      [2, { type: 'call' }],
    ]);
    expect(s.toAct).toBe(-1);
    expect(pots(s)).toEqual([{ amount: 650, eligible: [2, 3] }]);
  });

  it('keeps every chip on the table through a whole hand', () => {
    let s = run(startHand({ stacks: [2000, 1500, 3000], button: 0, sb: 100, bb: 200, bbAnte: 200 }), [
      [0, { type: 'raise', to: 600 }],
      [1, { type: 'all-in' }],
      [2, { type: 'call' }],
      [0, { type: 'call' }],
    ]);
    s = deal(s, 'Kd 9h 4c');
    expect(s.toAct).toBe(2);
    s = run(s, [
      [2, { type: 'bet', to: 200 }],
      [0, { type: 'call' }],
    ]);
    expect(s.toAct).toBe(-1);
    expect(sum(s.stacks) + sum(s.contributed)).toBe(6500);
  });
});

describe('deal', () => {
  it('opens the next street left of the button', () => {
    const s = run(four(), [
      [3, { type: 'call' }],
      [0, { type: 'call' }],
      [1, { type: 'call' }],
      [2, { type: 'check' }],
    ]);
    const f = deal(s, 'Kc 7d 2s');
    expect(f.street).toBe('flop');
    expect(f.board).toBe('Kc 7d 2s');
    expect(f.committed).toEqual([0, 0, 0, 0]);
    expect(f.contributed).toEqual([100, 100, 100, 100]);
    expect(f.toAct).toBe(1);
    expect(deal(apply(apply(apply(apply(f, 1, { type: 'check' }), 2, { type: 'check' }), 3, { type: 'check' }), 0, { type: 'check' }), '5h').board).toBe('Kc 7d 2s 5h');
  });

  it('refuses to deal while someone still has to act, or the wrong number of cards', () => {
    expect(() => deal(four(), 'Kc 7d 2s')).toThrow(IllegalAction);
    const s = run(four(), [
      [3, { type: 'call' }],
      [0, { type: 'call' }],
      [1, { type: 'call' }],
      [2, { type: 'check' }],
    ]);
    expect(() => deal(s, 'Kc 7d')).toThrow(IllegalAction);
  });
});
