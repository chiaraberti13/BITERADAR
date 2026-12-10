import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

test('simulations hub groups scenes by channel, starts from the SMS and reaches every scene', async ({ page }) => {
  await page.goto('/#hub');
  await expect(page.getByRole('heading', { level: 1, name: 'Simulazioni' })).toBeVisible();
  for (const h of ['Telefono e chiamate', 'Chat e social', 'Web, acquisti e QR', 'Posta elettronica'])
    await expect(page.getByRole('heading', { level: 2, name: h })).toBeVisible();
  await expect(page.getByRole('link', { name: /^BR-\d{3} ·/ })).toHaveCount(12);
  await expect(page.locator('.level-badge', { hasText: 'Intermedio' })).toHaveCount(2);
  await expect(page.locator('.level-badge', { hasText: 'Base' })).toHaveCount(10);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole('link', { name: /BR-012/ }).click();
  await expect(page).toHaveURL(/#sim\/br-012$/);
  await page.getByRole('link', { name: 'Tutte le simulazioni' }).click();
  await expect(page).toHaveURL(/#hub$/);
  await expect(page.getByRole('link', { name: /Inizia da qui/ })).toHaveCount(0);
  await page.getByRole('link', { name: /^BR-001 ·/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('BR-001');
});

test('each simulation has back, previous and next links instead of a bar of twelve scenes', async ({ page }) => {
  await page.goto('/#sim');
  const nav = page.getByRole('navigation', { name: 'Simulazioni interattive' });
  await expect(nav.getByRole('link')).toHaveCount(2);
  await expect(nav.getByRole('link', { name: /Successiva: Telefonata della banca/ })).toBeVisible();
  await nav.getByRole('link', { name: /Successiva/ }).click();
  await expect(page).toHaveURL(/#sim\/br-002$/);
  await expect(nav.getByRole('link', { name: /Precedente: SMS di consegna/ })).toBeVisible();
  await page.goto('/#sim/br-012');
  await expect(nav.getByRole('link')).toHaveCount(2);
  await expect(nav.getByRole('link', { name: /Precedente: QR in un’email/ })).toBeVisible();
  await nav.getByRole('link', { name: 'Tutte le simulazioni' }).click();
  await expect(page).toHaveURL(/#hub$/);
});
