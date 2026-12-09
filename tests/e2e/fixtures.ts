import { test as base } from '@playwright/test';

export * from '@playwright/test';

/**
 * Simulations start from the scam or the genuine twin depending on the day. Most specs script the scam
 * first, so this fixture pins the starting variant; `startvariant.spec.ts` uses the plain test instead.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      window.__biteradarVariant = 'fraud';
    });
    await use(page);
  }
});
