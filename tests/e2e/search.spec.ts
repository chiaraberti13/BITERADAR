import { expect, test } from './fixtures';
import AxeBuilder from '@axe-core/playwright';

// AN-51: one search across guides, glossary, simulations and exercises, in the person's own words.
test('global search finds content by everyday words and by acronym', async ({ page }) => {
  await page.goto('/#search');
  const box = page.getByLabel('Cosa cerchi?');
  await box.fill('truffa');
  await expect(page.getByRole('heading', { name: 'Guide', level: 2 })).toBeVisible();
  await box.fill('iban');
  await expect(page.getByRole('link', { name: /Fattura con nuovo IBAN/ })).toBeVisible();
  await box.fill('dmarc');
  await page.locator('a[href="#glossary/dmarc"]').click();
  await expect(page).toHaveURL(/#glossary\/dmarc/);
});

test('search shows a helpful message when nothing matches and passes axe', async ({ page }) => {
  await page.goto('/#search/zzzqqq');
  await expect(page.getByText(/Nessun risultato/)).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test('the overview links to the search', async ({ page }) => {
  await page.goto('/#overview');
  await page.getByRole('link', { name: /Cerca in guide, glossario/ }).click();
  await expect(page).toHaveURL(/#search/);
});
