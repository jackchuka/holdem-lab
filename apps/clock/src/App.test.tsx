import { Blob as NodeBlob } from 'node:buffer';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { newClock, resume } from './clock';
import { encodeShare } from './share';
import { SAMPLE_STRUCTURE } from './structure';

const KEY = 'holdem-lab:clock:settings';

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(KEY, JSON.stringify({ locale: 'ja' }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  history.replaceState(null, '', location.pathname);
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

  describe('taking over as organizer', () => {
    const openShared = async () => {
      // jsdom's Blob has no stream(), which the share codec needs
      vi.stubGlobal('Blob', NodeBlob);
      const clock = { ...resume(newClock(SAMPLE_STRUCTURE), Date.now() - 60_000), revision: 4 };
      location.hash = await encodeShare(clock, { entries: 10, eliminated: 2 });
      render(<App />);
      await screen.findByText(/更新 #4 ·/);
    };
    const takeOver = async () => {
      fireEvent.click(screen.getByRole('button', { name: '設定' }));
      fireEvent.click(screen.getByRole('button', { name: '運営として引き継ぐ' }));
    };

    it('turns this device into the organizer with everything from the QR', async () => {
      await openShared();
      await takeOver();
      fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'OK' }));
      expect(await screen.findByRole('button', { name: '一時停止' })).toBeTruthy();
      expect(screen.getByText('残り 8 / 10 人')).toBeTruthy();
      expect(location.hash).toBe('');
      const saved = JSON.parse(localStorage.getItem('holdem-lab:clock:state')!);
      expect(saved.clock.revision).toBe(4);
      expect(saved.players).toEqual({ entries: 10, eliminated: 2 });
    });

    it('warns before replacing a tournament already on this device', async () => {
      localStorage.setItem('holdem-lab:clock:state', JSON.stringify({ clock: newClock(SAMPLE_STRUCTURE) }));
      await openShared();
      await takeOver();
      expect(screen.getByText(/上書き/)).toBeTruthy();
    });

    it('is not offered on the organizer screen', () => {
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: '設定' }));
      expect(screen.queryByRole('button', { name: '運営として引き継ぐ' })).toBeNull();
    });
  });
});
