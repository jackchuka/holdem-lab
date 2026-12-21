import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  use: { ...devices['iPhone 14'], browserName: 'chromium', locale: 'ja-JP', baseURL: 'http://localhost:4178' },
  webServer: {
    command: 'vite --port 4178 --strictPort',
    url: 'http://localhost:4178',
    reuseExistingServer: true,
  },
});
