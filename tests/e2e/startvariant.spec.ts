import { expect, test } from '@playwright/test';

test('a simulation can start from the genuine twin and records which twin it started from', async ({ page }) => {
  await page.addInitScript(() => {
    window.__biteradarVariant = 'genuine';
  });
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#sim/br-012');
  const scene = page.getByRole('group', { name: 'Scena simulata' });
  await expect(scene).toContainText('ordine A-77');
  await scene.getByRole('button', { name: 'Rubrica e telefono' }).click();
  await scene.getByRole('button', { name: 'Chiama il numero salvato' }).click();
  await scene.getByRole('button', { name: 'Messaggio' }).click();
  await scene.getByRole('button', { name: 'Paga la fattura' }).click();
  await expect(page.getByRole('status').last()).toContainText('Decisione appropriata');
  // The outcome is stored with the twin it started from (ids, tones and a day only).
  const practice = await page.evaluate(
    () => JSON.parse(localStorage.getItem('biteradar.preferences') ?? '{}').state.practice['br-012']
  );
  expect(practice).toMatchObject({ first: 'appropriate', firstVariant: 'genuine' });
});
