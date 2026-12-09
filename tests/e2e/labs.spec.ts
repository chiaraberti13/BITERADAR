import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { setScheme } from './helpers';
const labRoutes = ['trust', 'links', 'dns', 'report', 'bec', 'ioc'];

async function audit(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) }))).toEqual([]);
}

for (const width of [390, 1280])
  for (const theme of ['light', 'dark'] as const)
    test(`all lab cases and both study tracks fit and pass axe at ${width}px in ${theme}`, async ({ page }) => {
      test.setTimeout(240_000);
      await page.setViewportSize({ width, height: 900 });
      await setScheme(page, theme);
      for (const id of labRoutes) {
        await page.goto('/#labs/' + id);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expect(page.locator('#lab-case option')).toHaveCount(3);
        for (const option of await page.locator('#lab-case option').all()) {
          await page.locator('#lab-case').selectOption((await option.getAttribute('value'))!);
          await page.locator('#lab-parameter').selectOption('1');
          await page.getByRole('button', { name: 'Esegui simulazione' }).click();
          await expect(page.locator('.lab-output pre')).not.toBeEmpty();
          await expect(page.locator('.lab-explanations dd')).toHaveCount(4);
          await audit(page);
        }
        await page.getByRole('link', { name: 'Studia questo strumento' }).click();
        await expect(page).toHaveURL(new RegExp('#study/' + id + '$'));
        for (const name of ['Base', 'Avanzato']) {
          await page.getByRole('button', { name, exact: true }).click();
          await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true');
          await audit(page);
        }
        await page.getByRole('link', { name: 'Passa al caso pratico' }).click();
        await expect(page).toHaveURL(new RegExp('#labs/' + id + '$'));
      }
    });

test('filters, parameters, keyboard glossary, language and theme operate in the local workspace', async ({ page }) => {
  const id = 'trust';
  const requests: string[] = [];
  page.on('request', (req) => {
    if (!req.url().startsWith('http://127.0.0.1:4173/')) requests.push(req.url());
  });
  await page.goto('/#labs/' + id);
  await page.locator('#lab-level').selectOption('basic');
  await page.locator('#lab-kind').selectOption('dangerous');
  await expect(page.getByText('Nessun caso corrisponde ai filtri.')).toBeVisible();
  await page.getByRole('button', { name: 'Azzera i filtri' }).click();
  await page.locator('#lab-level').selectOption('basic');
  await page.locator('#lab-kind').selectOption('legitimate');
  await expect(page.locator('#lab-case option')).toHaveCount(1);
  await page.getByRole('button', { name: 'Esegui simulazione' }).click();
  await expect(page.locator('.lab-explanations dd')).toHaveCount(4);
  const initial = await page.locator('.lab-output pre').innerText();
  await page.locator('#lab-parameter').selectOption('1');
  await page.getByRole('button', { name: 'Esegui simulazione' }).click();
  await expect(page.locator('.lab-output pre')).not.toHaveText(initial);
  await page.getByRole('link', { name: 'Studia questo strumento' }).click();
  const glossary = page.getByRole('button', { name: 'Glossario', exact: true });
  await glossary.focus();
  await page.keyboard.press('Enter');
  await expect(glossary).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(glossary).toBeFocused();
  await expect(glossary).toHaveAttribute('aria-expanded', 'false');
  await glossary.click();
  await page.getByRole('button', { name: 'Avanzato', exact: true }).click();
  await expect(glossary).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: 'Modalità scura' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: /EN · English/ }).click();
  await page.getByRole('link', { name: 'Go to the practice case' }).click();
  await page.getByRole('button', { name: 'Run simulation' }).click();
  await expect(page.getByText('What you CANNOT conclude', { exact: true })).toBeVisible();
  await page.goto('/#labs/links');
  await page.getByRole('button', { name: 'HTML source' }).click();
  await expect(page.locator('.lab-workspace pre').first()).toContainText('<a');
  await page.getByRole('button', { name: 'Preview', exact: true }).click();
  await expect(page.locator('.lab-workspace a[href]:not([href^="#"])')).toHaveCount(0);
  expect(requests).toEqual([]);
});
