import { parseCards } from '@holdem-lab/engine';
import type { Practice, Question, Quiz, Section } from './types';

type Lookup = (lessonId: string) => unknown;

function isText(v: object): boolean {
  return 'ja' in v || 'en' in v;
}

export function textProblems(data: unknown, path = '$'): string[] {
  if (Array.isArray(data)) return data.flatMap((v, i) => textProblems(v, `${path}[${i}]`));
  if (data === null || typeof data !== 'object') return [];
  if (isText(data)) {
    const t = data as Record<string, unknown>;
    return (['ja', 'en'] as const)
      .filter((k) => typeof t[k] !== 'string' || t[k].trim() === '')
      .map((k) => `${path}.${k} is empty`);
  }
  return Object.entries(data).flatMap(([k, v]) => textProblems(v, `${path}.${k}`));
}

export function duplicates(ids: string[]): string[] {
  return ids.filter((id, i) => ids.indexOf(id) !== i);
}

export function idProblems(sections: Section[], quizzes: Quiz[], practices: Practice[]): string[] {
  const groups: [string, string[]][] = [
    ['lesson', sections.flatMap((s) => s.lessons.map((l) => l.id))],
    ['question', quizzes.flatMap((q) => q.questions.map((x) => x.id))],
    ['practice', practices.map((p) => p.id)],
  ];
  // Quizzes and practice hands keep their scores under one map in progress, keyed by id.
  const quizIds = new Set<string>(quizzes.map((q) => q.id));
  const shared = practices.filter((p) => quizIds.has(p.id)).map((p) => `duplicate quiz or practice id: ${p.id}`);
  return [...groups.flatMap(([name, ids]) => duplicates(ids).map((id) => `duplicate ${name} id: ${id}`)), ...shared];
}

export function lessonRefProblems(quizzes: Quiz[], lessonById: Lookup): string[] {
  return quizzes.flatMap((quiz) =>
    quiz.questions
      .filter((q) => lessonById(q.lesson) === undefined)
      .map((q) => `question ${q.id} points at unknown lesson ${q.lesson}`),
  );
}

export function cardGroupProblems(label: string, ...groups: (string | undefined)[]): string[] {
  const seen = new Set<number>();
  const problems: string[] = [];
  for (const g of groups) {
    if (g === undefined) continue;
    let cards: number[];
    try {
      cards = parseCards(g);
    } catch {
      problems.push(`${label}: cannot parse "${g}"`);
      continue;
    }
    for (const c of cards) {
      if (seen.has(c)) problems.push(`${label}: duplicate card in "${g}"`);
      seen.add(c);
    }
  }
  return problems;
}

export function questionCardProblems(q: Question): string[] {
  const label = `question ${q.id}`;
  if (q.kind === 'compare') return cardGroupProblems(label, q.a, q.b, q.board);
  if (q.kind === 'best-hand') return cardGroupProblems(label, q.hole, q.board);
  return [];
}

export function cardProblems(sections: Section[], quizzes: Quiz[], practices: Practice[]): string[] {
  const blocks = sections.flatMap((s) =>
    s.lessons.flatMap((l) =>
      l.blocks.flatMap((b) =>
        b.kind === 'cards' || b.kind === 'hand-row' ? cardGroupProblems(`lesson ${l.id} ${b.kind}`, b.cards) : [],
      ),
    ),
  );
  const questions = quizzes.flatMap((q) => q.questions.flatMap(questionCardProblems));
  const scripts = practices.flatMap((p) =>
    cardGroupProblems(
      `practice ${p.id}`,
      ...p.script.holes.map((h) => h ?? undefined),
      ...p.script.events.flatMap((e) => (e.kind === 'deal' ? [e.cards] : [])),
    ),
  );
  return [...blocks, ...questions, ...scripts];
}

export function choiceProblems(quizzes: Quiz[]): string[] {
  return quizzes.flatMap((quiz) =>
    quiz.questions.flatMap((q) => {
      if (q.kind !== 'choice') return [];
      if (q.answer.length === 0) return [`question ${q.id} has no answer`];
      return q.answer
        .filter((a) => !Number.isInteger(a) || a < 0 || a >= q.options.length)
        .map((a) => `question ${q.id} answer ${a} is out of range`);
    }),
  );
}

export function imageSources(sections: Section[], quizzes: Quiz[]): string[] {
  const blocks = [
    ...sections.flatMap((s) => s.lessons.flatMap((l) => l.blocks)),
    ...quizzes.flatMap((q) => q.questions.flatMap((x) => (x.kind === 'choice' && x.figure ? [x.figure] : []))),
  ];
  return blocks.flatMap((b) => (b.kind === 'image' ? [b.src.ja, b.src.en] : []));
}

export function uncoveredLessons(sections: Section[], quizzes: Quiz[]): string[] {
  const covered = new Set(quizzes.flatMap((q) => q.questions.map((x) => x.lesson)));
  return sections.flatMap((s) => s.lessons.map((l) => l.id)).filter((id) => !covered.has(id));
}
