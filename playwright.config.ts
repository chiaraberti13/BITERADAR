import { defineConfig } from '@playwright/test';

// Chromium is the default project. Set PW_CROSS=1 to add Firefox and WebKit (browsers must be
// installed: `npx playwright install firefox webkit`, and `install-deps` on Linux).
const cross = !!process.env.PW_CROSS;
export default defineConfig({
  testDir: 'tests/e2e',
  workers: 2,
  use: { baseURL: 'http://127.0.0.1:4173' },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium', launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined } }
    },
    ...(cross
      ? [
          { name: 'firefox', use: { browserName: 'firefox' as const } },
          { name: 'webkit', use: { browserName: 'webkit' as const } }
        ]
      : [])
  ],
  webServer: { command: 'node scripts/serve.mjs', url: 'http://127.0.0.1:4173', reuseExistingServer: !process.env.CI }
});
