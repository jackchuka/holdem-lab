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
};

export const UI_MESSAGES: Record<Locale, Record<UiKey, string>> = { ja, en };
