import { Blob as NodeBlob } from 'node:buffer';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

const KEY = 'holdem-lab:clock:settings';

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(KEY, JSON.stringify({ locale: 'ja' }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('App', () => {
  it('shows the header with a settings button', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Clock' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '設定' })).toBeTruthy();
  });

  it('applies and keeps the chosen theme', () => {
    const first = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '設定' }));
    fireEvent.click(screen.getByRole('button', { name: 'ライト' }));
    expect(document.documentElement.dataset.theme).toBe('light');
    first.unmount();
    document.documentElement.dataset.theme = 'felt';
    render(<App />);
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('saves the sound setting', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '設定' }));
    fireEvent.click(screen.getByRole('button', { name: 'オフ' }));
    expect(JSON.parse(localStorage.getItem(KEY)!).sound).toBe(false);
  });

  it('numbers the updates from #1 again after a reset', async () => {
    // jsdom's Blob has no stream(), which the share codec needs
    vi.stubGlobal('Blob', NodeBlob);
    const btn = (name: string) => screen.getByRole('button', { name });
    const revision = () => screen.getAllByText(/^更新 #\d+$/)[0].textContent;
    const start = async () => {
      fireEvent.click(btn('既定のストラクチャーを使う'));
      fireEvent.click(btn('この内容で始める'));
      fireEvent.click(btn('開始'));
      await act(async () => {});
      await vi.waitFor(() => expect(revision()).toBe('更新 #2'));
    };
    render(<App />);
    await start();
    fireEvent.click(btn('一時停止'));
    await vi.waitFor(() => expect(revision()).toBe('更新 #3'));
    fireEvent.click(btn('メニュー'));
    fireEvent.click(btn('リセット'));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'OK' }));
    await start();
  });
});
