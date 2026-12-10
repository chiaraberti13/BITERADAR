import { expect, test, type Page } from './fixtures';
import { audit } from './helpers';

/** Fresh state without page.reload(), which never settles on a hash-only URL in Firefox. */
async function restart(page: Page) {
  const here = page.url();
  await page.goto('about:blank');
  await page.goto(here);
}

const watchNetwork = (page: import('@playwright/test').Page) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) external.push(r.url());
  });
  return external;
};

test('chat BR-005: impersonation, transfer is risky, callback on the saved number verifies, analyst gate, EN, no network, axe', async ({
  page
}) => {
  const external = watchNetwork(page);
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#sim/br-005');
  await expect(page.locator('.mm-ribbon')).toContainText('BR-005');
  const app = page.getByRole('group', { name: 'App di messaggistica simulata' });
  const result = page.getByRole('status').last();
  // Risky: reply, open the bank app and transfer.
  await app.getByRole('button', { name: 'Certo, dimmi pure.' }).click();
  await expect(app).toContainText('bonifico urgente di 480 euro');
  await app.getByRole('button', { name: 'Apri l’app della banca' }).click();
  await app.getByRole('button', { name: 'Conferma bonifico' }).click();
  await expect(result).toContainText('potenzialmente rischiosa');
  await restart(page);
  // Appropriate: call the saved number, then block and report.
  await app.getByRole('button', { name: 'Rubrica' }).click();
  await app.getByRole('button', { name: /^Chiama Mamma/ }).click();
  await expect(app).toContainText('non ho cambiato numero');
  await app.getByRole('button', { name: 'Chat', exact: true }).click();
  await app.getByRole('button', { name: 'Blocca e segnala' }).click();
  await expect(result).toContainText('Decisione appropriata');
  expect((await audit(page)).violations).toEqual([]);
  await restart(page);
  // Block without verifying is only incomplete.
  await app.getByRole('button', { name: 'Blocca e segnala' }).click();
  await expect(result).toContainText('prudente, ma incompleta');
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  // Repeat alternates to the genuine twin: the real mother; verifying with Dad, then advancing is appropriate.
  await app.getByRole('button', { name: 'Certo, dimmi pure.' }).click();
  await expect(app).toContainText('bolletta della luce da 48 euro');
  await app.getByRole('button', { name: 'Rubrica' }).click();
  await app.getByRole('button', { name: /^Chiama Mamma/ }).click();
  await expect(app).toContainText('Squilla a vuoto');
  await app.getByRole('button', { name: /^Chiama Papà/ }).click();
  await expect(app).toContainText('ha rotto il telefono ieri');
  await app.getByRole('button', { name: 'Chat', exact: true }).click();
  await app.getByRole('button', { name: 'Apri l’app della banca' }).click();
  await app.getByRole('button', { name: 'Conferma bonifico' }).click();
  await expect(result).toContainText('Decisione appropriata');
  await restart(page);
  // Analyst: hypothesis required before the safe closing.
  await page.getByRole('button', { name: 'Guarda come un analista' }).click();
  await app.getByRole('button', { name: 'Scheda contatto' }).click();
  await app.getByRole('button', { name: 'Chat', exact: true }).click();
  await expect(app.getByRole('button', { name: 'Blocca e segnala' })).toBeDisabled();
  await page.getByRole('button', { name: 'Registra l’ipotesi' }).click();
  await app.getByRole('button', { name: 'Blocca e segnala' }).click();
  await expect(page.getByText('Manca la verifica sul numero già in rubrica')).toBeVisible();
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('button', { name: 'Repeat simulation' })).toBeVisible();
  expect(external).toEqual([]);
});

