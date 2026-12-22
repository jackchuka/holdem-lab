import { useEffect, useState } from 'react';

export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => setNow(Date.now());
    const schedule = () => {
      timer = setTimeout(() => {
        refresh();
        schedule();
      }, 1000 - (Date.now() % 1000));
    };
    schedule();
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  // The tick only drives re-renders; a render caused by anything else (a click that just
  // re-anchored the clock) must not see a time up to a second old.
  return Math.max(now, Date.now());
}
