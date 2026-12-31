import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
test('local analysis, isolated body, redacted report and clearing', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith('http://127.0.0.1:4173/')) external.push(r.url());
  });
  await page.goto('/#analyzer');
  await page.getByRole('button', { name: 'Testo', exact: true }).click();
  const message = [
    'Authentication-Results: in1-smtp.messagingengine.com; dmarc=fail header.from=riva.example',
    'Received: from relay.example by in1-smtp.messagingengine.com',
    'From: me@riva.example',
    'To: learner@lab.example',
    'Content-Type: text/html',
    '',
    '<p>Documento</p><img src="https://images.example/photo"><a href="https://portal.example/?token=private">https://read.example</a>'
  ].join('\r\n');
  await page.getByLabel('Email grezza o header originali').fill(message);
  await page.getByRole('button', { name: 'Analizza messaggio' }).click();
  await expect(page.getByRole('heading', { name: 'Segnali forti di rischio' })).toBeVisible();
  await page.getByRole('button', { name: 'Messaggio', exact: true }).click();
  await page.getByRole('button', { name: 'Vista HTML isolata' }).click();
  await expect(page.frameLocator('iframe').locator('body')).toContainText('Documento');
  await expect(page.frameLocator('iframe').locator('img,a,form,script,style')).toHaveCount(0);
  await page.getByRole('button', { name: 'Report', exact: true }).click();
  const preview = page.getByLabel('Anteprima modificabile');
  await expect(preview).not.toHaveValue(/learner@|token=private/);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Markdown' }).click();
  expect((await download).suggestedFilename()).toBe('biteradar.md');
  await page.getByRole('button', { name: 'Cancella analisi' }).click();
  await expect(preview).toHaveCount(0);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toMatch(/riva|learner|token/);
  expect(external).toEqual([]);
});
test('daily result, bilingual controls and PNG', async ({ page }) => {
  await page.goto('/#game');
  await page.getByRole('button', { name: /EN · English/ }).click();
  await page.getByRole('button', { name: 'Challenge', exact: true }).click();
  await page.getByRole('button', { name: 'Insufficient evidence' }).click();
  await page.getByRole('button', { name: 'Pause and verify through a separate channel' }).click();
  await page.getByRole('button', { name: /Abbastanza|Fairly/ }).click();
  await page.getByRole('button', { name: 'View result' }).click();
  await expect(page.getByText(/BiteRadar · Daily/)).toBeVisible();
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'PNG' }).click();
  expect((await event).suggestedFilename()).toBe('biteradar-score.png');
});
for (const width of [390, 768, 1280])
  test('keyboard and axe at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/#analyzer');
    await page.waitForLoadState('networkidle');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Vai al contenuto' })).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(scan.violations).toEqual([]);
  });

test('offline reload can analyse an Outlook message without storing it', async ({ page, context, browserName }) => {
  // Playwright's Firefox does not serve service-worker responses once the context is offline.
  test.skip(browserName !== 'chromium', 'setOffline + service worker is unsupported by Playwright Firefox/WebKit');
  await page.goto('/#analyzer');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise((resolve) =>
        navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true })
      );
  });
  await context.setOffline(true);
  await page.reload();
  await page.locator('input[type=file]').setInputFiles('tests/corpus/receipt.msg');
  await page.getByRole('button', { name: 'Analizza messaggio' }).click();
  await expect(page.getByRole('heading', { name: 'Nessun segnale evidente rilevato' })).toBeVisible();
  await page.getByRole('button', { name: 'IOC / DNS' }).click();
  await expect(page.getByText(/note\.txt/)).toBeVisible();
  const urls = await page.evaluate(async () => {
    const names = await caches.keys();
    const c = await caches.open(names.find((n) => n.startsWith('biteradar-assets-'))!);
    return (await c.keys()).map((k) => k.url);
  });
  expect(
    urls.every(
      (url) => new URL(url).origin === 'http://127.0.0.1:4173' && !url.includes('?') && !url.includes('receipt')
    )
  ).toBe(true);
});
test('results, report and game expose accessible controls', async ({ page }) => {
  await page.goto('/#analyzer');
  await page.getByRole('button', { name: /Conferma biblioteca/ }).click();
  const verdict = page.getByRole('heading', { name: 'Nessun segnale evidente rilevato' });
  await expect(verdict).toBeVisible();
  const check = async () =>
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual(
      []
    );
  await check();
  const report = page.getByRole('button', { name: 'Report', exact: true });
  await report.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('textbox', { name: 'Anteprima modificabile' })).toBeVisible();
  await page.waitForTimeout(400); // let the pressed-button colour transition finish before measuring contrast
  await check();
  await page.getByRole('link', { name: 'Pratica', exact: true }).click();
  await page.getByText('Percorsi consigliati e altri strumenti').click();
  await page.getByRole('link', { name: 'Apri Spot the Phish' }).click();
  const choice = page.getByRole('button', { name: 'Legittima', exact: true });
  await choice.focus();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: /Prosegui dal canale ufficiale/ }).click();
  await page.getByRole('button', { name: /Abbastanza|Fairly/ }).click();
  await expect(page.getByRole('heading', { name: /Risposta motivata/ })).toBeVisible();
  await check();
});

