import type { Content } from './content';
import type { Practice } from './content/types';

const t = (s: string) => ({ ja: s, en: s });

export const fixture: Content = {
  SECTIONS: [
    {
      id: 'basics',
      title: t('b'),
      lessons: [
        { id: 'hand-rankings', title: t('h'), blocks: [] },
        { id: 'betting', title: t('b'), blocks: [] },
      ],
    },
    { id: 'tournament', title: t('t'), lessons: [{ id: 'blinds', title: t('b'), blocks: [] }] },
  ],
  QUIZZES: [{ id: 'basics', title: t('q'), questions: [] }],
  PRACTICES: [{ id: 'first-hand', title: t('p'), script: {} } as unknown as Practice],
};
