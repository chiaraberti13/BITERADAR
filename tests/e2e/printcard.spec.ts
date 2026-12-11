import { expect, test } from './fixtures';
import { audit } from './helpers';

// AN-04: the one-page "five questions before you click" card.
test('#card shows five questions, passes axe, prints on one page without chrome and adds only counts', async ({
  page,
  browserName
}) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) external.push(r.url());
  });
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/#card');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cinque domande prima di cliccare');
  await expect(page.locator('.print-card-list > li')).toHaveCount(5);
  expect((await audit(page)).violations).toEqual([]);

  // No progress yet: the optional summary says so and holds no personal data.
  await page.getByLabel('Aggiungi alla stampa il mio riepilogo').check();
  await expect(page.locator('.print-card-summary')).toContainText('Non hai ancora provato nessuna simulazione');

  // With one simulation tried the summary shows counts only.
  await page.goto('/#sim/br-013');
  await page.getByRole('group', { name: 'Cosa fai' }).getByRole('button', { name: 'Chiudi tutto e continua' }).click();
  await expect(page.getByRole('status').last()).toContainText('Decisione');
  await page.goto('/#card');
  await page.getByLabel('Aggiungi alla stampa il mio riepilogo').check();
  await expect(page.locator('.print-card-summary')).toContainText('Simulazioni provate: 1 / 17');
  await expect(page.locator('.print-card-summary')).not.toContainText(/\d{4}-\d{2}-\d{2}/);

  // Print: the page chrome and the controls disappear; the sheet fits one A4 page.
  await page.setViewportSize({ width: 1100, height: 900 });
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.print-card-actions')).toBeHidden();
  await expect(page.locator('.ds-header')).toBeHidden();
  // page.pdf() exists only in headless Chromium; the print rules are still asserted above in every browser.
  if (browserName !== 'chromium') return;
  const pdf = await page.pdf({ format: 'A4' });
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  expect(pages).toBe(1);

  // English twin.
  await page.emulateMedia({ media: 'screen' });
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Five questions before you click');
  expect(external).toEqual([]);
});
