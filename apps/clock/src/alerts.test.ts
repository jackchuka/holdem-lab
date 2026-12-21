import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useChime, useWakeLock } from './alerts';

const started = vi.fn();

class FakeAudioContext {
  currentTime = 0;
  destination = {};
  resume = vi.fn(() => Promise.resolve());
  createGain() {
    return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} };
  }
  createOscillator() {
    return { frequency: { value: 0 }, connect() {}, start: started, stop() {} };
  }
}

beforeEach(() => {
  started.mockClear();
  vi.stubGlobal('AudioContext', FakeAudioContext);
});
afterEach(() => vi.unstubAllGlobals());

describe('useChime', () => {
  it('stays silent on the first render and chimes when the index changes', () => {
    const { rerender } = renderHook(({ i }) => useChime(i, true), { initialProps: { i: 0 } });
    expect(started).not.toHaveBeenCalled();
    rerender({ i: 0 });
    expect(started).not.toHaveBeenCalled();
    rerender({ i: 1 });
    expect(started).toHaveBeenCalled();
    const calls = started.mock.calls.length;
    rerender({ i: 1 });
    expect(started.mock.calls.length).toBe(calls);
  });

  it('stays silent when disabled', () => {
    const { rerender } = renderHook(({ i }) => useChime(i, false), { initialProps: { i: 0 } });
    rerender({ i: 1 });
    expect(started).not.toHaveBeenCalled();
  });

  it('does not chime when the index first becomes known', () => {
    const { rerender } = renderHook(({ i }) => useChime(i, true), { initialProps: { i: -1 } });
    rerender({ i: 2 });
    expect(started).not.toHaveBeenCalled();
  });

  it('unlock resumes the audio context', () => {
    const { result } = renderHook(() => useChime(0, true));
    expect(() => result.current.unlock()).not.toThrow();
  });
});

describe('useWakeLock', () => {
  it('does nothing without navigator.wakeLock', () => {
    expect(() => renderHook(() => useWakeLock(true)).unmount()).not.toThrow();
  });

  it('requests and releases a screen lock when available', async () => {
    const release = vi.fn(() => Promise.resolve());
    const request = vi.fn(() => Promise.resolve({ release }));
    Object.defineProperty(navigator, 'wakeLock', { value: { request }, configurable: true });
    const { unmount } = renderHook(() => useWakeLock(true));
    await vi.waitFor(() => expect(request).toHaveBeenCalledWith('screen'));
    await Promise.resolve();
    unmount();
    expect(release).toHaveBeenCalled();
    Reflect.deleteProperty(navigator, 'wakeLock');
    Reflect.deleteProperty(navigator, 'wakeLock');
  });
});
