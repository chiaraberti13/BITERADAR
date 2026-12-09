import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Fresh state without page.reload(), which never settles on a hash-only URL in Firefox. */
async function restart(page: Page) {
  const here = page.url();
  await page.goto('about:blank');
  await page.goto(here);
}

test('virtual browser BR-003: ad to fake portal, independent verification, analyst lookup, EN, no network, axe', async ({
  page
}) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) external.push(r.url());
  });
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#sim/br-003');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('BR-003');
  const browser = page.getByRole('group', { name: 'Browser simulato' });
  const result = page.getByRole('status').last();
  // The ad shows one address but leads elsewhere; the advertiser is not the bank.
  await browser.getByRole('button', { name: 'Perché vedo questo annuncio' }).click();
  await expect(browser).toContainText('non è Banca Demo');
  // Risky: open the ad, check the page (lock is not trust; no saved login), sign in anyway.
  await browser.getByRole('button', { name: 'Banca Demo – Accedi al tuo conto' }).click();
  await browser.getByRole('button', { name: 'Info pagina' }).click();
  await expect(browser).toContainText('non che il sito sia affidabile');
  await browser.getByRole('button', { name: 'Password' }).click();
  await expect(browser).toContainText('alcun accesso salvato');
  await browser.getByRole('button', { name: 'Accedi', exact: true }).click();
  await expect(result).toContainText('potenzialmente rischiosa');
  await restart(page);
  // Appropriate: open the bookmark (independent channel), password manager matches, sign in.
  await browser.getByRole('button', { name: /★ Banca Demo/ }).click();
  await browser.getByRole('button', { name: 'Password' }).click();
  await expect(browser).toContainText('propone l’accesso salvato');
  await browser.getByRole('button', { name: 'Accedi', exact: true }).click();
  await expect(result).toContainText('Decisione appropriata');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  // Repeat alternates to the genuine twin: the ad really belongs to the bank and leads to its own domain.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await browser.getByRole('button', { name: 'Perché vedo questo annuncio' }).click();
  await expect(browser).toContainText('account verificato');
  await browser.getByRole('button', { name: 'Banca Demo – Accedi al tuo conto' }).click();
  await browser.getByRole('button', { name: 'Password' }).click();
  await browser.getByRole('button', { name: 'Accedi', exact: true }).click();
  await expect(result).toContainText('Decisione appropriata');
  await restart(page);
  // Same site reached from the search result without any check is only "lucky".
  await browser.getByRole('button', { name: 'Banca Demo – sito ufficiale' }).click();
  await browser.getByRole('button', { name: 'Accedi', exact: true }).click();
  await expect(result).toContainText('non è affidabile');
  // Analyst: domain-age lookup exists only here; a hypothesis is required before reporting.
  await page.getByRole('button', { name: 'Analista' }).click();
  await browser.getByRole('button', { name: 'Perché vedo questo annuncio' }).click();
  await expect(browser.getByRole('button', { name: 'Segnala annuncio' })).toBeDisabled();
  await page.getByRole('button', { name: 'Registra l’ipotesi' }).click();
  await browser.getByRole('button', { name: 'Segnala annuncio' }).click();
  await expect(page.getByText('Manca una verifica da un canale indipendente')).toBeVisible();
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('button', { name: 'Repeat simulation' })).toBeVisible();
  expect(external).toEqual([]);
});
