import { expect, test } from './fixtures';
import AxeBuilder from '@axe-core/playwright';

test('guide practice reveals the local solution on demand in both languages', async ({ page }) => {
  await page.goto('/#guide');
  await page.getByRole('button', { name: /^Base/ }).click();
  await page.getByRole('link', { name: /Come leggere gli header originali/ }).click();
  const beginner = page.getByRole('region', { name: 'Caso pratico' });
  await expect(beginner).toBeVisible();
  const beginnerSolution = beginner.getByText(/^Chiedi il file originale/);
  await expect(beginnerSolution).toBeHidden();
  await beginner.getByText('Confronta la tua risposta').press('Enter');
  await expect(beginnerSolution).toBeVisible();

  await page.goto('/#guide/authentication');
  await page.getByRole('button', { name: /EN · English/ }).click();
  const advanced = page.getByRole('region', { name: 'Practice case' });
  const advancedSolution = advanced.getByText(/^No\. DMARC requires/);
  await expect(advancedSolution).toBeHidden();
  await advanced.getByText('Compare your answer').press('Enter');
  await expect(advancedSolution).toBeVisible();

  await page.goto('/learn/en/authentication/');
  const staticSolution = page.getByText(/^No\. DMARC requires/);
  await expect(staticSolution).toBeHidden();
  await page.getByText('Compare your answer').press('Enter');
  await expect(staticSolution).toBeVisible();
});

test('forensic exercise separates delivery evidence from today’s DNS in both guide formats', async ({ page }) => {
  await page.goto('/#guide/forensic-triage');
  const practice = page.getByRole('region', { name: 'Caso pratico' });
  await expect(practice.getByText('Lunedì 18 maggio, 09:14 UTC')).toBeVisible();
  await expect(practice.getByText('Oggi, 20 maggio, 11:05 UTC')).toBeVisible();
  await expect(practice.getByText(/v=DMARC1; p=reject/)).toBeVisible();
  await expect(practice.getByRole('listitem')).toHaveCount(2);
  const solution = practice.getByText(/^Scegli la seconda frase/);
  await expect(solution).toBeHidden();
  await practice.getByText('Confronta la tua risposta').press('Enter');
  await expect(solution).toBeVisible();
  await practice.getByRole('link', { name: 'SPF, DKIM, DMARC, allineamento e ruolo di ARC' }).click();
  await expect(page.getByRole('heading', { name: 'SPF, DKIM, DMARC, allineamento e ruolo di ARC' })).toBeVisible();

  await page.goto('/learn/en/forensic-triage/');
  await expect(page.getByRole('heading', { name: 'Key concepts' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Common myths vs reality' })).toBeVisible();
  await expect(page.getByText('Monday 18 May, 09:14 UTC')).toBeVisible();
  await expect(page.getByText('Today, 20 May, 11:05 UTC')).toBeVisible();
  await expect(page.getByText(/v=DMARC1; p=reject/)).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: /The receiver reported dmarc=fail/ })).toBeVisible();
  const staticSolution = page.getByText(/^Choose the second statement/);
  await expect(staticSolution).toBeHidden();
  await page.getByText('Compare your answer').press('Enter');
  await expect(staticSolution).toBeVisible();
  await expect(page.getByRole('link', { name: 'SPF, DKIM, DMARC, alignment and the role of ARC' })).toHaveAttribute(
    'href',
    '/learn/en/authentication/'
  );
});

