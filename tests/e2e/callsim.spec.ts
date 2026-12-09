import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Fresh state without page.reload(), which never settles on a hash-only URL in Firefox. */
async function restart(page: Page) {
  const here = page.url();
  await page.goto('about:blank');
  await page.goto(here);
}

test('virtual phone BR-002 vishing: risky and independent-verification paths, analyst notes, EN, no network, axe', async ({
  page
}) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) external.push(r.url());
  });
  await page.setViewportSize({ width: 1100, height: 1000 });
  await page.goto('/#sim/br-002');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('BR-002');
  const phone = page.getByRole('group', { name: 'Telefono simulato' });
  const result = page.getByRole('status').last();
  // The caller ID can be spoofed: it is inspectable and its limit is stated in the notebook (analyst).
  await phone.getByRole('button', { name: 'Info chiamante' }).click();
  await expect(phone).toContainText('non è quello salvato in Rubrica');
  // Risky: read the code to the caller.
  await phone.getByRole('button', { name: 'Rispondi' }).click();
  await expect(phone.getByRole('log', { name: 'Trascrizione della chiamata' })).toContainText('antifrode');
  await phone.getByRole('button', { name: /Fornisco ciò che il chiamante chiede/ }).click();
  await expect(result).toContainText('potenzialmente rischiosa');
  await restart(page);
  // Appropriate: ask for proof (pressure rises), hang up, call the official number from Contacts, then report.
  await phone.getByRole('button', { name: 'Rispondi' }).click();
  await phone.getByRole('button', { name: /Come posso verificare/ }).click();
  await expect(phone.getByRole('log')).toContainText('scade tra due minuti');
  await phone.getByRole('button', { name: 'Riattacca' }).click();
  await phone.getByRole('button', { name: 'Rubrica' }).click();
  await phone.getByRole('button', { name: 'Chiama', exact: true }).click();
  await expect(phone.getByRole('status')).toContainText('nessun nostro operatore');
  await phone.getByRole('button', { name: /Home/ }).click();
  await phone.getByRole('button', { name: 'Registro chiamate' }).click();
  await phone.getByRole('button', { name: 'Segnala e blocca' }).click();
  await expect(result).toContainText('Decisione appropriata');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  // Repeat alternates to the genuine twin: a real call about a pending transfer; verify in the app, then reject there.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await phone.getByRole('button', { name: 'Rispondi' }).click();
  await expect(phone.getByRole('log')).toContainText('Non le chiederò codici');
  await phone.getByRole('button', { name: 'Riattacca' }).click();
  await phone.getByRole('button', { name: 'App della banca' }).click();
  await expect(phone).toContainText('in attesa di conferma o rifiuto');
  await phone.getByRole('button', { name: 'Rifiuta il bonifico' }).click();
  await expect(result).toContainText('Decisione appropriata');
  await restart(page);
  // Analyst: only phrases actually heard can be noted; a hypothesis is required before closing.
  await page.getByRole('button', { name: 'Analista' }).click();
  await phone.getByRole('button', { name: 'Rispondi' }).click();
  await phone.getByRole('button', { name: 'Annota' }).click();
  await phone.getByRole('button', { name: 'Riattacca' }).click();
  await expect(page.getByText('Richiesta del codice').first()).toBeVisible();
  await page.getByRole('button', { name: 'Registra l’ipotesi' }).click();
  await phone.getByRole('button', { name: 'Non faccio altro' }).click();
  await expect(page.getByText('Manca una verifica da un canale indipendente')).toBeVisible();
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('button', { name: 'Repeat simulation' })).toBeVisible();
  expect(external).toEqual([]);
});
