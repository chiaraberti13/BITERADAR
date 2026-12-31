import { defineConfig } from '@playwright/test';

// Chromium is the default project. Set PW_CROSS=1 to add Firefox and WebKit (browsers must be
// installed: `npx playwright install firefox webkit`, and `install-deps` on Linux).
const cross = !!process.env.PW_CROSS;
export default defineConfig({
  testDir: 'tests/e2e',
  workers: 2,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    // The first-visit welcome is a modal <dialog> that blocks every other control. Specs start
    // past it, including those that open their own context; a spec about the welcome itself
    // would clear this key.
    storageState: {
      cookies: [],
      origins: [{ origin: 'http://127.0.0.1:4173', localStorage: [{ name: 'biteradar-onboarded', value: '1' }] }]
    }
  },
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
