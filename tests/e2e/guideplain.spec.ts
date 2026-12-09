import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('every guide opens with a plain-words box and links to a simulation (IT/EN, axe)', async ({ page }) => {
  await page.goto('/#guide/authentication');
  const box = page.getByRole('complementary', { name: 'In parole semplici' });
  await expect(box).toContainText('Pass');
  await box.getByRole('link', { name: 'Fattura con nuovo IBAN' }).click();
  await expect(page).toHaveURL(/#sim\/br-012$/);
  await page.goto('/#guide/qr-codes-and-quishing');
  await expect(page.getByRole('complementary', { name: 'In parole semplici' }).getByRole('link')).toHaveCount(2);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('complementary', { name: 'In plain words' })).toContainText('address you cannot read');
});
