import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const external = (page: import('@playwright/test').Page) => {
  const urls: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) urls.push(r.url());
  });
  return urls;
};

test('SOC workstation: real-tool triage with SIEM query, intel, response, export, EN, reset, no network, axe', async ({
  page
}) => {
  const urls = external(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/#soc');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Postazione analista SOC');
  const tab = (name: string | RegExp) => page.getByRole('tab', { name });
  // Ticketing: take ownership of T-102.
  await page.getByRole('button', { name: 'T-102', exact: true }).click();
  await page.getByRole('button', { name: 'Prendi in carico' }).click();
  // Evidence cannot be added before reading the tools; mail trace rows are raw data.
  await tab('Email security').click();
  await page
    .getByRole('row', { name: /Reply-To/ })
    .getByRole('button', { name: 'Aggiungi al caso' })
    .click();
  // Keyboard navigation between tabs.
  await tab('Email security').focus();
  await page.keyboard.press('ArrowRight');
  await expect(tab('SIEM')).toHaveAttribute('aria-selected', 'true');
  // SIEM: invalid query gives a specific error, a valid one returns rows.
  await page.getByRole('textbox', { name: 'Query' }).fill('index=proxy password=x');
  await page.getByRole('button', { name: 'Esegui' }).click();
  await expect(page.getByRole('alert')).toContainText('Campo sconosciuto');
  await page.getByRole('textbox', { name: 'Query' }).fill('index=proxy dest_domain=vend0r-pay.example');
  await page.getByRole('button', { name: 'Esegui' }).click();
  await expect(page.getByRole('status')).toContainText('2 eventi');
  await page.getByRole('button', { name: 'Aggiungi al caso' }).first().click();
  // Threat intel: absence from the snapshot is not safety; registration age is a lead.
  await tab('Threat intel').click();
  await page.getByRole('button', { name: /Usa l’indicatore/ }).click();
  await page.getByRole('button', { name: 'Cerca' }).click();
  await expect(page.getByRole('status')).toContainText('Nessuna corrispondenza');
  await page.getByRole('button', { name: 'Aggiungi al caso' }).click();
  // Case: verification, assessment, containment, closure.
  await tab('Caso e rapporto').click();
  await page.getByRole('button', { name: 'Verifica fuori banda' }).click();
  await expect(page.getByRole('status').first()).toContainText('NON conosce');
  await page.getByLabel('Sospetto').check();
  await page.getByLabel('Confidenza').selectOption('high');
  await page.getByRole('button', { name: 'Registra la valutazione' }).click();
  await page.getByRole('button', { name: /Blocca il dominio/ }).click();
  await page.getByRole('button', { name: /Rimuovi il messaggio/ }).click();
  await page.getByRole('button', { name: 'Chiudi il ticket' }).click();
  await expect(page.getByText(/Punteggio di allenamento: 5\/5/)).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /JSON/ }).click()]);
  expect(dl.suggestedFilename()).toBe('T-102.json');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('SOC analyst workstation');
  await page.getByRole('button', { name: 'Reset session' }).click();
  await tab(/Tickets/).click();
  await expect(page.getByRole('row', { name: /T-102/ })).toContainText('New');
  expect(urls).toEqual([]);
});

test('SOC workstation fits a phone without overflow and passes axe in every tab', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/#soc');
  for (const name of [/Ticket/, 'Email security', 'SIEM', 'Threat intel', 'Playbook', /Caso/]) {
    await page.getByRole('tab', { name }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
});
