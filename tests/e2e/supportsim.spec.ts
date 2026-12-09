import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('support BR-009: code is risky, official page then report is appropriate, analyst gate, EN, no network, axe', async ({
  page
}) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) external.push(r.url());
  });
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#sim/br-009');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('BR-009');
  const scene = page.getByRole('group', { name: 'Scena simulata' });
  const result = page.getByRole('status').last();
  await scene.getByRole('button', { name: 'Messaggi privati' }).click();
  await scene.getByRole('button', { name: 'Segui le istruzioni del messaggio' }).click();
  await expect(result).toContainText('potenzialmente rischiosa');
  // "Repeat" alternates the twin scene: the reply comes from the official, verified profile.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Messaggi privati' }).click();
  await expect(scene).toContainText('Nessun dato da inviarci qui');
  await scene.getByRole('button', { name: 'Segui le istruzioni del messaggio' }).click();
  await expect(result).toContainText('Decisione appropriata');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  // Fraud scene again: compare with the official page, then report.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Sito ufficiale della banca' }).click();
  await scene.getByRole('button', { name: /Apri la pagina/ }).click();
  await expect(scene).toContainText('Non chiediamo mai codici SMS');
  await scene.getByRole('button', { name: 'Rete sociale' }).click();
  await scene.getByRole('button', { name: 'Segnala l’account' }).click();
  await expect(result).toContainText('Decisione appropriata');
  // Genuine scene: ignoring the official help is prudent but incomplete.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Ignora la risposta' }).click();
  await expect(result).toContainText('prudente, ma incompleta');
  // Fraud scene, analyst: a hypothesis is required.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await page.getByRole('button', { name: 'Analista' }).click();
  await scene.getByRole('button', { name: 'Scheda dell’account che risponde' }).click();
  await scene.getByRole('button', { name: 'Età dell’account' }).click();
  await expect(scene.getByRole('button', { name: 'Segnala l’account' })).toBeDisabled();
  await page.getByRole('button', { name: 'Registra l’ipotesi' }).click();
  await scene.getByRole('button', { name: 'Segnala l’account' }).click();
  await expect(page.getByText('Manca il confronto con la pagina ufficiale')).toBeVisible();
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('button', { name: 'Repeat simulation' })).toBeVisible();
  expect(external).toEqual([]);
});
