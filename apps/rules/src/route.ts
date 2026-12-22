import * as realContent from './content';
import type { Content } from './content';
import type { QuizId, SectionId } from './content/types';

export type Route =
  | { page: 'toc' }
  | { page: 'read'; section: SectionId; lesson: string }
  | { page: 'quiz'; quiz: QuizId }
  | { page: 'practice'; practice: string };

const TOC: Route = { page: 'toc' };

export function parseRoute(hash: string, content: Content = realContent): Route {
  const parts = hash.replace(/^#\/?/, '').split('/');
  const [page, a, b] = parts;
  if (page === 'read' && parts.length === 3) {
    const section = content.SECTIONS.find((s) => s.id === a);
    if (section?.lessons.some((l) => l.id === b)) return { page: 'read', section: section.id, lesson: b };
  } else if (page === 'quiz' && parts.length === 2) {
    const quiz = content.QUIZZES.find((q) => q.id === a);
    if (quiz) return { page: 'quiz', quiz: quiz.id };
  } else if (page === 'practice' && parts.length === 2) {
    if (content.PRACTICES.some((p) => p.id === a)) return { page: 'practice', practice: a };
  }
  return TOC;
}

export function routeHash(r: Route): string {
  switch (r.page) {
    case 'toc':
      return '#/';
    case 'read':
      return `#/read/${r.section}/${r.lesson}`;
    case 'quiz':
      return `#/quiz/${r.quiz}`;
    case 'practice':
      return `#/practice/${r.practice}`;
  }
}
