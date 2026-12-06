import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('SOC workspace: triage, redacted export, reset, no network and axe', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith('http://127.0.0.1') && !r.url().startsWith('data:') && !r.url().startsWith('blob:'))
      external.push(r.url());
  });
  await page.goto('/#soc');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('SOC');
  await page.getByRole('button', { name: /T-102/ }).click();
  await page.getByRole('button', { name: 'Prendi in carico' }).click();
  await page.getByRole('button', { name: 'Raccogli' }).first().click();
  await page.getByRole('button', { name: 'Raccogli' }).first().click();
  await page.getByRole('button', { name: /Verifica con la rubrica/ }).click();
  await expect(page.getByRole('status').first()).toContainText('NON conosce');
  await page.getByLabel('Sospetto').check();
  await page.getByLabel('Confidenza').selectOption('high');
  await page.getByRole('button', { name: 'Registra la valutazione' }).click();
  await page.getByRole('button', { name: 'Chiudi il ticket' }).click();
  await expect(page.getByText(/Punteggio di allenamento: 4\/4/)).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /JSON/ }).click()]);
  expect(dl.suggestedFilename()).toBe('T-102.json');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
  await page.getByRole('button', { name: 'Azzera la sessione' }).click();
  await expect(page.getByRole('button', { name: /T-102/ })).toContainText('Nuovo');
  expect(external).toEqual([]);
});
