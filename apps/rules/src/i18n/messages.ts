import type { Locale } from '@holdem-lab/quiz';

const ja = {
  'header.settings': '設定',
  'settings.title': '設定',
  'settings.language': '言語',
  'settings.theme': 'テーマ',
  'settings.reset': '最初からやり直す',
  'theme.felt': 'フェルト',
  'theme.dark': 'ダーク',
  'theme.light': 'ライト',
  'theme.midnight': 'ミッドナイト',
  'sheet.close': '閉じる',
  'toc.title': 'はじめてのポーカー',
  'toc.subtitle': 'ホームゲームの前に、ルールをひと通り読んでおこう',
  'toc.read': '{read} / {total} 読んだ',
  'toc.next': '続きから',
  'toc.quizzes': 'クイズ',
  'toc.afterReading': '読んだあとに',
  'toc.practice': '練習ハンド',
  'reader.back': '← 目次',
  'reader.prev': '← {title}',
  'reader.next': '次：{title} →',
  'reader.nav': 'ほかのレッスン',
};

export type UiKey = keyof typeof ja;

const en: Record<UiKey, string> = {
  'header.settings': 'Settings',
  'settings.title': 'Settings',
  'settings.language': 'Language',
  'settings.theme': 'Theme',
  'settings.reset': 'Start over',
  'theme.felt': 'Felt',
  'theme.dark': 'Dark',
  'theme.light': 'Light',
  'theme.midnight': 'Midnight',
  'sheet.close': 'Close',
  'toc.title': 'Poker for beginners',
  'toc.subtitle': 'Read through the rules before your home game',
  'toc.read': '{read} / {total} read',
  'toc.next': 'Continue',
  'toc.quizzes': 'Quizzes',
  'toc.afterReading': 'After reading',
  'toc.practice': 'Practice hands',
  'reader.back': '← Contents',
  'reader.prev': '← {title}',
  'reader.next': 'Next: {title} →',
  'reader.nav': 'More lessons',
};

export const UI_MESSAGES: Record<Locale, Record<UiKey, string>> = { ja, en };
