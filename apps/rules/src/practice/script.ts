import type { Text } from '../content/types';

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
