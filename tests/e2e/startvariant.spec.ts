import { expect, test } from '@playwright/test';

test('a simulation can start from the genuine twin and the Overview separates scams from genuine messages', async ({
  page
}) => {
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
  await page.goto('/#overview');
  await expect(page.locator('.stat-tile', { hasText: 'Comunicazioni vere non scambiate per truffe' })).toContainText(
    '1 / 1'
  );
  await expect(page.locator('.stat-tile', { hasText: 'Truffe riconosciute da solo' })).toContainText('0 / 0');
});