test('outcome and coverage update the existing live region and clear with the analysis', async ({ page }) => {
  await page.goto('/#analyzer');
  const status = page.getByRole('status');
  await expect(status).toBeEmpty();
  await page.getByRole('button', { name: 'Conferma biblioteca' }).click();
  await expect(status).toHaveText(/Nessun segnale evidente rilevato.*From e Received presenti.*ricevente disponibile/);
  await page.getByRole('button', { name: 'Estratto incompleto' }).click();
  await expect(status).toHaveText(/Dati insufficienti.*From o Received mancanti.*ricevente non disponibile/);
  await page.getByRole('button', { name: 'Cancella analisi' }).click();
  await expect(status).toBeEmpty();
});

test('mobile navigation follows the keyboard and returns focus when dismissed', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#analyzer');
  const menu = page.getByRole('button', { name: 'Apri il menu' });
  await menu.focus();
  await page.keyboard.press('Enter');
  // The drawer moves focus to its first control (close) once it has opened.
  await expect(page.getByRole('dialog').getByRole('button').first()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Dashboard' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog').getByRole('button').first()).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Manuale', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(page).toHaveURL(/#guide$/);
});

test('an unresponsive DNS lookup times out and can be retried', async ({ page }) => {
  await page.route('https://cloudflare-dns.com/dns-query?**', () => {});
  await page.goto('/#analyzer');
  await page.getByRole('button', { name: 'Conferma biblioteca' }).click();
  await page.getByRole('button', { name: 'IOC / DNS' }).click();
  await page.clock.install();
  const lookup = page.getByRole('button', { name: /Consulta DNS per/ });
  await lookup.click();
  await expect(lookup).toBeDisabled();
  await expect(page.getByText('Consultazione DNS in corso…')).toBeVisible();
  await page.clock.fastForward(8001);
  await expect(page.getByText('La consultazione DNS ha superato il limite di tempo. Riprova.')).toBeVisible();
  await expect(lookup).toBeEnabled();
});

test.describe('analysis recovery', () => {
  test.use({ serviceWorkers: 'block' });

  test('a failed worker load is distinct from an incomplete message and can be retried', async ({ page }) => {
    const worker = '**/assets/parser.worker-*.js';
    await page.route(worker, (route) => route.abort(), { times: 1 });
    await page.goto('/#analyzer');
    await page.getByRole('button', { name: 'Estratto incompleto' }).click();
    await expect(page.getByRole('alert')).toContainText('Impossibile avviare l’analisi locale');
    const retry = page.getByRole('button', { name: 'Analizza messaggio' });
    await expect(retry).toBeEnabled();
    await retry.click();
    await expect(
      page.getByRole('region', { name: 'Risultato' }).getByRole('heading', { name: /Dati insufficienti/ })
    ).toBeVisible();
    await expect(page.getByRole('alert')).toHaveCount(0);
  });

  test('cancelling the worker preserves input, restores focus and permits a fresh result', async ({ page }) => {
    await page.route('**/assets/parser.worker-*.js', () => {}, { times: 1 });
    await page.goto('/#analyzer');
    await page.getByRole('button', { name: 'Estratto incompleto' }).click();
    await expect(page.locator('.analysis-phase')).toContainText('Elaborazione locale del messaggio e delle evidenze');
    await page.getByRole('button', { name: 'Annulla elaborazione' }).click();
    await expect(page.getByRole('status')).toContainText('Elaborazione annullata');
    await expect(page.getByLabel('Email grezza o header originali')).toHaveValue('Puoi verificare questo messaggio?');
    const retry = page.getByRole('button', { name: 'Analizza messaggio' });
    await expect(retry).toBeFocused();
    await expect(page.getByRole('region', { name: 'Risultato' })).toHaveCount(0);
    await retry.click();
    await expect(
      page.getByRole('region', { name: 'Risultato' }).getByRole('heading', { name: /Dati insufficienti/ })
    ).toBeVisible();
    await expect(page.locator('.coverage-map')).toContainText('Non richiesta');
    await expect(page.locator('.coverage-map')).toContainText('Dati assenti o non disponibili');
    await expect(page.getByRole('button', { name: 'Annulla elaborazione' })).toHaveCount(0);
  });

  test('an analysis timeout preserves the input and re-enables analysis', async ({ page }) => {
    await page.route('**/assets/parser.worker-*.js', () => {});
    await page.goto('/#analyzer');
    await page.clock.install();
    await page.getByRole('button', { name: 'Estratto incompleto' }).click();
    await expect(page.getByRole('button', { name: /Analisi in corso/ })).toBeDisabled();
    await page.clock.fastForward(6001);
    await expect(page.getByRole('alert')).toContainText('L’analisi ha superato il limite di tempo');
    await expect(page.getByLabel('Email grezza o header originali')).toHaveValue('Puoi verificare questo messaggio?');
    await expect(page.getByRole('button', { name: 'Analizza messaggio' })).toBeEnabled();
  });
});

