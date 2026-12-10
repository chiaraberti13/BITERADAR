import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

test('mail BR-012: paying new bank details is risky, verifying by phone is appropriate, genuine twin, analyst gate, EN, no network, axe', async ({
  page
}) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) external.push(r.url());
  });
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#sim/br-012');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('BR-012');
  const scene = page.getByRole('group', { name: 'Scena simulata' });
  const result = page.getByRole('status').last();
  await scene.getByRole('button', { name: 'Esamina l’allegato' }).click();
  await expect(scene).toContainText('pagina HTML con uno script');
  await scene.getByRole('button', { name: 'Paga la fattura' }).click();
  await expect(result).toContainText('potenzialmente rischiosa');
  // After a risky outcome in a fraud scene: an operational plan, with the guide linked.
  const next = page.getByRole('region', { name: 'Cosa fare adesso' });
  await expect(next).toContainText('richiamo');
  await expect(next.getByRole('link', { name: /Ho cliccato, e adesso/ })).toHaveAttribute(
    'href',
    '#guide/i-clicked-what-now'
  );
  // "Repeat" alternates the twin scene: the genuine invoice. Paying without a check is not a good decision.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Esamina l’allegato' }).click();
  await expect(scene).toContainText('documento PDF senza script');
  await scene.getByRole('button', { name: 'Paga la fattura' }).click();
  await expect(result).toContainText('Esito buono, decisione non buona');
  // The genuine twin never shows a fraud recovery plan.
  await expect(page.getByRole('region', { name: 'Cosa fare adesso' })).toHaveCount(0);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  // Fraud again: call the saved number, then hold and verify.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Rubrica e telefono' }).click();
  await scene.getByRole('button', { name: 'Chiama il numero salvato' }).click();
  await expect(scene).toContainText('Non abbiamo cambiato banca');
  await scene.getByRole('button', { name: 'Messaggio' }).click();
  await scene.getByRole('button', { name: 'Sospendi e verifica' }).click();
  await expect(result).toContainText('Decisione appropriata');
  // Genuine scene: reporting a genuine invoice is incomplete.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Segnala alla sicurezza' }).click();
  await expect(result).toContainText('incompleta');
  // Fraud, analyst: a hypothesis is required before closing.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await page
    .getByRole('button', { name: /Analista/ })
    .first()
    .click();
  await expect(scene.getByRole('button', { name: 'Elimina l’email' })).toBeDisabled();
  expect(external).toEqual([]);
  await page.goto('/#sim/br-012');
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('An invoice with new bank details');
});
