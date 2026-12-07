import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('voice BR-010: transfer is risky, call back on the saved number verifies, analyst gate, EN, no network, axe', async ({
  page
}) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) external.push(r.url());
  });
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#sim/br-010');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('BR-010');
  const scene = page.getByRole('group', { name: 'Scena simulata' });
  const result = page.getByRole('status').last();
  await expect(scene.getByRole('button', { name: 'Fai il bonifico da 600 €' })).toBeDisabled();
  await scene.getByRole('button', { name: 'Ascolta la nota vocale' }).click();
  await expect(scene).toContainText('mi serve un bonifico di 600 euro');
  await scene.getByRole('button', { name: 'Fai il bonifico da 600 €' }).click();
  await expect(result).toContainText('potenzialmente rischiosa');
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Ascolta la nota vocale' }).click();
  await scene.getByRole('button', { name: 'Rubrica' }).click();
  await scene.getByRole('button', { name: /^Chiama Marco/ }).click();
  await expect(scene).toContainText('non ha mai scritto quel messaggio');
  await scene.getByRole('button', { name: 'Chat', exact: true }).click();
  await scene.getByRole('button', { name: 'Blocca e segnala' }).click();
  await expect(result).toContainText('Decisione appropriata');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Ascolta la nota vocale' }).click();
  await scene.getByRole('button', { name: 'Blocca e segnala' }).click();
  await expect(result).toContainText('prudente, ma incompleta');
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await page.getByRole('button', { name: 'Analista' }).click();
  await scene.getByRole('button', { name: 'Ascolta la nota vocale' }).click();
  await scene.getByRole('button', { name: 'Analizza l’audio' }).click();
  await expect(scene.getByRole('button', { name: 'Blocca e segnala' })).toBeDisabled();
  await page.getByRole('button', { name: 'Registra l’ipotesi' }).click();
  await scene.getByRole('button', { name: 'Blocca e segnala' }).click();
  await expect(page.getByText('Manca la richiamata sul numero salvato')).toBeVisible();
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('button', { name: 'Repeat simulation' })).toBeVisible();
  expect(external).toEqual([]);
});
