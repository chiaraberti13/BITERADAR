import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const watchNetwork = (page: import('@playwright/test').Page) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) external.push(r.url());
  });
  return external;
};

test('QR in an email BR-007: image code, sender details, risky open, IT intranet, report, analyst, EN, no network, axe', async ({
  page
}) => {
  const external = watchNetwork(page);
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#sim/br-007');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('BR-007');
  const scene = page.getByRole('group', { name: 'Scena simulata' });
  const result = page.getByRole('status').last();
  // The message looks credible and offers no link: only an image code.
  await expect(scene).toContainText('Codice QR di rinnovo (immagine)');
  // Risky: scan with the work phone and open the previewed address.
  await scene.getByRole('button', { name: 'Telefono aziendale' }).click();
  await scene.getByRole('button', { name: 'Inquadra il codice dello schermo' }).click();
  await expect(scene).toContainText('northwind-demo-mfa-rinnovo.example');
  await scene.getByRole('button', { name: 'Apri il collegamento' }).click();
  await expect(result).toContainText('potenzialmente rischiosa');
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  // Appropriate: check on the official portal after reading the IT rule.
  await scene.getByRole('button', { name: 'Intranet IT' }).click();
  await scene.getByRole('button', { name: 'Leggi gli avvisi dell’IT' }).click();
  await expect(scene).toContainText('Non chiederemo mai di inquadrare codici QR');
  await scene.getByRole('button', { name: 'Controlla la verifica dal portale ufficiale' }).click();
  await expect(result).toContainText('Decisione appropriata');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  // Report without observing is incomplete; after observing the sender it is appropriate.
  await scene.getByRole('button', { name: 'Segnala phishing' }).click();
  await expect(result).toContainText('prudente, ma incompleta');
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'Dettagli del mittente' }).click();
  await expect(scene).toContainText('SPF, DKIM e DMARC');
  await scene.getByRole('button', { name: 'Segnala phishing' }).click();
  await expect(result).toContainText('Decisione appropriata');
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  // Analyst: domain age only after the scan; hypothesis gate; independent check missing.
  await page.getByRole('button', { name: 'Analista' }).click();
  await scene.getByRole('button', { name: 'Telefono aziendale' }).click();
  await scene.getByRole('button', { name: 'Inquadra il codice dello schermo' }).click();
  await scene.getByRole('button', { name: 'Età dominio' }).click();
  await expect(scene).toContainText('registrato 2 giorni fa');
  await scene.getByRole('button', { name: 'Annulla' }).click();
  await scene.getByRole('button', { name: 'Posta' }).click();
  await expect(scene.getByRole('button', { name: 'Segnala phishing' })).toBeDisabled();
  await page.getByRole('button', { name: 'Registra l’ipotesi' }).click();
  await scene.getByRole('button', { name: 'Segnala phishing' }).click();
  await expect(page.getByText('Manca il confronto con la regola ufficiale dell’IT')).toBeVisible();
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('button', { name: 'Repeat simulation' })).toBeVisible();
  expect(external).toEqual([]);
});
