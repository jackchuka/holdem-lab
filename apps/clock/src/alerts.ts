import { useCallback, useEffect, useRef } from 'react';

type AudioCtor = typeof AudioContext;

function audioCtor(): AudioCtor | undefined {
  const w = window as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor };
  return w.AudioContext ?? w.webkitAudioContext;
}

export function useChime(index: number, enabled: boolean): { unlock(): void } {
  const ctxRef = useRef<AudioContext | null>(null);
  const prev = useRef(index);

  const context = useCallback(() => {
    if (!ctxRef.current) {
      const Ctor = audioCtor();
      if (!Ctor) return null;
      ctxRef.current = new Ctor();
    }
    return ctxRef.current;
  }, []);

  const unlock = useCallback(() => {
    void context()?.resume?.();
  }, [context]);

  useEffect(() => {
    const changed = prev.current >= 0 && index >= 0 && prev.current !== index;
    prev.current = index;
    if (!changed || !enabled) return;
    const ctx = context();
    if (!ctx) return;
    void ctx.resume?.();
    const start = ctx.currentTime;
    [0, 0.25].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = i === 0 ? 880 : 1175;
      gain.gain.setValueAtTime(0.3, start + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, start + offset + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start + offset);
      osc.stop(start + offset + 0.2);
    });
  }, [index, enabled, context]);

  return { unlock };
}

export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active || !navigator.wakeLock) return;
    let lock: WakeLockSentinel | null = null;
    let live = true;
    const acquire = () => {
      navigator.wakeLock.request('screen').then(
        (l) => {
          if (live) lock = l;
          else void l.release();
        },
        () => {},
      );
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') acquire();
    };
    acquire();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      live = false;
      document.removeEventListener('visibilitychange', onVisible);
      void lock?.release();
    };
  }, [active]);
}
