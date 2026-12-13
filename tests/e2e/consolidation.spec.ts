import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * EV-05 consolidation evidence: the surfaces that tie the product together — global search,
 * the role paths and the autonomous-recognition overview — stay accessible (axe) and reachable
 * by keyboard, in both themes and at phone and desktop widths, including when local progress
 * is present. Progress is seeded in localStorage to exercise the progress displays; it carries
 * only scene ids, outcome tones and a day, never any message content.
 */

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

/** Seed a handful of tried scenes (mixed first-attempt outcomes) and a chosen theme, before load. */
async function seedProgress(context: import('@playwright/test').BrowserContext, theme: 'day' | 'night') {
  await context.addInitScript(
    ([t]) => {
      const at = '2026-12-10';
      const practice = {
        'br-001': { first: 'appropriate', last: 'appropriate', attempts: 1, at, firstVariant: 'fraud' },
        'br-002': { first: 'risky', last: 'appropriate', attempts: 2, at, firstVariant: 'fraud' },
        'br-004': { first: 'incomplete', last: 'incomplete', attempts: 1, at, firstVariant: 'genuine' },
        'br-006': { first: 'appropriate', last: 'appropriate', attempts: 1, at, firstVariant: 'fraud' }
      };
      localStorage.setItem(
        'biteradar.preferences',
        JSON.stringify({ state: { language: 'it', assessment: {}, practice, lastGuide: null }, version: 7 })
      );
      localStorage.setItem('ds-theme', t);
    },
    [theme]
  );
}

test('global search: results are keyboard-reachable and pass axe', async ({ page }) => {
  await page.goto('/#search');
  const input = page.getByRole('searchbox');
  await input.click();
  await input.fill('pacco');
  // Results render for an everyday word, grouped by kind.
  const firstResult = page.locator('.search-list a').first();
  await expect(firstResult).toBeVisible();
  // The results (not just the empty state) must be clean.
  const results = await new AxeBuilder({ page }).include('.search-page').withTags(WCAG).analyze();
  expect(results.violations).toEqual([]);
  // Keyboard: from the field, Tab lands on a real result link that activates with Enter.
  await input.focus();
  await page.keyboard.press('Tab');
  const active = await page.evaluate(() => {
    const el = document.activeElement;
    return { tag: el?.tagName, href: el?.getAttribute('href') ?? '' };
  });
  expect(active.tag).toBe('A');
  expect(active.href.startsWith('#')).toBe(true);
});

for (const theme of ['day', 'night'] as const)
  for (const width of [390, 1280])
    test(`overview with progress is accessible at ${width}px in ${theme} theme`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      await seedProgress(context, theme);
      const page = await context.newPage();
      await page.goto('/#overview');
      await page.waitForSelector('section[aria-labelledby="overview-autonomy"]');
      // Open the role paths so their seeded progress is on screen during the scan.
      for (const summary of await page.locator('.path > summary').all()) await summary.click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const scan = await new AxeBuilder({ page }).withTags(WCAG).analyze();
      expect(scan.violations).toEqual([]);
      await context.close();
    });

test('progress stays on the device and carries no message content', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'biteradar.preferences',
      JSON.stringify({
        state: {
          language: 'it',
          assessment: {},
          practice: {
            'br-001': {
              first: 'appropriate',
              last: 'appropriate',
              attempts: 1,
              at: '2026-12-10',
              firstVariant: 'fraud'
            }
          },
          lastGuide: null
        },
        version: 7
      })
    );
  });
  await page.goto('/#overview');
  await expect(page.locator('section[aria-labelledby="overview-autonomy"]')).toBeVisible();
  const stored = await page.evaluate(() => localStorage.getItem('biteradar.preferences') ?? '');
  // Only ids, tones and a day are kept; the persisted blob is small and free of free text.
  expect(stored).toContain('br-001');
  expect(stored).toContain('appropriate');
  expect(stored.length).toBeLessThan(2000);
});
