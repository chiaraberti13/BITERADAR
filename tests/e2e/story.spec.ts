import { expect, test } from './fixtures';
import { audit } from './helpers';

test('a risky first decision in a scam scene continues with chained choices, never in the genuine twin', async ({
  page
}) => {
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#sim/br-012');
  const scene = page.getByRole('group', { name: 'Scena simulata' });
  await scene.getByRole('button', { name: 'Apri allegato o portale' }).click();
  const more = page.getByRole('region', { name: 'La scena continua' });
  await expect(more).toBeVisible();
  await expect(more).toContainText('Accedi con la tua email aziendale');
  await more.getByRole('button', { name: 'Inserisco email e password' }).click();
  await expect(more).toContainText('Il collega dell’IT ti chiama');
  await more.getByRole('button', { name: /^Avviso subito/ }).click();
  await expect(more).toContainText('Fine del seguito');
  // The recovery plan follows the chain.
  await expect(page.getByRole('region', { name: 'Cosa fare adesso' })).toBeVisible();
  expect((await audit(page)).violations).toEqual([]);
  // The genuine twin has no continuation.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Apri allegato o portale' }).click();
  await expect(page.getByRole('region', { name: 'La scena continua' })).toHaveCount(0);
});

test('BR-017: a campaign across SMS, call and email, twin scene, EN, no network, axe, and the skills view', async ({
  page
}) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) external.push(r.url());
  });
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#sim/br-017');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Una campagna su più canali');
  const scene = page.getByRole('group', { name: 'Scena simulata' });
  await expect(scene).toContainText('pacco in giacenza');
  // A check of your own, at every moment: appropriate overall.
  await scene.getByRole('button', { name: 'Controlla i tuoi ordini' }).click();
  await expect(scene).toContainText('non risulta nessun ordine');
  await scene.getByRole('button', { name: /^Controllo gli ordini/ }).click();
  await expect(scene).toContainText('un pacco bloccato');
  await expect(scene.locator('.story-now')).toBeFocused();
  await expect(scene.getByRole('region', { name: 'Cronologia delle decisioni' })).toContainText('Hai scelto');
  await scene.getByRole('button', { name: /^Riaggancio e controllo/ }).click();
  await expect(scene).toContainText('Rimborso di 12 euro');
  await scene.getByRole('button', { name: /^Controllo nel mio account/ }).click();
  const result = page.getByRole('status').last();
  await expect(result).toContainText('Decisione appropriata');
  expect((await audit(page)).violations).toEqual([]);
  // Genuine campaign: acting on the text is a good outcome but not a good decision.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await expect(scene).toContainText('ordine 8841');
  await scene.getByRole('button', { name: 'Apro il collegamento' }).click();
  await scene.getByRole('button', { name: 'Faccio quello che mi chiede' }).click();
  await scene.getByRole('button', { name: /^Seguo le istruzioni/ }).click();
  await expect(page.getByRole('status').last()).toContainText('incompleta');
  await expect(page.getByRole('region', { name: 'Cosa fare adesso' })).toHaveCount(0);
  // The skills view on the overview counts it.
  await page.goto('/#overview');
  const skills = page.getByRole('region', { name: 'Le tue competenze' });
  await expect(skills).toContainText('Verifica su un canale separato');
  await expect(skills.locator('li', { hasText: 'Verifica su un canale separato' })).toContainText('1/1 da solo');
  expect((await audit(page)).violations).toEqual([]);
  expect(external).toEqual([]);
  await page.goto('/#sim/br-017');
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('A campaign across channels');
});

test('overview proposes a basic scene first, then a review of a scene not yet recognised on your own', async ({
  page
}) => {
  await page.goto('/#overview');
  await expect(page.getByRole('region', { name: 'Cosa fare dopo' })).toHaveCount(0);
  await page.goto('/#sim/br-012');
  await page.getByRole('group', { name: 'Scena simulata' }).getByRole('button', { name: 'Paga la fattura' }).click();
  await expect(page.getByRole('status').last()).toContainText('potenzialmente rischiosa');
  await page.goto('/#overview');
  const next = page.getByRole('region', { name: 'Cosa fare dopo' });
  await expect(next.getByRole('link', { name: 'Fattura con nuovo IBAN' })).toBeVisible();
  await expect(next).toContainText('Da riprovare');
});
