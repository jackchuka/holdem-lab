import * as realContent from './content';
import type { Content } from './content';
import type { SectionId } from './content/types';

export type Score = { correct: number; total: number };
export type Progress = { read: string[]; quizzes: Record<string, Score> };

const KEY = 'holdem-lab:rules:progress';
type Storage = { getItem(k: string): string | null; setItem(k: string, v: string): void };

function browserStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function emptyProgress(): Progress {
  return { read: [], quizzes: {} };
}

const isCount = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0;

export function loadProgress(storage: Storage | null = browserStorage(), content: Content = realContent): Progress {
  const p = emptyProgress();
  try {
    const raw = JSON.parse(storage?.getItem(KEY) ?? 'null') as Record<string, unknown> | null;
    if (!raw || typeof raw !== 'object') return p;
    const lessons = new Set(content.SECTIONS.flatMap((s) => s.lessons.map((l) => l.id)));
    if (Array.isArray(raw.read)) {
      p.read = [...new Set(raw.read.filter((id): id is string => typeof id === 'string' && lessons.has(id)))];
    }
    const known = new Set([...content.QUIZZES.map((q) => q.id as string), ...content.PRACTICES.map((x) => x.id)]);
    if (raw.quizzes && typeof raw.quizzes === 'object') {
      for (const [id, v] of Object.entries(raw.quizzes)) {
        const s = v as Partial<Score> | null;
        if (known.has(id) && s && isCount(s.correct) && isCount(s.total) && s.correct <= s.total) {
          p.quizzes[id] = { correct: s.correct, total: s.total };
        }
      }
    }
  } catch {
    return emptyProgress();
  }
  return p;
}

export function saveProgress(p: Progress, storage: Storage | null = browserStorage()): void {
  try {
    storage?.setItem(KEY, JSON.stringify(p));
  } catch {
    return;
  }
}

export function markRead(p: Progress, lessonId: string): Progress {
  return p.read.includes(lessonId) ? p : { ...p, read: [...p.read, lessonId] };
}

export function recordQuiz(p: Progress, id: string, correct: number, total: number): Progress {
  return { ...p, quizzes: { ...p.quizzes, [id]: { correct, total } } };
}

export function nextLesson(p: Progress, content: Content = realContent): { section: SectionId; lesson: string } | undefined {
  for (const s of content.SECTIONS) {
    const l = s.lessons.find((x) => !p.read.includes(x.id));
    if (l) return { section: s.id, lesson: l.id };
  }
  return undefined;
}