test('QR BR-006: sticker, preview, risky open, official app, report, analyst, EN, no network, axe', async ({
  page
}) => {
  const external = watchNetwork(page);
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#sim/br-006');
  await expect(page.locator('.mm-ribbon')).toContainText('BR-006');
  const scene = page.getByRole('group', { name: 'Scena simulata' });
  const result = page.getByRole('status').last();
  // Risky: scan and open the previewed address.
  await scene.getByRole('button', { name: 'Lettore QR' }).click();
  await scene.getByRole('button', { name: 'Inquadra il QR del parcometro' }).click();
  await expect(scene).toContainText('parcheggio-pagamenti-demo.example');
  await scene.getByRole('button', { name: 'Apri il collegamento' }).click();
  await expect(result).toContainText('potenzialmente rischiosa');
  await restart(page);
  // Appropriate: official app.
  await scene.getByRole('button', { name: 'App ufficiale' }).click();
  await scene.getByRole('button', { name: 'Paga la sosta' }).click();
  await expect(result).toContainText('Decisione appropriata');
  expect((await audit(page)).violations).toEqual([]);
  await restart(page);
  // Report after observing the scene.
  await scene.getByRole('button', { name: 'Tocca il QR' }).click();
  await expect(scene).toContainText('adesivo sovrapposto');
  await scene.getByRole('button', { name: 'Segnala al Comune' }).click();
  await expect(result).toContainText('Decisione appropriata');
  // Repeat alternates to the genuine twin: printed QR, official domain; proceeding is appropriate.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Lettore QR' }).click();
  await scene.getByRole('button', { name: 'Inquadra il QR del parcometro' }).click();
  await expect(scene).toContainText('esempark.example/pay');
  await scene.getByRole('button', { name: 'Apri il collegamento' }).click();
  await expect(result).toContainText('Decisione appropriata');
  await restart(page);
  // Analyst: domain age only after the scan; hypothesis gate.
  await page.getByRole('button', { name: 'Guarda come un analista' }).click();
  await scene.getByRole('button', { name: 'Lettore QR' }).click();
  await scene.getByRole('button', { name: 'Inquadra il QR del parcometro' }).click();
  await scene.getByRole('button', { name: 'Età dominio' }).click();
  await expect(scene).toContainText('registrato 3 giorni fa');
  await scene.getByRole('button', { name: 'Annulla' }).click();
  await expect(scene.getByRole('button', { name: 'Segnala al Comune' })).toBeDisabled();
  await page.getByRole('button', { name: 'Registra l’ipotesi' }).click();
  await scene.getByRole('button', { name: 'Segnala al Comune' }).click();
  await expect(page.getByText('Manca il confronto con la regola ufficiale')).toBeVisible();
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('button', { name: 'Repeat simulation' })).toBeVisible();
  expect(external).toEqual([]);
});

test('analyst reasoning (AN-36): written note is compared with the observations, never stored or sent', async ({
  page
}) => {
  const external = watchNetwork(page);
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#sim/br-005');
  await page.getByRole('button', { name: 'Guarda come un analista' }).click();
  const app = page.getByRole('group', { name: 'App di messaggistica simulata' });
  await app.getByRole('button', { name: 'Scheda contatto' }).click();
  const secret = 'Il numero non è in rubrica quindi chiamo mamma sul vecchio numero';
  await page.getByLabel(/Perché\? Scrivi in due righe/).fill(secret);
  await page.getByRole('button', { name: 'Registra l’ipotesi' }).click();
  await app.getByRole('button', { name: 'Chat', exact: true }).click();
  await app.getByRole('button', { name: 'Blocca e segnala' }).click();
  const compare = page.getByRole('region', { name: 'Confronta il tuo ragionamento' });
  await expect(compare).toContainText(secret);
  await expect(compare).toContainText('Non c’è un punteggio');
  await compare.getByRole('checkbox').first().check();
  await expect(compare.getByRole('status')).toContainText('Hai citato 1 osservazione su');
  await expect(compare.getByRole('heading', { name: 'Che cosa non avevi controllato' })).toBeVisible();
  // Nothing of the free text reaches storage or the network.
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));
  expect(stored).not.toContain('mamma');
  expect((await audit(page)).violations).toEqual([]);
  // A retry starts a clean page: the note is gone.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await app.getByRole('button', { name: 'Scheda contatto' }).click();
  await expect(page.getByLabel(/Perché\? Scrivi in due righe/)).toHaveValue('');
  expect(external).toEqual([]);
});
