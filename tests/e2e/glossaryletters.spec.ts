import { expect, test } from './fixtures';
import { audit } from './helpers';

test('glossary has an A–Z index that filters by letter and every page offers a back-to-top button', async ({
  page
}) => {
  await page.setViewportSize({ width: 1100, height: 700 });
  await page.goto('/#glossary');
  const alpha = page.getByRole('group', { name: 'Indice alfabetico' });
  await alpha.getByRole('button', { name: 'S', exact: true }).click();
  await expect(alpha.getByRole('button', { name: 'S', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const names = await page.locator('main article[id^="term-"] h2').allTextContents();
  expect(names.length).toBeGreaterThan(0);
  for (const n of names) expect(n.trim().toUpperCase().startsWith('S')).toBe(true);
  expect((await audit(page)).violations).toEqual([]);
  await page.goto('/#guide');
  await expect(page.getByRole('heading', { level: 1, name: 'Manuale' })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.getByRole('button', { name: 'Torna su' })).toBeVisible();
});
