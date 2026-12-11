import { expect, test } from './fixtures';

test('dedicated BEC investigation starts at the supplier case and provides feedback', async ({ page }) => {
  await page.goto('/#game');
  await page.getByRole('button', { name: 'Indagine BEC', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Cambio IBAN fornitore' })).toBeVisible();
  await expect(page.getByText('Scenario · 1/6')).toBeVisible();
  await page.getByRole('button', { name: /Dati insufficienti/i }).click();
  await page
    .getByRole('button', { name: /Verifica/i })
    .last()
    .click();
  await page.getByRole('button', { name: /Abbastanza/ }).click();
  await expect(page.getByRole('heading', { name: /Risposta motivata/ })).toBeVisible();
});
