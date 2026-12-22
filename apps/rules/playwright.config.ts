import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  use: { ...devices['iPhone 14'], browserName: 'chromium', locale: 'ja-JP', baseURL: 'http://localhost:4179' },
  webServer: {
    command: 'vite --port 4179 --strictPort',
    url: 'http://localhost:4179',
    reuseExistingServer: true,
  },
});
