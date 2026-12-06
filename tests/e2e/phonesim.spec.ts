import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('virtual phone BR-001: citizen and analyst paths, retry, no network, axe', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) external.push(r.url());
  });
  await page.goto('/#sim');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('BR-001');
  // Citizen: inspect the link (inert), then a risky decision shows a simulated consequence.
  await page.getByRole('button', { name: 'Visualizza dettagli' }).click();
  await expect(page.getByText('consegna-demo[.]example').first()).toBeVisible();
  await page.getByLabel('Seguire il collegamento ricevuto').check();
  await expect(page.getByRole('status')).toContainText('potenzialmente rischiosa');
  expect(page.url()).toContain('#sim');
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await page.getByLabel(/canale ufficiale indipendente/).check();
  await expect(page.getByRole('status')).toContainText('Decisione appropriata');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  // Analyst: decisions are blocked until a hypothesis is recorded.
  await page.getByRole('button', { name: 'Analista' }).click();
  await expect(page.getByLabel(/canale ufficiale indipendente/)).toBeDisabled();
  await page.getByRole('button', { name: 'Visualizza dettagli' }).click();
  await page.getByRole('button', { name: /Info contatto/ }).click();
  await page.getByRole('button', { name: 'Registra l’ipotesi' }).click();
  await page.getByLabel(/canale ufficiale indipendente/).check();
  await expect(page.getByText('Confidenza calibrata')).toBeVisible();
  // English.
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('button', { name: 'Repeat simulation' })).toBeVisible();
  expect(external).toEqual([]);
});
