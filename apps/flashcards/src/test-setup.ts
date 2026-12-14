import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Testing Library only auto-cleans when Vitest globals are on, so unmount here.
// React's scheduler may still hold a passive-effect flush queued with setImmediate
// that reads `window`; let it run before jsdom is torn down.
afterEach(async () => {
  cleanup();
  await new Promise((resolve) => setImmediate(resolve));
});
