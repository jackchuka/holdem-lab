import { Blob as NodeBlob } from 'node:buffer';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { newClock, resume, type ClockState } from '../clock';
import { encodeShare } from '../share';
import { SAMPLE_STRUCTURE } from '../structure';
import { ClockFace } from './ClockFace';
import { Participant } from './Participant';

const T0 = new Date('2026-12-22T12:00:00').getTime();
const MIN = 60_000;

const running = (elapsedMs = 0, revision = 1): ClockState => ({
  ...resume({ ...newClock(SAMPLE_STRUCTURE), revision }, T0),
  elapsedMs,
  revision,
});

async function open(state: ClockState) {
  const token = await encodeShare(state);
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] });
  vi.setSystemTime(T0);
  render(<Participant token={`#${token}`} />);
  await vi.waitFor(() => expect(document.querySelector('.face')).not.toBeNull());
  return token;
}

const tick = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

beforeEach(() => {
  // jsdom's Blob has no stream(), which the share codec needs
  vi.stubGlobal('Blob', NodeBlob);
  localStorage.clear();
  localStorage.setItem('holdem-lab:clock:settings', JSON.stringify({ locale: 'ja' }));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  location.hash = '';
});

describe('Participant', () => {
  it('lists every item with its start time', async () => {
    await open(running(20 * MIN))
    act(() => screen.getByRole('button', { name: 'ストラクチャー' }).click())
    const rows = screen.getByRole('dialog').querySelectorAll('tbody tr')
    expect([...rows].map((r) => r.children[1].textContent)).toEqual(['11:40', '11:55', '12:10', '12:20'])
    expect(rows[1].getAttribute('aria-current')).toBe('step')
  })

  it('shows a running clock', async () => {
    await open(running());
    expect(screen.getByText('LEVEL 1')).toBeTruthy();
    expect(screen.getByText('15:00')).toBeTruthy();
    expect(screen.getByText('100 / 200')).toBeTruthy();
    expect(screen.getByText('アンティ 200')).toBeTruthy();
    expect(screen.getByText(/更新 #1/)).toBeTruthy();
    expect(screen.getByText(/12:00 に読み取り/)).toBeTruthy();
    expect(screen.getByText('運営が休憩を延長したら、QR を読み直してください')).toBeTruthy();
  });

  it('says the clock has not started yet instead of paused', async () => {
    await open({ ...newClock(SAMPLE_STRUCTURE), anchorAt: T0 });
    expect(screen.getByText('開始前')).toBeTruthy();
    expect(screen.queryByText('一時停止中')).toBeNull();
  });

  it('counts down as time passes', async () => {
    await open(running());
    await tick(61_000);
    expect(screen.getByText('13:59')).toBeTruthy();
  });

  it('stays put when paused', async () => {
    await open({ ...running(5 * MIN), running: false });
    expect(screen.getByText('10:00')).toBeTruthy();
    expect(screen.getByText('一時停止中')).toBeTruthy();
    await tick(120_000);
    expect(screen.getByText('10:00')).toBeTruthy();
  });

  it('shows the break and the level after it', async () => {
    await open({ ...running(31 * MIN), running: false });
    expect(screen.getByText('休憩')).toBeTruthy();
    expect(screen.getByText('9:00')).toBeTruthy();
    expect(screen.getByText(/休憩明け/)).toBeTruthy();
    expect(screen.getByText('300 / 600')).toBeTruthy();
  });

  it('asks to rescan on a broken token', async () => {
    render(<Participant token="#v1.broken" />);
    // Decoding runs a real decompression stream, so the rejection can take a moment to arrive.
    expect(await screen.findByText('QR を読み直してください')).toBeTruthy();
  });

  it('shows the right level right after the page becomes visible again', async () => {
    await open(running());
    expect(screen.getByText('LEVEL 1')).toBeTruthy();
    act(() => {
      vi.setSystemTime(T0 + 20 * MIN);
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(screen.getByText('LEVEL 2')).toBeTruthy();
  });

  it('is shown by App when the URL has a hash', async () => {
    const token = await encodeShare(running());
    location.hash = token;
    render(<App />);
    expect(await screen.findByText('LEVEL 1')).toBeTruthy();
  });
});

describe('ClockFace players row', () => {
  it('shows remaining, total and average', () => {
    render(<ClockFace clock={running()} now={T0} size="phone" players={{ entries: 15, eliminated: 3 }} />);
    expect(screen.getByText('残り 12 / 15 人')).toBeTruthy();
    expect(screen.getByText('合計 300,000')).toBeTruthy();
    expect(screen.getByText('平均 25,000')).toBeTruthy();
  });

  it('hides the row without entries', () => {
    render(<ClockFace clock={running()} now={T0} size="phone" players={{ entries: 0, eliminated: 0 }} />);
    expect(screen.queryByText(/残り .* 人/)).toBeNull();
  });
});