test('game feedback updates an existing status and advancing focuses the next heading', async ({
  page,
  browserName
}) => {
  await page.goto('/#game');
  const card = page.locator('.game-card');
  const status = card.getByRole('status');
  await expect(status).toBeEmpty();
  const originalStatus = await status.elementHandle();
  await card.getByRole('button', { name: 'Legittima', exact: true }).press('Enter');
  await expect(card.getByRole('heading', { name: 'Qual è il prossimo passo più sicuro?' })).toBeFocused();
  await card.getByRole('button', { name: /Prosegui dal canale ufficiale/ }).press('Enter');
  await card.getByRole('button', { name: /Abbastanza/ }).press('Enter');
  await expect(status.getByRole('heading', { name: /Risposta motivata/ })).toBeVisible();
  expect(await status.evaluate((node, original) => node === original, originalStatus)).toBe(true);
  await page.keyboard.press('Tab');
  // WebKit restarts sequential focus from the document once the pressed option unmounts (tracked in ROADMAP AF-04).
  if (browserName !== 'webkit') {
    await expect(card.getByRole('button', { name: /Prossimo caso/ })).toBeFocused();
  } else await card.getByRole('button', { name: /Prossimo caso/ }).focus();
  await page.keyboard.press('Enter');
  await expect(card.getByRole('heading', { level: 2 })).toBeFocused();
  await expect(status).toBeEmpty();

  await page.getByRole('button', { name: 'Campagna', exact: true }).click();
  await card.getByRole('button', { name: 'Legittima', exact: true }).press('Enter');
  await expect(card.getByRole('heading', { name: 'Qual è il prossimo passo più sicuro?' })).toBeFocused();
  await card.getByRole('button', { name: /Prosegui dal canale ufficiale/ }).press('Enter');
  await expect(status).toHaveText('Risposta registrata.');
  await expect(card.getByRole('heading', { name: /Risposta motivata/ })).toHaveCount(0);
});

test('DNS evidence distinguishes a missing name from a failed lookup and retains the query time', async ({
  page,
  browserName
}) => {
  test.skip(
    browserName === 'webkit',
    'Playwright WebKit does not route fetches made from workers, so DNS cannot be mocked'
  );
  await page.route('https://cloudflare-dns.com/dns-query?**', (route) => {
    const name = new URL(route.request().url()).searchParams.get('name') ?? '';
    return name.startsWith('_dmarc.')
      ? route.fulfill({ contentType: 'application/dns-json', body: JSON.stringify({ Status: 3 }) })
      : route.abort();
  });
  await page.goto('/#analyzer');
  await page.getByRole('button', { name: 'Conferma biblioteca' }).click();
  await page.getByRole('button', { name: 'IOC / DNS' }).click();
  await page.getByRole('button', { name: /Consulta DNS per/ }).click();
  await expect(page.getByText(/Il nome interrogato non esiste/)).toBeVisible();
  await expect(page.getByText(/Consultazione non riuscita/)).toBeVisible();
  const stamp = await page.locator('time').last().getAttribute('datetime');
  await page.getByRole('button', { name: /EN · English/ }).click();
  await expect(page.getByText(/Queried name does not exist/)).toBeVisible();
  await expect(page.locator('time').last()).toHaveAttribute('datetime', stamp!);
});
