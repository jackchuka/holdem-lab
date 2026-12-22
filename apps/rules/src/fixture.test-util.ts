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
            { kind: 'image', src: { ja: 'shot-ja.png', en: 'shot-en.png' }, alt: { ja: 'スクショ', en: 'Screenshot' }, width: 4, height: 3 },
          ],
        },
        { id: 'betting', title: t('b'), blocks: [] },
      ],
    },
    { id: 'tournament', title: t('t'), lessons: [{ id: 'blinds', title: t('b'), blocks: [] }] },
  ],
  QUIZZES: [
    {
      id: 'basics',
      title: t('q'),
      questions: [
        { id: 'q-compare', lesson: 'hand-rankings', kind: 'compare', a: 'Ah Ad As 2c 5s', b: 'Kc Kd Qs Qh 3c' },
        {
          id: 'q-illus',
          lesson: 'betting',
          kind: 'choice',
          prompt: t('Which is right?'),
          figure: { kind: 'image', src: { ja: 'q-ja.png', en: 'q-en.png' }, alt: { ja: '問題の図', en: 'Question figure' }, width: 4, height: 3 },
          options: [
            { illustration: 'peek-cover', label: t('Covered') },
            { illustration: 'peek-bad-lift', label: t('Lifted') },
          ],
          answer: [0],
          why: t('Cover the cards.'),
        },
        {
          id: 'q-multi',
          lesson: 'hand-rankings',
          kind: 'choice',
          prompt: t('Pick both'),
          options: [{ label: t('One') }, { label: t('Two') }, { label: t('Three') }],
          answer: [0, 2],
          why: t('One and Three.'),
        },
        { id: 'q-best', lesson: 'hand-rankings', kind: 'best-hand', hole: '2c 3d', board: 'Ah Kh Qh Jh Th' },
      ],
    },
  ],
  PRACTICES: [{ id: 'first-hand', title: t('p'), script: {} } as unknown as Practice],
};
