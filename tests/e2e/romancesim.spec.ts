import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('romance BR-008: days pass, deposit is risky, independent checks, analyst gate, EN, no network, axe', async ({
  page
}) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) external.push(r.url());
  });
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#sim/br-008');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('BR-008');
  const scene = page.getByRole('group', { name: 'Scena simulata' });
  const result = page.getByRole('status').last();
  // Before the proposal nothing can be decided and the platform is closed.
  await expect(scene.getByRole('button', { name: 'Piattaforma' })).toBeDisabled();
  await expect(scene.getByRole('button', { name: 'Blocca e segnala' })).toBeDisabled();
  const next = scene.getByRole('button', { name: 'Passa al giorno dopo' });
  await next.click();
  await next.click();
  await expect(scene).toContainText('doppiato i risparmi');
  // Risky: deposit.
  await scene.getByRole('button', { name: 'Piattaforma' }).click();
  await scene.getByRole('button', { name: 'Deposita 250 €' }).click();
  await expect(result).toContainText('potenzialmente rischiosa');
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  // Appropriate: independent checks, then block and report.
  await next.click();
  await next.click();
  await scene.getByRole('button', { name: 'Registro autorizzati' }).click();
  await scene.getByRole('button', { name: /^Cerca «Orbita/ }).click();
  await expect(scene).toContainText('non risulta tra gli intermediari autorizzati');
  await scene.getByRole('button', { name: 'Chat', exact: true }).click();
  await scene.getByRole('button', { name: 'Blocca e segnala' }).click();
  await expect(result).toContainText('Decisione appropriata');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  // Incomplete: block without verifying.
  await next.click();
  await next.click();
  await scene.getByRole('button', { name: 'Blocca e segnala' }).click();
  await expect(result).toContainText('prudente, ma incompleta');
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  // Analyst: hypothesis required.
  await page.getByRole('button', { name: 'Analista' }).click();
  await next.click();
  await next.click();
  await scene.getByRole('button', { name: 'Profilo di Elena' }).click();
  await scene.getByRole('button', { name: 'Cerca l’immagine altrove' }).click();
  await scene.getByRole('button', { name: 'Chat', exact: true }).click();
  await expect(scene.getByRole('button', { name: 'Blocca e segnala' })).toBeDisabled();
  await page.getByRole('button', { name: 'Registra l’ipotesi' }).click();
  await scene.getByRole('button', { name: 'Blocca e segnala' }).click();
  await expect(page.getByText('Hai verificato con una fonte indipendente')).toBeVisible();
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('button', { name: 'Repeat simulation' })).toBeVisible();
  expect(external).toEqual([]);
});
