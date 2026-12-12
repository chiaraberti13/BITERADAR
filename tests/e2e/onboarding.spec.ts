import { expect, test } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { setScheme } from './helpers';

test('Spot the Phish explains itself, its clue fields and its answers to a first-time visitor', async ({ page }) => {
  await page.goto('/#game');
  const help = page.locator('#game-help');
  await expect(help).toBeHidden();
  await page.getByRole('button', { name: 'Come funziona?' }).click();
  await expect(help).toBeVisible();
  await expect(help.getByText('È un allenamento senza rischi.')).toBeVisible();
  await expect(help.getByText('Campagna awareness')).toBeVisible();
  await page.locator('summary', { hasText: 'Riepilogo dei dati in tabella' }).click();
  await page.locator('summary', { hasText: 'Che cosa significano questi campi?' }).click();
  await expect(page.getByText(/SPF: il server era autorizzato/)).toBeVisible();
  await page.getByText('Che differenza c’è tra le tre risposte?').click();
  await expect(page.getByText(/spesso la risposta giusta/)).toBeVisible();
  await page.getByRole('button', { name: 'Legittima', exact: true }).click();
  await page.getByText('Che cosa significano questi passi?').click();
  await expect(page.getByText(/Fermati e controlla con un altro canale/)).toBeVisible();
  await page.getByRole('button', { name: /EN · English/ }).click();
  await expect(page.locator('summary', { hasText: 'What do these fields mean?' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close the explanation' })).toHaveAttribute('aria-expanded', 'true');
});

test('the guide hub starts with a suggested path for newcomers', async ({ page }) => {
  await page.goto('/#guide');
  await expect(page.getByRole('heading', { name: 'Nuovo qui? Un percorso consigliato' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Allenati con Spot the Phish/ })).toHaveAttribute('href', '#game');
});

for (const hash of ['#game', '#guide'])
  for (const width of [390, 1280])
    test(`help content stays accessible and fits at ${width}px on ${hash}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 850 });
      await page.goto('/' + hash);
      for (const toggle of await page.locator('button.help-toggle').all()) await toggle.click();
      for (const summary of await page.locator('details > summary').all()) await summary.click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(scan.violations).toEqual([]);
    });

test('the simulated source shows the real header notation, not an invented summary', async ({ page }) => {
  await page.goto('/#game');
  await page.locator('summary', { hasText: 'Riepilogo dei dati in tabella' }).click();
  await page.getByRole('button', { name: 'Sorgente', exact: true }).click();
  const source = page.locator('.game-raw-headers');
  await expect(source).toContainText('Authentication-Results: mx.provider.example;');
  await expect(source).toContainText('dmarc=pass header.from=biblioteca.example');
  await expect(source).not.toContainText('Riepilogo autenticazione');
});

test('each simulated field says where to see it in a real mail client', async ({ page }) => {
  await page.goto('/#game');
  await page.locator('summary', { hasText: 'Riepilogo dei dati in tabella' }).click();
  const fields = page.locator('.game-telemetry');
  await expect(fields.getByText(/Passa il mouse sul link/)).toBeVisible();
  await expect(fields.getByText(/Solo nel sorgente: riga «Authentication-Results»/)).toBeVisible();
  await expect(fields.getByText(/Non è scritto nel messaggio: lo sai tu/)).toBeVisible();
});

test('the analyzer explanation sits above the input, not below the results', async ({ page }) => {
  await page.goto('/#analyzer');
  const panel = page.locator('details.onboarding-panel');
  const input = page.locator('.input-card');
  const [p, i] = [await panel.boundingBox(), await input.boundingBox()];
  expect(p && i && p.y < i.y).toBe(true);
});

test('the webmail mock lets you use real controls and answers with a note under each one', async ({ page }) => {
  await page.goto('/#game');
  const mock = page.locator('.mailmock');
  await expect(mock.getByText('Hai esplorato 0 punti su 5.')).toBeVisible();
  await expect(mock.locator('.mm-card')).toHaveCount(0);
  await mock.locator('.mm-name').click();
  await expect(mock.locator('.mm-card .mm-addr')).toContainText('@biblioteca.example');
  await expect(mock.locator('.mm-coach-from')).toBeVisible();
  await mock.locator('.mm-cta').hover();
  await expect(mock.locator('.mm-status')).toContainText('https://catalogo.biblioteca.example');
  await mock.locator('.mm-cta').click();
  await expect(mock.locator('.mm-coach-link')).toContainText('Che cosa fai');
  await mock.getByRole('button', { name: /Rispondi/ }).click();
  await expect(mock.locator('.mm-compose')).toContainText('prestiti@biblioteca.example');
  await expect(mock.locator('.mm-coach-reply')).toContainText('lo stesso mittente');
  await mock.getByRole('button', { name: /Altro/ }).click();
  await mock.getByRole('button', { name: 'Mostra originale' }).click();
  await expect(mock.locator('.mm-source')).toContainText('Authentication-Results');
  await mock.getByRole('button', { name: 'Indizi', exact: true }).click();
  await expect(mock.locator('.mm-coach-context')).toContainText('ciò che sai già');
  await expect(mock.getByText('Hai esplorato 5 punti su 5.')).toBeVisible();
});

test('no numbered markers remain and hints can be switched off', async ({ page }) => {
  await page.goto('/#game');
  const mock = page.locator('.mailmock');
  await expect(mock.locator('.mm-num, .mm-hot')).toHaveCount(0);
  await expect(mock.locator('.is-hint').first()).toBeVisible();
  await mock.getByLabel('Evidenzia che cosa si può provare').uncheck();
  await expect(mock.locator('.is-hint')).toHaveCount(0);
});

for (const width of [390, 1280]) {
  test(`the mail-client mock is accessible and fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#game');
    await page.locator('.mailmock').locator('.mm-name').click();
    const results = await new AxeBuilder({ page })
      .include('.mailmock')
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
    const over = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(over).toBe(false);
  });
}

for (const [idx, id, expected] of [
  [24, 'BR-25', /Codice QR simulato/],
  [23, 'BR-24', /Nessun sorgente disponibile/],
  [1, 'BR-02', /portale-azienda\.example\/reset/]
] as const) {
  test(`${id}: the mock renders a realistic message and its own source`, async ({ page }) => {
    let day = 20000;
    while (day % 111 !== idx) day++;
    await page.clock.install({ time: day * 86400000 + 3600000 });
    await page.goto('/#game');
    await openSettings(page);
    await page.getByRole('button', { name: 'Sfida', exact: true }).click();
    const mock = page.locator('.mailmock');
    await expect(mock.locator('.mm-body')).not.toBeEmpty();
    if (id === 'BR-25') await expect(mock.getByRole('button', { name: expected })).toBeVisible();
    await mock.getByRole('button', { name: /Altro/ }).click();
    await mock.getByRole('button', { name: 'Mostra originale' }).click();
    if (id === 'BR-24') await expect(mock.locator('.mm-source')).toContainText('Nessun sorgente disponibile');
    else await expect(mock.locator('.mm-source')).toContainText('Message-ID:');
    if (id === 'BR-02') {
      await mock.locator('.mm-cta').hover();
      await expect(mock.locator('.mm-status')).toContainText('portale-az1enda.example');
      await expect(mock.locator('.mm-cta')).toContainText(expected);
    }
  });
}

test('the mock is a webmail with a toolbar whose decorative buttons say they do nothing', async ({ page }) => {
  await page.goto('/#game');
  const mock = page.locator('.mailmock');
  await expect(mock.locator('.mm-folders')).toContainText('Posta in arrivo');
  await mock.getByRole('button', { name: /Segnala phishing/ }).click();
  await expect(mock.locator('.mm-toast')).toContainText('non fa nulla');
});

test('Reply explains in plain words when the answer would go to a different domain', async ({ page }) => {
  let day = 20000;
  while (day % 111 !== 9) day++;
  await page.clock.install({ time: day * 86400000 + 3600000 });
  await page.goto('/#game');
  await openSettings(page);
  await page.getByRole('button', { name: 'Sfida', exact: true }).click();
  const mock = page.locator('.mailmock');
  await mock.getByRole('button', { name: /Rispondi/ }).click();
  await expect(mock.locator('.mm-compose')).toContainText('cassa@fornltore-pay.example');
  await expect(mock.locator('.mm-coach-reply')).toContainText('ATTENZIONE');
  await expect(mock.locator('.mm-coach-reply')).toContainText('I due domini sono diversi');
});

test('guide article has an in-page contents nav that moves to the section', async ({ page }) => {
  await page.goto('/#guide/what-is-phishing');
  const nav = page.getByRole('navigation', { name: /In questa pagina|On this page/ });
  await expect(nav).toBeVisible();
  await nav.getByRole('button', { name: 'Fonti', exact: true }).click();
  await expect(page.locator('#g-checklist h2').first()).toBeFocused();
  await expect(page).toHaveURL(/#guide\/what-is-phishing$/);
});

async function openSettings(page: import('@playwright/test').Page) {
  // On phones the settings panel starts closed so that the case comes first.
  await page.locator('.game-settings').waitFor();
  if ((await page.locator('.game-settings:not([open])').count()) > 0)
    await page.locator('.game-settings > summary').click();
}

async function openDaily(page: import('@playwright/test').Page, idx: number) {
  let day = 20000;
  while (day % 111 !== idx) day++;
  await page.clock.install({ time: day * 86400000 + 3600000 });
  await page.goto('/#game');
  await openSettings(page);
  await page.getByRole('button', { name: 'Sfida', exact: true }).click();
}

test('SMS case: the phone shows the shortened link and never opens it', async ({ page }) => {
  await openDaily(page, 48); // BR-49
  const phone = page.locator('.phone-sms');
  await expect(phone).toBeVisible();
  await phone.getByRole('button', { name: /brevi\.example/ }).click();
  await expect(phone.locator('.ph-urlbar')).toContainText('https://brevi.example/k9Pq');
  await expect(page.locator('.mm-coach-link')).toContainText('accorciato');
  await expect(page.locator('.ph-msg a')).toHaveCount(0);
  await phone.getByRole('button', { name: 'Altro' }).click();
  await phone.getByRole('menuitem', { name: 'Segnala e blocca' }).click();
  await expect(page.locator('.mm-coach-report')).toContainText('Segnala e blocca');
});

test('WhatsApp case: contact info, reply note, voice transcript and outside clue', async ({ page }) => {
  await openDaily(page, 53); // BR-54
  const phone = page.locator('.phone-whatsapp');
  await phone.locator('.ph-who').click();
  await expect(phone.locator('.ph-info')).toContainText('Non è nei tuoi contatti');
  await phone.getByRole('button', { name: 'Scrivi un messaggio' }).click();
  await expect(page.locator('.mm-coach-reply')).toContainText('Che cosa succede se rispondi');
  await page.getByRole('button', { name: 'Indizi', exact: true }).click();
  await expect(page.locator('.mm-coach-context')).toContainText('non ti ha avvisato');
  await openDaily(page, 58); // BR-59: voice note
  await page
    .locator('.phone-whatsapp')
    .getByRole('button', { name: /Ascolta/ })
    .click();
  await expect(page.locator('.ph-transcript')).toContainText('bonifico');
});

for (const width of [390, 1280])
  test(`the chat simulation is accessible and fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await openDaily(page, 54);
    await page.locator('.phone .ph-who').click();
    const results = await new AxeBuilder({ page })
      .include('.chatmock')
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
  });

test('practice mode lets you choose SMS or WhatsApp and shows the phone', async ({ page }) => {
  await page.goto('/#game');
  await page.getByLabel('Tipo di messaggio').selectOption('whatsapp');
  await expect(page.locator('.phone-whatsapp')).toBeVisible();
  await page.getByLabel('Tipo di messaggio').selectOption('sms');
  await expect(page.locator('.phone-sms')).toBeVisible();
  await page.getByLabel('Tipo di messaggio').selectOption('email');
  await expect(page.locator('.mm-window')).toBeVisible();
});

test('practice mode also offers Messenger and Telegram phones', async ({ page }) => {
  await page.goto('/#game');
  await page.getByLabel('Tipo di messaggio').selectOption('messenger');
  await expect(page.locator('.phone-messenger')).toBeVisible();
  await page.getByLabel('Tipo di messaggio').selectOption('telegram');
  await expect(page.locator('.phone-telegram')).toBeVisible();
});

for (const [idx, label] of [
  [60, 'Messenger'],
  [67, 'Telegram group']
] as const)
  for (const width of [390, 1280])
    test(`${label} simulation is accessible and fits at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await openDaily(page, idx);
      await page.locator('.phone .ph-who').click();
      const results = await new AxeBuilder({ page })
        .include('.chatmock')
        .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
        .analyze();
      expect(results.violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    });

test('clicking outside the webmail or phone closes the open notes, and so does Escape', async ({ page }) => {
  await openDaily(page, 9);
  const mock = page.locator('.mailmock');
  await mock.locator('.mm-name').click();
  await expect(mock.locator('.mm-coach')).toBeVisible();
  await page.locator('h1, h2').first().click();
  await expect(mock.locator('.mm-coach')).toHaveCount(0);
  await mock.locator('.mm-name').click();
  await page.keyboard.press('Escape');
  await expect(mock.locator('.mm-coach')).toHaveCount(0);
  await openDaily(page, 48);
  await page.locator('.phone .ph-who').click();
  await expect(page.locator('.mm-coach')).toBeVisible();
  await page.locator('h1, h2').first().click();
  await expect(page.locator('.mm-coach')).toHaveCount(0);
});

test('practice mode has a QR code filter and all buttons share one corner radius', async ({ page }) => {
  await page.goto('/#game');
  await page.getByLabel('Tipo di messaggio').selectOption('qr');
  await expect(page.locator('.mm-window')).toBeVisible();
  await expect(page.locator('.mm-qrbtn').first()).toBeVisible();
  const radii = await page.evaluate(() => [
    ...new Set(
      [...document.querySelectorAll('main button, .mm-window button')].map((b) => getComputedStyle(b).borderRadius)
    )
  ]);
  expect(radii).toEqual(['8px']);
});

test('IT | EN and sun | moon controls switch language and theme and remember the choice', async ({ page }) => {
  await page.goto('/#analyzer');
  const html = page.locator('html');
  await page.getByRole('button', { name: 'Modalità scura' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Modalità scura' })).toHaveAttribute('aria-pressed', 'true');
  // A fresh navigation instead of reload(): Playwright's Firefox can hang on reload under a service worker.
  await page.goto('about:blank');
  await page.goto('/#analyzer');
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Modalità chiara' }).click();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: /EN · English/ }).click();
  await expect(page.getByRole('button', { name: 'Dark mode' })).toBeVisible();
  await expect(page.getByRole('button', { name: /EN · English/ })).toHaveAttribute('aria-pressed', 'true');
});

test('the theme follows the operating system until you choose one (dark by default, light only when the OS asks)', async ({
  browser
}) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await setScheme(page, 'dark');
  await page.goto('/#analyzer');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await ctx.close();
  const lightCtx = await browser.newContext();
  const lightPage = await lightCtx.newPage();
  await setScheme(lightPage, 'light');
  await lightPage.goto('/#analyzer');
  await expect(lightPage.locator('html')).toHaveAttribute('data-theme', 'light');
  await lightCtx.close();
});

for (const route of ['#analyzer', '#game', '#guide', '#guide/qr-codes-and-quishing'])
  for (const width of [390, 1280])
    test(`dark theme passes axe and fits at ${width}px on ${route}`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await ctx.newPage();
      await setScheme(page, 'dark');
      await page.goto('/' + route);
      await page.locator('main h1:visible, main h2:visible').first().waitFor();
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
      expect(results.violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
      await ctx.close();
    });

test('dark theme keeps the simulated webmail and phone readable', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  for (const idx of [9, 48, 66]) {
    const page = await ctx.newPage();
    await setScheme(page, 'dark');
    await page.clock.install({
      time: (() => {
        let d = 20000;
        while (d % 111 !== idx) d++;
        return d * 86400000 + 3600000;
      })()
    });
    await page.goto('/#game');
    await openSettings(page);
    await page.getByRole('button', { name: 'Sfida', exact: true }).click();
    await page.locator('.mm-name, .ph-who').first().click();
    await page.waitForTimeout(400); // let colour transitions settle before measuring contrast
    const results = await new AxeBuilder({ page })
      .include('.mailmock')
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  }
  await ctx.close();
});

test('on a phone, cards of the same list share one size and stage boxes share one width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  const sizes = async (selector: string) =>
    page.evaluate(
      (s) => [
        ...new Set(
          [...document.querySelectorAll(s)].map((e) => {
            const r = e.getBoundingClientRect();
            return `${Math.round(r.width)}x${Math.round(r.height)}`;
          })
        )
      ],
      selector
    );
  await page.goto('/#overview');
  await page.waitForSelector('.door');
  expect(await sizes('.door')).toHaveLength(1);
  expect(await sizes('.explore-list .card')).toHaveLength(1);
  await page.goto('/#game');
  await page.waitForSelector('.mailmock');
  const widths = await page.evaluate(() =>
    ['.mm-detail', '.mm-window', '.mm-outside'].map((s) =>
      Math.round(document.querySelector(s)?.getBoundingClientRect().width ?? 0)
    )
  );
  expect(new Set(widths).size).toBe(1);
});
