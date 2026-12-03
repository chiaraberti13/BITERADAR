import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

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
  await page.getByRole('button', { name: 'Switch to English' }).click();
  await expect(page.locator('summary', { hasText: 'What do these fields mean?' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close the explanation' })).toHaveAttribute('aria-expanded', 'true');
});

test('Trainer opens with purpose, a two-minute quick start and plain-language definitions', async ({ page }) => {
  await page.goto('/#trainer');
  await expect(page.getByRole('heading', { name: 'A che cosa serve e per chi' })).toBeVisible();
  await expect(page.getByText('Come si usa, passo per passo')).toBeVisible();
  await page.getByText('Le parole usate in questa pagina').click();
  await expect(page.getByText(/Un formato di testo per salvare i dati/)).toBeVisible();
  await page.getByText('Piano di una sessione da 45 minuti').click();
  await expect(page.getByText(/Pre-test individuale/)).toBeVisible();
});

test('the guide hub starts with a suggested path for newcomers', async ({ page }) => {
  await page.goto('/#guide');
  await expect(page.getByRole('heading', { name: 'Nuovo qui? Un percorso consigliato' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Allenati con Spot the Phish/ })).toHaveAttribute('href', '#game');
});

for (const hash of ['#game', '#trainer', '#guide'])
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
  await page.getByRole('button', { name: 'Mostra come appare nel sorgente dell’email' }).click();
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
  await page.goto('/');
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
  await mock.getByRole('button', { name: 'Che cosa so di questo messaggio?' }).click();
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
    while (day % 32 !== idx) day++;
    await page.clock.install({ time: day * 86400000 + 3600000 });
    await page.goto('/#game');
    await page.getByRole('button', { name: 'Sfida del giorno' }).click();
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

test('trainer writes the message text and sees it as webmail, in the preview and in the list', async ({ page }) => {
  await page.goto('/#trainer');
  await page.getByText('Aggiungi uno scenario con modulo guidato', { exact: true }).click();
  await page.getByRole('textbox', { name: 'Titolo (IT)', exact: true }).fill('Rimborso falso');
  await page.getByRole('textbox', { name: 'Situazione osservata (IT)', exact: true }).fill('Caso di prova.');
  await page.getByLabel(/Mittente simulato From/).fill('"Rimborsi" <info@rimborsi-veloci.example>');
  await page
    .getByLabel(/Esito Auth simulato/)
    .fill('spf=pass · dkim=pass · dmarc=pass (header.from=rimborsi-veloci.example)');
  await page.getByLabel(/URL osservato/).fill('https://pagamenti.rimborsi-veloci.example/ritira');
  await page.getByLabel('Oggetto del messaggio (IT)').fill('Hai diritto a un rimborso');
  await page.getByLabel('Testo del pulsante o link (IT)').fill('Ritira il rimborso');
  await page
    .getByLabel(/Testo del messaggio \(IT\)/)
    .fill('Gentile cliente, abbiamo calcolato un rimborso di 48,20 €.');
  const preview = page.locator('.trainer-live .mailmock');
  await expect(preview.getByText('Gentile cliente, abbiamo calcolato un rimborso di 48,20 €.')).toBeVisible();
  await expect(preview.locator('.mm-cta')).toHaveText('Ritira il rimborso');
  await page.getByRole('button', { name: 'Aggiungi al set JSON' }).click();
  const draft = JSON.parse(await page.getByRole('textbox', { name: 'JSON', exact: true }).inputValue());
  expect(draft.at(-1).mail.cta.href).toBe('https://pagamenti.rimborsi-veloci.example/ritira');
  await page.getByRole('button', { name: 'Anteprima webmail' }).last().click();
  await expect(page.locator('.trainer-preview .mm-subject')).toContainText('Hai diritto a un rimborso');
});

test('facilitator can project the case as webmail', async ({ page }) => {
  await page.goto('/#trainer');
  await page.getByText('Mostra il messaggio come webmail (da proiettare)', { exact: true }).click();
  await expect(page.locator('details .mailmock .mm-subject')).toBeVisible();
});

test('Reply explains in plain words when the answer would go to a different domain', async ({ page }) => {
  let day = 20000;
  while (day % 32 !== 9) day++;
  await page.clock.install({ time: day * 86400000 + 3600000 });
  await page.goto('/#game');
  await page.getByRole('button', { name: 'Sfida del giorno' }).click();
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
  await nav.getByRole('button', { name: 'Checklist e fonti' }).click();
  await expect(page.locator('#g-checklist h2').first()).toBeFocused();
  await expect(page).toHaveURL(/#guide\/what-is-phishing$/);
});