test('a guide opens its own synthetic example only after explicit replacement of the current report', async ({
  page
}) => {
  await page.goto('/#analyzer');
  await page.getByRole('button', { name: 'Conferma biblioteca' }).click();
  await page.getByRole('button', { name: 'Report', exact: true }).click();
  const preview = page.getByRole('textbox', { name: 'Anteprima modificabile' });
  await preview.fill('Bozza di prova da conservare');
  await page.getByRole('link', { name: 'Manuale', exact: true }).click();
  await expect(preview).toBeHidden();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.print-report')).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await page.getByRole('link', { name: /Verificare un cambio di IBAN/ }).click();
  const exampleLink = page.getByRole('link', { name: 'Apri l’esempio sintetico nell’analizzatore' });
  await expect(exampleLink).toHaveAttribute('href', '#analyzer/sample/finance-request');
  await exampleLink.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Esempio dalla guida · Richiesta amministrativa' })).toBeVisible();
  await expect(preview).toHaveValue('Bozza di prova da conservare');
  await page.getByRole('button', { name: 'Mantieni il mio messaggio' }).click();
  await expect(page).toHaveURL(/#analyzer$/);
  await expect(preview).toHaveValue('Bozza di prova da conservare');

  await page.goto('/#analyzer/sample/finance-request');
  await expect(preview).toHaveValue('Bozza di prova da conservare');
  await page.getByRole('button', { name: 'Sostituisci il messaggio e analizza l’esempio' }).click();
  await expect(page.getByRole('heading', { name: /Elementi sospetti da verificare/ })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Email grezza o header originali' })).toHaveValue(
    /Richiesta amministrativa/
  );
  await page.getByRole('button', { name: 'Report', exact: true }).click();
  await expect(preview).not.toHaveValue('Bozza di prova da conservare');
});

test('a static guide deep-links to the right sample and permits English analysis', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto('/learn/en/authentication/');
  await page.getByRole('link', { name: 'Open the synthetic example in the analyzer' }).click();
  await expect(page).toHaveURL(/#analyzer\/sample\/newsletter$/);
  await page.getByRole('button', { name: /EN · English/ }).click();
  await expect(page.getByRole('heading', { name: 'Example from the guide · Newsletter' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(scan.violations).toEqual([]);
  await page.getByRole('button', { name: 'Analyze the example' }).click();
  await expect(page.getByRole('heading', { name: /No obvious signal detected/ })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Raw email or original headers' })).toHaveValue(
    /This week’s programme/
  );
});

test('guides carry worked examples and technical references that stay readable and accessible', async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/#guide/authentication');
    await page.getByRole('button', { name: /EN · English|IT · Italiano/ }).first();
    if (await page.getByRole('button', { name: /EN · English/ }).count())
      await page.getByRole('button', { name: /EN · English/ }).click();
    const example = page.locator('.guide-example').first();
    await expect(example.getByText('Authentication-Results: mx.provider.example;')).toBeVisible();
    await example.locator('pre').focus();
    await expect(example.locator('pre')).toBeFocused();
    await expect(page.getByRole('heading', { name: 'Technical references' })).toBeVisible();
    await expect(page.getByRole('link', { name: /RFC 7489/ })).toHaveAttribute('href', /rfc7489/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(scan.violations).toEqual([]);
  }
  await page.goto('/learn/it/authentication/');
  await expect(page.locator('.guide-example pre').first()).toContainText('Authentication-Results');
  await expect(page.getByRole('link', { name: /RFC 6376/ })).toBeVisible();
});

test('guides are grouped by theme and the guide list offers to pick up where you left off', async ({ page }) => {
  await page.goto('/#guide');
  for (const h of [
    'Le truffe di tutti i giorni',
    'Proteggere te e gli altri',
    'Se è già successo',
    'Lavoro, pagamenti e aziende'
  ])
    await expect(page.getByRole('heading', { level: 2, name: h })).toBeVisible();
  await expect(page.getByRole('link', { name: /Riprendi da dove eri/ })).toHaveCount(0);
  await page.goto('/#guide/qr-codes-and-quishing');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.goto('/#guide');
  await expect(page.getByRole('link', { name: /Riprendi da dove eri/ })).toContainText(/QR/);
  await page.getByRole('button', { name: /^Avanzato/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Se è già successo' })).toHaveCount(0);
});
