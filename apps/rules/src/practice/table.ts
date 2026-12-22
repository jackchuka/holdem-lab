import { parseCards } from '@holdem-lab/engine';
import type { Action } from './script';

export type Street = 'preflop' | 'flop' | 'turn' | 'river';

// `committed` is this street, `contributed` the whole hand (antes included), `antes` the ante part of it.
// `toAct` is -1 when the betting round is over. `facedAt` is the bet each seat had matched or made when it last acted this street.
export type TableState = {
  stacks: number[];
  committed: number[];
  contributed: number[];
  antes: number[];
  folded: boolean[];
  allIn: boolean[];
  acted: boolean[];
  toAct: number;
  street: Street;
  currentBet: number;
  lastRaise: number;
  facedAt: number[];
  board: string;
  button: number;
  bb: number;
};

export type Legal = {
  fold: boolean;
  check: boolean;
  call: number | null;
  bet: { min: number; max: number } | null;
  raise: { min: number; max: number } | null;
  allIn: number | null;
};

export type RaiseBlock = 'acted' | 'alone' | 'short';

export type Pot = { amount: number; eligible: number[] };

export class IllegalAction extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'IllegalAction';
  }
}

const NEXT: Record<Street, Street | null> = { preflop: 'flop', flop: 'turn', turn: 'river', river: null };
const DEAL_SIZE: Record<Street, number> = { preflop: 0, flop: 3, turn: 1, river: 1 };

const seats = (s: TableState) => s.stacks.map((_, i) => i);
const canAct = (s: TableState, i: number) => !s.folded[i] && !s.allIn[i];
export const live = (s: TableState) => seats(s).filter((i) => !s.folded[i]);

function after(s: TableState, from: number): number[] {
  const n = s.stacks.length;
  return Array.from({ length: n }, (_, k) => (from + 1 + k) % n);
}

function put(s: TableState, seat: number, amount: number): void {
  const paid = Math.min(amount, s.stacks[seat]);
  s.stacks[seat] -= paid;
  s.committed[seat] += paid;
  s.contributed[seat] += paid;
  if (s.stacks[seat] === 0) s.allIn[seat] = true;
}

function clone(s: TableState): TableState {
  return {
    ...s,
    stacks: [...s.stacks],
    committed: [...s.committed],
    contributed: [...s.contributed],
    antes: [...s.antes],
    folded: [...s.folded],
    allIn: [...s.allIn],
    acted: [...s.acted],
    facedAt: [...s.facedAt],
  };
}

// Nobody acts when one player is left, or when no one else could still answer a bet.
function nextToAct(s: TableState, from: number): number {
  if (live(s).length < 2) return -1;
  const open = seats(s).filter((i) => canAct(s, i));
  const owes = (i: number) => !s.acted[i] || s.committed[i] < s.currentBet;
  const next = after(s, from).find((i) => canAct(s, i) && owes(i));
  if (next === undefined) return -1;
  if (open.length === 1 && s.committed[next] >= s.currentBet) return -1;
  return next;
}

export function startHand({ stacks, button, sb, bb, bbAnte = 0 }: { stacks: number[]; button: number; sb: number; bb: number; bbAnte?: number }): TableState {
  const n = stacks.length;
  const s: TableState = {
    stacks: [...stacks],
    committed: stacks.map(() => 0),
    contributed: stacks.map(() => 0),
    antes: stacks.map(() => 0),
    folded: stacks.map(() => false),
    allIn: stacks.map(() => false),
    acted: stacks.map(() => false),
    toAct: -1,
    street: 'preflop',
    currentBet: bb,
    lastRaise: bb,
    facedAt: stacks.map(() => 0),
    board: '',
    button,
    bb,
  };
  const sbSeat = n === 2 ? button : (button + 1) % n;
  const bbSeat = (sbSeat + 1) % n;
  put(s, sbSeat, sb);
  put(s, bbSeat, bb);
  // The ante is paid after the blind and counted apart from it, so it never raises the bet to call.
  const ante = Math.min(bbAnte, s.stacks[bbSeat]);
  s.stacks[bbSeat] -= ante;
  s.contributed[bbSeat] += ante;
  s.antes[bbSeat] = ante;
  if (s.stacks[bbSeat] === 0) s.allIn[bbSeat] = true;
  s.toAct = nextToAct(s, bbSeat);
  return s;
}

export const minRaiseTo = (s: TableState) => s.currentBet + Math.max(s.lastRaise, s.bb);

// Why the player to act may not put in more than a call, if they may not.
// TDA Rule 43: a player who already acted may raise again only when facing at least a full raise since then.
export function raiseBlock(s: TableState): RaiseBlock | null {
  const i = s.toAct;
  if (!seats(s).some((j) => j !== i && canAct(s, j))) return 'alone';
  if (s.acted[i] && s.currentBet - s.facedAt[i] < Math.max(s.lastRaise, s.bb)) return 'acted';
  const max = s.committed[i] + s.stacks[i];
  return max < (s.currentBet === 0 ? s.bb : minRaiseTo(s)) ? 'short' : null;
}

