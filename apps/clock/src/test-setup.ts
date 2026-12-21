import { beforeEach, vi } from 'vitest';

// jsdom's matchMedia never matches, which would turn on deck animations; default to reduced motion.
beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} }));
});
