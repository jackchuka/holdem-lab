import { describe, expect, it } from 'vitest';
import { loadSettings, saveSettings, type Settings } from './settings';

const KEY = 'holdem-lab:rules:settings';
const memory = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
};

describe('settings', () => {
  it('round-trips through storage', () => {
    const s = memory();
    const sample: Settings = { theme: 'dark', locale: 'en' };
    saveSettings(sample, s);
    expect(loadSettings(s)).toEqual(sample);
  });

  it('defaults to felt and the browser language', () => {
    expect(loadSettings(memory())).toEqual({ theme: 'felt', locale: expect.stringMatching(/^(ja|en)$/) });
  });

  it('drops an unknown theme and keeps the good locale', () => {
    const s = memory();
    s.setItem(KEY, '{"theme":"neon","locale":"en"}');
    expect(loadSettings(s)).toEqual({ theme: 'felt', locale: 'en' });
  });

  it('survives broken JSON, missing storage and storage that throws', () => {
    const s = memory();
    s.setItem(KEY, '{not json');
    expect(loadSettings(s).theme).toBe('felt');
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
    expect(() => saveSettings({ theme: 'dark', locale: 'ja' }, throwing)).not.toThrow();
  });
});
