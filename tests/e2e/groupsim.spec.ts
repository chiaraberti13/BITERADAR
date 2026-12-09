import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('group BR-011: code on the page is risky, call back then alert is appropriate, analyst gate, EN, no network, axe', async ({
  page
}) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) external.push(r.url());
  });
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#sim/br-011');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('BR-011');
  const scene = page.getByRole('group', { name: 'Scena simulata' });
  const result = page.getByRole('status').last();
  await scene.getByRole('button', { name: 'Apri l’anteprima del collegamento' }).click();
  await expect(scene).toContainText('non appartiene alla scuola');
  await scene.getByRole('button', { name: 'Apri il collegamento', exact: true }).click();
  await expect(result).toContainText('potenzialmente rischiosa');
  // "Repeat" alternates the twin scene: a genuine school contest shared by the real Giulia.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Apri l’anteprima del collegamento' }).click();
  await expect(scene).toContainText('lo stesso dominio del sito della scuola');
  await scene.getByRole('button', { name: 'Apri il collegamento', exact: true }).click();
  await expect(result).toContainText('Decisione appropriata');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  // Fraud scene again: call back, then alert.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Rubrica' }).click();
  await scene.getByRole('button', { name: /^Chiama Giulia/ }).click();
  await expect(scene).toContainText('Mi hanno rubato l’account');
  await scene.getByRole('button', { name: 'Gruppo', exact: true }).click();
  await scene.getByRole('button', { name: 'Avvisa l’amministratore e il gruppo' }).click();
  await expect(result).toContainText('Decisione appropriata');
  // Genuine scene: raising the alarm without evidence is prudent but incomplete.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Avvisa l’amministratore e il gruppo' }).click();
  await expect(result).toContainText('prudente, ma incompleta');
  // Fraud scene, analyst: a hypothesis is required.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await page.getByRole('button', { name: 'Analista' }).click();
  await scene.getByRole('button', { name: 'Scheda di Giulia' }).click();
  await scene.getByRole('button', { name: 'Esamina il messaggio' }).click();
  await scene.getByRole('button', { name: 'Orario e dispositivo' }).click();
  await scene.getByRole('button', { name: 'Gruppo', exact: true }).click();
  await expect(scene.getByRole('button', { name: 'Avvisa l’amministratore e il gruppo' })).toBeDisabled();
  await page.getByRole('button', { name: 'Registra l’ipotesi' }).click();
  await scene.getByRole('button', { name: 'Avvisa l’amministratore e il gruppo' }).click();
  await expect(page.getByText('Manca la telefonata a Giulia')).toBeVisible();
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('button', { name: 'Repeat simulation' })).toBeVisible();
  expect(external).toEqual([]);
});
