import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Fresh state without page.reload(), which never settles on a hash-only URL in Firefox. */
async function restart(page: Page) {
  const here = page.url();
  await page.goto('about:blank');
  await page.goto(here);
}

test('marketplace BR-004: off-platform payment, link preview, protected payment, report, analyst gate, EN, no network, axe', async ({
  page
}) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) external.push(r.url());
  });
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#sim/br-004');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('BR-004');
  const app = page.getByRole('group', { name: 'App marketplace simulata' });
  const result = page.getByRole('status').last();
  // Risky: agree to pay outside the app.
  await app.getByRole('button', { name: 'Chat', exact: true }).click();
  await app.getByRole('button', { name: 'Va bene, mandami l’IBAN.' }).click();
  await expect(result).toContainText('potenzialmente rischiosa');
  await restart(page);
  // Risky: open the link from the preview.
  await app.getByRole('button', { name: 'Chat', exact: true }).click();
  await app.getByRole('button', { name: 'Preferisco usare il Pagamento Protetto dell’app.' }).click();
  await app.getByRole('button', { name: 'Anteprima del collegamento' }).click();
  await expect(app).toContainText('pagamento-sicuro-demo.example');
  await app.getByRole('button', { name: 'Apri', exact: true }).click();
  await expect(result).toContainText('potenzialmente rischiosa');
  await restart(page);
  // Appropriate: protected payment.
  await app.getByRole('button', { name: 'Acquista con Pagamento Protetto' }).click();
  await expect(result).toContainText('Decisione appropriata');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await restart(page);
  // Report after reading the platform rule.
  await app.getByRole('button', { name: 'Aiuto' }).click();
  await expect(app).toContainText('non chiede mai di pagare fuori dall’app');
  await app.getByRole('button', { name: 'Annuncio' }).click();
  await app.getByRole('button', { name: 'Segnala venditore' }).click();
  await expect(result).toContainText('Decisione appropriata');
  // Repeat alternates to the genuine twin: established seller, link to the platform's own domain.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await app.getByRole('button', { name: 'Chat', exact: true }).click();
  await app.getByRole('button', { name: 'Preferisco usare il Pagamento Protetto dell’app.' }).click();
  await app.getByRole('button', { name: 'Anteprima del collegamento' }).click();
  await expect(app).toContainText('mercatino-demo.example/aiuto');
  await app.getByRole('button', { name: 'Apri', exact: true }).click();
  await expect(result).toContainText('prudente, ma incompleta');
  await restart(page);
  await app.getByRole('button', { name: 'Acquista con Pagamento Protetto' }).click();
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await app.getByRole('button', { name: 'Venditore', exact: true }).click();
  await expect(app).toContainText('85 recensioni');
  await app.getByRole('button', { name: 'Annuncio' }).click();
  await app.getByRole('button', { name: 'Acquista con Pagamento Protetto' }).click();
  await expect(result).toContainText('Decisione appropriata');
  await restart(page);
  // Analyst: image search and hypothesis gate.
  await page.getByRole('button', { name: 'Analista' }).click();
  await app.getByRole('button', { name: 'Ricerca immagine' }).click();
  await app.getByRole('button', { name: 'Cerca la foto' }).click();
  await expect(app).toContainText('già usata|stessa foto'.split('|')[1]);
  await app.getByRole('button', { name: 'Annuncio' }).click();
  await expect(app.getByRole('button', { name: 'Segnala venditore' })).toBeDisabled();
  await page.getByRole('button', { name: 'Registra l’ipotesi' }).click();
  await app.getByRole('button', { name: 'Segnala venditore' }).click();
  await expect(page.getByText('Manca la verifica della regola ufficiale')).toBeVisible();
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('button', { name: 'Repeat simulation' })).toBeVisible();
  expect(external).toEqual([]);
});
