import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('glossary has an A–Z jump bar and every page offers a back-to-top button', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 700 });
  await page.goto('/#glossary');
  const alpha = page.getByRole('navigation', { name: 'Vai alla lettera' });
  await expect(alpha.getByRole('button', { name: 'S', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Torna su' })).toHaveCount(0);
  await alpha.getByRole('button', { name: 'S', exact: true }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'S', exact: true })).toBeInViewport();
  const top = page.getByRole('button', { name: 'Torna su' });
  await expect(top).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await top.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.getByRole('button', { name: 'Torna su' })).toHaveCount(0);
  // Filtering keeps the bar coherent: a search with no match hides it.
  await page.getByLabel('Cerca un termine').fill('zzzzqqq');
  await expect(alpha).toHaveCount(0);
  await page.goto('/#guide');
  await expect(page.getByRole('heading', { level: 1, name: 'Guida' })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.getByRole('button', { name: 'Torna su' })).toBeVisible();
});
