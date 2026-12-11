import { expect, test } from './fixtures';
import AxeBuilder from '@axe-core/playwright';

// AN-49: four-step reasoning exercise (observe, interpret, calibrate, act) with an honest verdict.
test('reasoning case: solid reasoning needs facts, reading, calibration and action', async ({ page }) => {
  await page.goto('/#reason');
  await expect(page.getByRole('heading', { name: 'Ragiona in quattro passi' })).toBeVisible();
  const box = page.locator('.reason-case');
  await box.getByLabel(/Chiede di pagare una piccola somma/).check();
  await box.getByLabel(/Il link porta a un dominio diverso/).check();
  await box.getByLabel(/Non c’è il numero di spedizione/).check();
  await box.getByLabel(/Probabile truffa sulle consegne/).check();
  await box.getByLabel(/Probabile: i dati puntano/).check();
  await box.getByLabel(/Apri l’app del corriere/).check();
  await box.getByRole('button', { name: 'Vedi il confronto' }).click();
  await expect(box.getByRole('heading', { name: 'Ragionamento solido' })).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test('right action with no observation is reported as weak reasoning', async ({ page }) => {
  await page.goto('/#reason');
  const box = page.locator('.reason-case');
  await box.getByLabel(/Probabile truffa sulle consegne/).check();
  await box.getByLabel(/Probabile: i dati puntano/).check();
  await box.getByLabel(/Apri l’app del corriere/).check();
  await box.getByRole('button', { name: 'Vedi il confronto' }).click();
  await expect(box.getByRole('heading', { name: /ragionamento da rafforzare/ })).toBeVisible();
});

test('risky action needs another look and the next case opens', async ({ page }) => {
  await page.goto('/#reason');
  const box = page.locator('.reason-case');
  await box.getByLabel(/Notifica vera: il corriere/).check();
  await box.getByLabel(/Incerto: i dati non bastano/).check();
  await box.getByLabel(/Rispondi “STOP”/).check();
  await box.getByRole('button', { name: 'Vedi il confronto' }).click();
  await expect(box.getByRole('heading', { name: 'Da rivedere' })).toBeVisible();
  await box.getByRole('button', { name: 'Caso successivo' }).click();
  await expect(page.getByRole('heading', { name: /Avviso di pagamento con carta/ })).toBeVisible();
});
