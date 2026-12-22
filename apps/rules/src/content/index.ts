import { BASICS } from './lessons/basics';
import { TOURNAMENT } from './lessons/tournament';
import { BASICS_QUIZ } from './quizzes/basics';
import { TOURNAMENT_QUIZ } from './quizzes/tournament';
import type { Lesson, Practice, Quiz, Section } from './types';

export const SECTIONS: Section[] = [
  { id: 'basics', title: { ja: '基本ルール', en: 'The Basics' }, lessons: BASICS },
  { id: 'tournament', title: { ja: 'トーナメント', en: 'Tournaments' }, lessons: TOURNAMENT },
];

export const QUIZZES: Quiz[] = [BASICS_QUIZ, TOURNAMENT_QUIZ];

export const PRACTICES: Practice[] = [];

export function lessonById(id: string): { section: Section; lesson: Lesson } | undefined {
  for (const section of SECTIONS) {
    const lesson = section.lessons.find((l) => l.id === id);
    if (lesson) return { section, lesson };
  }
  return undefined;
}

export type Content = { SECTIONS: Section[]; QUIZZES: Quiz[]; PRACTICES: Practice[] };
