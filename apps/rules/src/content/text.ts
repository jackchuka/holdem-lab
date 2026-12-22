import type { Locale } from '@holdem-lab/quiz';
import type { Text } from './types';

export const tx = (text: Text, locale: Locale): string => text[locale];
