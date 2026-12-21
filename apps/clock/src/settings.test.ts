import { describe, expect, it } from 'vitest';
import { loadSettings, saveSettings, type Settings } from './settings';

const KEY = 'holdem-lab:clock:settings';
const memory = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
};

describe('settings', () => {
  it('defaults to the felt theme with sound on', () => {
    const s = loadSettings(memory());
    expect(s.theme).toBe('felt');
    expect(s.sound).toBe(true);
    expect(['ja', 'en']).toContain(s.locale);
  });

  it('round-trips through storage', () => {
    const s = memory();
    const sample: Settings = { theme: 'dark', locale: 'en', sound: false };
    saveSettings(sample, s);
    expect(loadSettings(s)).toEqual(sample);
  });

  it('uses the default for each bad or unknown value and keeps the good ones', () => {
    const s = memory();
    s.setItem(KEY, '{"theme":"neon","sound":"yes","locale":"en"}');
    expect(loadSettings(s)).toEqual({ theme: 'felt', sound: true, locale: 'en' });
  });

  it('survives broken JSON, missing storage and storage that throws', () => {
    const s = memory();
    s.setItem(KEY, '{not json');
    expect(loadSettings(s).sound).toBe(true);
    expect(loadSettings(null).theme).toBe('felt');
    const throwing = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(loadSettings(throwing).theme).toBe('felt');
    expect(() => saveSettings({ theme: 'dark', locale: 'ja', sound: false }, throwing)).not.toThrow();
  });
});
