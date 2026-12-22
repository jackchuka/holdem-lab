import type { HandScript } from '../practice/script';

export type Text = { ja: string; en: string };

export type IllustrationId =
  | 'peek-cover'
  | 'peek-corner'
  | 'protector'
  | 'peek-bad-lift'
  | 'fold-slide'
  | 'fold-bad-throw'
  | 'table-order'
  | 'table-order-preflop'
  | 'table-order-flop'
  | 'chips-one-motion'
  | 'chips-string-bet'
  | 'chips-single-big'
  | 'side-pot';

export type Block =
  | { kind: 'heading'; text: Text }
  | { kind: 'paragraph'; text: Text }
  | { kind: 'cards'; cards: string; caption?: Text }
  | { kind: 'hand-row'; name: Text; note: Text; cards: string }
  | { kind: 'illustration'; id: IllustrationId; caption: Text }
  | { kind: 'callout'; text: Text }
  | { kind: 'image'; src: Text; alt: Text; width: number; height: number };

export type Figure = Extract<Block, { kind: 'illustration' | 'image' }>;

export type Lesson = { id: string; title: Text; blocks: Block[] };

export type SectionId = 'basics' | 'tournament';
export type QuizId = 'basics' | 'tournament';

export type Section = { id: SectionId; title: Text; lessons: Lesson[] };

export type Option = { label: Text } | { illustration: IllustrationId; label: Text };

export type Question = { id: string; lesson: string } & (
  | { kind: 'choice'; prompt: Text; figure?: Figure; options: Option[]; answer: number[]; why: Text }
  | { kind: 'compare'; a: string; b: string; board?: string; why?: Text }
  | { kind: 'best-hand'; hole: string; board: string }
);

export type Quiz = { id: QuizId; title: Text; questions: Question[] };
export type Practice = { id: string; title: Text; script: HandScript };
