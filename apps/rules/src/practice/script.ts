import { compareHands, evaluate, parseCards } from '@holdem-lab/engine';
import type { Text } from '../content/types';
import { apply, deal, isHandOver, legalActions, live, pots, startHand, type Legal, type TableState } from './table';

export type Action =
  | { type: 'fold' }
  | { type: 'check' }
  | { type: 'call' }
  | { type: 'bet' | 'raise'; to: number }
  | { type: 'all-in' };

export type ScriptEvent =
  | { kind: 'act'; seat: number; action: Action; note?: Text }
  | { kind: 'deal'; cards: string }
  | { kind: 'say'; text: Text };

export type HandScript = {
  seats: { name: Text; stack: number }[];
  hero: number;
  button: number;
  sb: number;
  bb: number;
  bbAnte?: number;
  holes: (string | null)[];
  events: ScriptEvent[];
};

export type Award = { amount: number; eligible: number[]; winners: number[] };

// `shown` lists the seats that turn their cards up; `ranks` holds their engine hand ranks.
export type Showdown = { awards: Award[]; shown: number[]; ranks: (number | null)[]; stacks: number[] };

// `legal` and `next` are set when the hero is about to act: what the rules allow and what the script plays.
export type Frame = { state: TableState; event?: ScriptEvent; legal?: Legal; next?: Action; showdown?: Showdown };

function settle(script: HandScript, s: TableState): Showdown {
  const alive = live(s);
  const shown = alive.length > 1 ? alive : [];
  const ranks = s.stacks.map((_, i) => {
    if (!shown.includes(i)) return null;
    const hole = script.holes[i];
    if (!hole) throw new Error(`seat ${i} reaches showdown with no hole cards`);
    return evaluate(parseCards(`${hole} ${s.board}`));
  });
  if (shown.length > 0 && parseCards(s.board).length !== 5) throw new Error('showdown before the river');
  const stacks = [...s.stacks];
  const n = stacks.length;
  // Odd chips go to the winner closest to the button's left, the usual house rule.
  const order = (i: number) => (i - s.button - 1 + n) % n;
  const awards = pots(s).map(({ amount, eligible }) => {
    const best = eligible.reduce((b, i) => (b === -1 || compareHands(ranks[i] ?? 0, ranks[b] ?? 0) > 0 ? i : b), -1);
    const winners = shown.length === 0 ? eligible : eligible.filter((i) => compareHands(ranks[i]!, ranks[best]!) === 0);
    const share = Math.floor(amount / winners.length);
    [...winners].sort((a, b) => order(a) - order(b)).forEach((w, k) => {
      stacks[w] += share + (k < amount - share * winners.length ? 1 : 0);
    });
    return { amount, eligible, winners };
  });
  return { awards, shown, ranks, stacks };
}

export function replay(script: HandScript): Frame[] {
  let state = startHand({ stacks: script.seats.map((x) => x.stack), button: script.button, sb: script.sb, bb: script.bb, bbAnte: script.bbAnte });
  const frames: Frame[] = [{ state }];
  for (const event of script.events) {
    const frame = frames[frames.length - 1];
    if (event.kind === 'act' && event.seat === script.hero && state.toAct === script.hero) {
      frame.legal = legalActions(state);
      frame.next = event.action;
    }
    if (event.kind === 'act') state = apply(state, event.seat, event.action);
    else if (event.kind === 'deal') state = deal(state, event.cards);
    frames.push({ state, event });
  }
  if (!isHandOver(state)) throw new Error('the hand is not over when the script ends');
  frames[frames.length - 1].showdown = settle(script, state);
  return frames;
}
