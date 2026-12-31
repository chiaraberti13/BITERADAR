import { expect, test } from './fixtures';
import { audit } from './helpers';

test('simulations hub groups scenes by channel, starts from the SMS and reaches every scene', async ({ page }) => {
  await page.goto('/#hub');
  await expect(page.getByRole('heading', { level: 1, name: 'Pratica' })).toBeVisible();
  for (const h of ['Telefono e chiamate', 'Chat e social', 'Web, acquisti e QR', 'Posta elettronica'])
    await expect(page.getByRole('heading', { level: 2, name: h })).toBeVisible();
  await expect(
    page.locator('.eco-catalog-stack > section .eco-practice-grid a.eco-card:has(.eco-tag--area)')
  ).toHaveCount(19);
  await expect(
    page.locator('.eco-catalog-stack > section .eco-practice-grid .eco-tag--area', { hasText: 'Intermedio' })
  ).toHaveCount(6);
  await expect(
    page.locator('.eco-catalog-stack > section .eco-practice-grid .eco-tag--area', { hasText: 'Base' })
  ).toHaveCount(13);
  expect((await audit(page)).violations).toEqual([]);
  await page.getByRole('link', { name: /Fattura con nuovo IBAN/ }).click();
  await expect(page).toHaveURL(/#sim\/br-012$/);
  await page.getByRole('link', { name: 'Alla Pratica' }).click();
  await expect(page).toHaveURL(/#hub$/);
  await expect(page.getByRole('link', { name: /Inizia da qui/ })).toHaveCount(0);
  await page
    .locator('.eco-catalog-stack > section .eco-practice-grid a.eco-card', { hasText: /^SMS di consegna/ })
    .click();
  await expect(page.locator('.mm-ribbon')).toContainText('BR-001');
});

test('each simulation has back, previous and next links instead of a bar of twelve scenes', async ({ page }) => {
  await page.goto('/#sim');
  const nav = page.getByRole('navigation', { name: 'Simulazioni interattive' });
  await expect(nav.getByRole('link')).toHaveCount(2);
  await expect(nav.getByRole('link', { name: /Successiva: Telefonata della banca/ })).toBeVisible();
  await nav.getByRole('link', { name: /Successiva/ }).click();
  await expect(page).toHaveURL(/#sim\/br-002$/);
  await expect(nav.getByRole('link', { name: /Precedente: SMS di consegna/ })).toBeVisible();
  await page.goto('/#sim/br-018');
  await expect(nav.getByRole('link')).toHaveCount(2);
  await expect(nav.getByRole('link', { name: /Precedente: Fattura con nuovo IBAN/ })).toBeVisible();
  await nav.getByRole('link', { name: 'Alla Pratica' }).click();
  await expect(page).toHaveURL(/#hub$/);
});

test('lab catalogue filters combine, announce results and recover from empty state', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#hub');
  const catalogue = page.getByRole('region', { name: 'Trova una scena' });
  await catalogue.getByRole('group', { name: 'Canale' }).getByRole('button', { name: 'Posta elettronica' }).click();
  await catalogue.getByLabel('Livello').selectOption('base');
  await expect(catalogue.getByRole('status')).toContainText('0 / 19');
  await expect(catalogue.getByText('Nessuna scena corrisponde.')).toBeVisible();
  await catalogue.getByLabel('Livello').selectOption('intermediate');
  await expect(catalogue.getByRole('status')).toContainText('3 / 19');
  await expect(
    page.locator('.eco-catalog-stack > section .eco-practice-grid a.eco-card:has(.eco-tag--area)')
  ).toHaveCount(3);
  await catalogue.getByLabel('Stato personale').selectOption('retry');
  await expect(catalogue.getByRole('status')).toContainText('0 / 19');
  await catalogue.getByRole('button', { name: 'Azzera filtri' }).click();
  await expect(catalogue.getByRole('status')).toContainText('19 / 19');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await expect(
    page.locator('.eco-catalog-stack > section .eco-practice-grid a.eco-card:has(.eco-tag--area)')
  ).toHaveCount(19);
});