export function legalActions(s: TableState): Legal {
  const i = s.toAct;
  const stack = s.stacks[i];
  const max = s.committed[i] + stack;
  const owed = s.currentBet - s.committed[i];
  const block = raiseBlock(s);
  const open = block === null;
  return {
    fold: true,
    check: owed <= 0,
    call: owed > 0 ? Math.min(owed, stack) : null,
    bet: s.currentBet === 0 && open ? { min: s.bb, max } : null,
    raise: s.currentBet > 0 && open ? { min: minRaiseTo(s), max } : null,
    allIn: max <= s.currentBet || open || block === 'short' ? stack : null,
  };
}

// The putting-in shared by bet, raise and all-in: `to` is this street's total for the seat.
function raiseTo(s: TableState, seat: number, to: number): void {
  const increase = to - s.currentBet;
  put(s, seat, to - s.committed[seat]);
  if (increase <= 0) return;
  // A full bet or raise reopens the betting for everyone. A short all-in raise leaves `lastRaise` alone, so the
  // minimum raise stays based on the last full one, and `raiseBlock` decides per seat whether it reopened.
  if (s.currentBet === 0 || increase >= Math.max(s.lastRaise, s.bb)) {
    s.lastRaise = increase;
    for (const i of seats(s)) if (i !== seat) s.acted[i] = false;
  }
  s.currentBet = to;
}

export function apply(state: TableState, seat: number, a: Action): TableState {
  if (seat !== state.toAct) throw new IllegalAction(`seat ${seat} acted out of turn`);
  const legal = legalActions(state);
  const s = clone(state);
  const max = s.committed[seat] + s.stacks[seat];
  switch (a.type) {
    case 'fold':
      s.folded[seat] = true;
      break;
    case 'check':
      if (!legal.check) throw new IllegalAction('cannot check facing a bet');
      break;
    case 'call':
      if (legal.call === null) throw new IllegalAction('nothing to call');
      put(s, seat, legal.call);
      break;
    case 'bet':
    case 'raise': {
      if (a.type === 'bet' && s.currentBet > 0) throw new IllegalAction('cannot bet facing a bet; raise instead');
      if (a.type === 'raise' && s.currentBet === 0) throw new IllegalAction('nothing to raise; bet instead');
      const range = a.type === 'bet' ? legal.bet : legal.raise;
      const block = raiseBlock(state);
      if (block === 'acted' || block === 'alone') throw new IllegalAction(`cannot ${a.type} now (${block})`);
      if (a.to === max && a.to > s.currentBet) raiseTo(s, seat, a.to);
      else if (!range) throw new IllegalAction(`cannot ${a.type} now`);
      else if (a.to < range.min || a.to > range.max) throw new IllegalAction(`${a.type} to ${a.to} is outside ${range.min}-${range.max}`);
      else raiseTo(s, seat, a.to);
      break;
    }
    case 'all-in':
      if (legal.allIn === null) throw new IllegalAction('an all-in here would be a raise, which is not allowed');
      if (max > s.currentBet) raiseTo(s, seat, max);
      else put(s, seat, s.stacks[seat]);
      break;
  }
  s.acted[seat] = true;
  s.facedAt[seat] = s.currentBet;
  s.toAct = nextToAct(s, seat);
  return s;
}

export function isHandOver(s: TableState): boolean {
  return s.toAct === -1 && (live(s).length < 2 || s.street === 'river');
}

export function deal(state: TableState, cards: string): TableState {
  if (state.toAct !== -1) throw new IllegalAction('betting is not over');
  const street = NEXT[state.street];
  if (!street || live(state).length < 2) throw new IllegalAction('no more cards to deal');
  if (parseCards(cards).length !== DEAL_SIZE[street]) throw new IllegalAction(`the ${street} is ${DEAL_SIZE[street]} card(s)`);
  const s = clone(state);
  s.street = street;
  s.board = s.board ? `${s.board} ${cards}` : cards;
  s.committed = s.committed.map(() => 0);
  s.acted = s.acted.map(() => false);
  s.currentBet = 0;
  s.lastRaise = 0;
  s.facedAt = s.facedAt.map(() => 0);
  s.toAct = nextToAct(s, s.button);
  return s;
}

// Layers the pot at each all-in amount. Antes are dead money, so they all go to the first pot.
export function pots(s: TableState): Pot[] {
  const paid = seats(s).map((i) => s.contributed[i] - s.antes[i]);
  const top = Math.max(0, ...paid);
  const caps = [...new Set([...live(s).filter((i) => s.allIn[i]).map((i) => paid[i]), top])].filter((c) => c > 0).sort((a, b) => a - b);
  const result: Pot[] = [];
  let prev = 0;
  for (const cap of caps.length ? caps : [0]) {
    const amount = paid.reduce((sum, c) => sum + Math.min(c, cap) - Math.min(c, prev), 0);
    const eligible = live(s).filter((i) => !s.allIn[i] || paid[i] >= cap);
    const last = result[result.length - 1];
    if (last && last.eligible.join() === eligible.join()) last.amount += amount;
    else result.push({ amount, eligible });
    prev = cap;
  }
  result[0].amount += s.antes.reduce((a, b) => a + b, 0);
  return result.filter((p, i) => i === 0 || p.amount > 0);
}
