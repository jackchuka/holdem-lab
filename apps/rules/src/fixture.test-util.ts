import type { Content } from './content';
import type { Practice } from './content/types';

const t = (s: string) => ({ ja: s, en: s });

export const fixture: Content = {
  SECTIONS: [
    {
      id: 'basics',
      title: t('b'),
      lessons: [
        {
          id: 'hand-rankings',
          title: t('h'),
          blocks: [
            { kind: 'heading', text: t('Heading') },
            { kind: 'paragraph', text: t('Paragraph') },
            { kind: 'cards', cards: 'AhKh', caption: t('Caption') },
            { kind: 'hand-row', name: t('Flush'), note: t('Five suited'), cards: 'AsKsQs' },
            { kind: 'illustration', id: 'peek-cover', caption: t('Illustration caption') },
            { kind: 'callout', text: t('Callout') },
          ],
        },
        { id: 'betting', title: t('b'), blocks: [] },
      ],
    },
    { id: 'tournament', title: t('t'), lessons: [{ id: 'blinds', title: t('b'), blocks: [] }] },
  ],
  QUIZZES: [{ id: 'basics', title: t('q'), questions: [] }],
  PRACTICES: [{ id: 'first-hand', title: t('p'), script: {} } as unknown as Practice],
};
