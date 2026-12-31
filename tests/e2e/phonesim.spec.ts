import { expect, test, type Page } from './fixtures';
import { audit } from './helpers';

/** Fresh state without page.reload(), which never settles on a hash-only URL in Firefox. */
async function restart(page: Page) {
  const here = page.url();
  await page.goto('about:blank');
  await page.goto(here);
}

test('virtual phone BR-001: real-tool paths, analyst scanner, retry, EN, no network, axe', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) external.push(r.url());
  });
  await page.setViewportSize({ width: 1100, height: 1000 });
  await page.goto('/#sim');
  await expect(page.locator('.mm-ribbon')).toContainText('BR-001');
  const phone = page.getByRole('group', { name: 'Telefono simulato' });
  // Risky path: tap the notification, preview the link (shows the destination), open it.
  // The lock screen now stacks several notifications; the scam SMS is the first (newest).
  await phone
    .getByRole('button', { name: /tocca per aprire Messaggi/ })
    .first()
    .click();
  await phone.getByRole('button', { name: 'Visualizza dettagli' }).click();
  await expect(phone.getByRole('group', { name: /Anteprima del collegamento|Link preview/ })).toContainText(
    'consegna-demo[.]example'
  );
  await phone.getByRole('button', { name: 'Apri', exact: true }).click();
  await expect(page.getByRole('status').last()).toContainText('potenzialmente rischiosa');
  await restart(page);
  // Appropriate path: verify the order on the courier's official site, typed by hand, then report.
  await phone
    .getByRole('button', { name: /tocca per aprire Messaggi/ })
    .first()
    .click();
  await phone.getByRole('button', { name: /Home/ }).click();
  await phone.getByRole('button', { name: 'Posta' }).click();
  await phone.getByRole('button', { name: 'Apri messaggio' }).click();
  await expect(phone).toContainText('NX-482910');
  await phone.getByRole('button', { name: /Home/ }).click();
  await phone.getByRole('button', { name: 'Browser' }).click();
  await phone.getByRole('textbox', { name: 'Indirizzo' }).fill('https://nordexpress.example');
  await phone.getByRole('button', { name: 'Vai' }).click();
  await phone.getByRole('textbox', { name: 'Codice di tracciamento' }).fill('XX-0');
  await phone.getByRole('button', { name: 'Cerca' }).click();
  await expect(phone).toContainText('Nessuna spedizione trovata');
  await phone.getByRole('textbox', { name: 'Codice di tracciamento' }).fill('NX-482910');
  await phone.getByRole('button', { name: 'Cerca' }).click();
  await expect(phone).toContainText('Nessun problema e nessun costo');
  await phone.getByRole('button', { name: /Home/ }).click();
  await phone.getByRole('button', { name: 'Messaggi' }).click();
  // Messages opens the inbox list; the scam conversation is the first row.
  await phone.locator('.ph-thread').first().click();
  await phone.getByRole('button', { name: 'Segnala come spam e blocca' }).click();
  await expect(page.getByRole('status').last()).toContainText('Decisione appropriata');
  expect((await audit(page)).violations).toEqual([]);
  // Repeat alternates to the genuine twin: the courier's own notification; verifying by hand, then closing, is appropriate.
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await phone
    .getByRole('button', { name: /tocca per aprire Messaggi/ })
    .first()
    .click();
  await expect(phone).toContainText('NX-482910');
  await phone.getByRole('button', { name: 'Visualizza dettagli' }).click();
  await expect(phone.getByRole('group', { name: /Anteprima del collegamento|Link preview/ })).toContainText(
    'nordexpress[.]example'
  );
  await phone.getByRole('button', { name: 'Annulla' }).click();
  await phone.getByRole('button', { name: /Home/ }).click();
  await phone.getByRole('button', { name: 'Browser' }).click();
  await phone.getByRole('textbox', { name: 'Indirizzo' }).fill('https://nordexpress.example');
  await phone.getByRole('button', { name: 'Vai' }).click();
  await phone.getByRole('textbox', { name: 'Codice di tracciamento' }).fill('NX-482910');
  await phone.getByRole('button', { name: 'Cerca' }).click();
  await phone.getByRole('button', { name: /Home/ }).click();
  await phone.getByRole('button', { name: 'Messaggi' }).click();
  await phone.locator('.ph-thread').first().click();
  await phone.getByRole('button', { name: 'Elimina conversazione' }).click();
  await expect(page.getByRole('status').last()).toContainText('Decisione appropriata');
  await restart(page);
  // Analyst: URL scanner exists only here, and a hypothesis is required before closing.
  await page.getByRole('button', { name: 'Guarda come un analista' }).click();
  await phone
    .getByRole('button', { name: /tocca per aprire Messaggi/ })
    .first()
    .click();
  await phone.getByRole('button', { name: /info contatto/ }).click();
  await phone.getByRole('button', { name: /Home/ }).click();
  await phone.getByRole('button', { name: 'URL scanner' }).click();
  await phone.getByRole('textbox', { name: 'URL' }).fill('consegna-demo.example');
  await phone.getByRole('button', { name: 'Analizza' }).click();
  await expect(phone).toContainText('registrato 2 giorni fa');
  await phone.getByRole('button', { name: /Home/ }).click();
  await phone.getByRole('button', { name: 'Messaggi' }).click();
  await phone.locator('.ph-thread').first().click();
  await expect(phone.getByRole('button', { name: 'Elimina conversazione' })).toBeDisabled();
  await page.getByRole('button', { name: 'Registra l’ipotesi' }).click();
  await phone.getByRole('button', { name: 'Elimina conversazione' }).click();
  await expect(page.getByText('Manca una verifica da un canale indipendente')).toBeVisible();
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('button', { name: 'Repeat simulation' })).toBeVisible();
  expect(external).toEqual([]);
});

test('mobile phone pilot exposes observed evidence, restores focus and honors reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#sim/br-001');
  const phone = page.getByRole('group', { name: 'Telefono simulato' });
  const notebook = page.getByRole('complementary', { name: 'Taccuino delle prove' });
  await expect(notebook.getByRole('status')).toHaveText('Osservazioni: 0');
  await phone
    .getByRole('button', { name: /tocca per aprire Messaggi/ })
    .first()
    .click();
  await phone.getByRole('button', { name: /info contatto/ }).click();
  await expect(notebook.getByRole('status')).toHaveText('Osservazioni: 1');
  await phone.getByRole('button', { name: 'Visualizza dettagli' }).click();
  const dialog = phone.getByRole('group', { name: /Anteprima del collegamento|Link preview/ });
  await expect(dialog.getByRole('button', { name: 'Annulla' })).toBeFocused();
  await expect(notebook.getByRole('status')).toHaveText('Osservazioni: 2');
  await dialog.getByRole('button', { name: 'Annulla' }).click();
  await expect(phone.getByRole('button', { name: 'Visualizza dettagli' })).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await phone.getByRole('button', { name: 'Elimina conversazione' }).click();
  await expect(page.locator('.phone-result')).toBeFocused();
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await expect(notebook.getByRole('status')).toHaveText('Osservazioni: 0');
  await expect(page.getByRole('link', { name: 'Torna alla Pratica' })).toBeVisible();
});
