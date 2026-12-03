import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('Spot the Phish explains itself, its clue fields and its answers to a first-time visitor', async ({ page }) => {
  await page.goto('/#game');
  const help = page.locator('details.help-panel');
  await expect(help).toHaveAttribute('open', '');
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
});

test('Trainer opens with purpose, a two-minute quick start and plain-language definitions', async ({ page }) => {
  await page.goto('/#trainer');
  await expect(page.getByRole('heading', { name: 'A che cosa serve e per chi' })).toBeVisible();
  await expect(page.getByText('Prova subito in due minuti')).toBeVisible();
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
      for (const summary of await page.locator('details > summary').all()) await summary.click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(scan.violations).toEqual([]);
    });
