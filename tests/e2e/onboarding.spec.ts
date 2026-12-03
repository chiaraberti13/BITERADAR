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
  await page.getByRole('button', { name: 'Mostra come appare nel sorgente dell’email' }).click();
  const source = page.locator('.game-raw-headers');
  await expect(source).toContainText('Authentication-Results: mx.provider.example;');
  await expect(source).toContainText('dmarc=pass header.from=biblioteca.example');
  await expect(source).not.toContainText('Riepilogo autenticazione');
});

test('each simulated field says where to see it in a real mail client', async ({ page }) => {
  await page.goto('/#game');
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

test('the mail-client mock reveals what is visible, hidden or absent, and counts exploration', async ({ page }) => {
  await page.goto('/#game');
  const mock = page.locator('.mailmock');
  await expect(mock.getByText('Hai esplorato 0 punti su')).toBeVisible();
  await expect(mock.locator('.mm-addr')).toHaveCount(0);
  await mock.getByRole('button', { name: /Mittente/ }).click();
  await expect(mock.locator('.mm-addr')).toContainText('@biblioteca.example');
  await mock.getByRole('button', { name: /Link/ }).click();
  await expect(mock.locator('.mm-status')).toContainText('https://catalogo.biblioteca.example');
  await mock.getByRole('button', { name: /Risposta/ }).click();
  await expect(mock.locator('.mm-compose')).toContainText('prestiti@biblioteca.example');
  await mock.getByRole('button', { name: /Sorgente/ }).click();
  await expect(mock.locator('.mm-source')).toContainText('Authentication-Results');
  await mock.getByRole('button', { name: /Contesto/ }).click();
  await expect(mock.locator('#mm-detail')).toContainText('ciò che sai tu');
  await expect(mock.getByText('Hai esplorato 5 punti su 5.')).toBeVisible();
});

for (const width of [390, 1280]) {
  test(`the mail-client mock is accessible and fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#game');
    await page
      .locator('.mailmock')
      .getByRole('button', { name: /Mittente/ })
      .click();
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
    if (id === 'BR-25') await expect(mock.getByRole('img', { name: expected })).toBeVisible();
    await mock.getByRole('button', { name: /Sorgente/ }).click();
    if (id === 'BR-24') await expect(mock.locator('.mm-source')).toContainText('Nessun sorgente disponibile');
    else await expect(mock.locator('.mm-source')).toContainText('Message-ID:');
    if (id === 'BR-02') {
      await mock.locator('.mm-cta').hover();
      await expect(mock.locator('.mm-status')).toContainText('portale-az1enda.example');
      await expect(mock.locator('.mm-cta')).toContainText(expected);
    }
  });
}
