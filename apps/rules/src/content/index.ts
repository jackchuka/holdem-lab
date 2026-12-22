import { BASICS } from './lessons/basics';
import type { Lesson, Practice, Quiz, Section } from './types';

export const SECTIONS: Section[] = [
  { id: 'basics', title: { ja: '基本のルール', en: 'The Basics' }, lessons: BASICS },
  { id: 'tournament', title: { ja: 'トーナメント', en: 'Tournaments' }, lessons: [] },
];

export const QUIZZES: Quiz[] = [];

export const PRACTICES: Practice[] = [];

export function lessonById(id: string): { section: Section; lesson: Lesson } | undefined {
  for (const section of SECTIONS) {
    const lesson = section.lessons.find((l) => l.id === id);
    if (lesson) return { section, lesson };
  }
  return undefined;
}

export type Content = { SECTIONS: Section[]; QUIZZES: Quiz[]; PRACTICES: Practice[] };
