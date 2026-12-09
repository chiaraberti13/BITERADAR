import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { setScheme } from './helpers';

const SECTIONS = ['Panoramica', 'Guida', 'Strumenti', 'Laboratori', 'Simulazioni', 'Glossario', 'Verifica'];

async function audit(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) }))).toEqual([]);
}

test('the header exposes exactly the seven sections and no horizontal overflow at desktop width', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#overview');
  const nav = page.locator('header.ds-header .ds-header-nav');
  for (const name of SECTIONS) await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('legacy routes keep working and the empty hash still opens the analyzer', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Conferma biblioteca' })).toBeVisible();
  await page.goto('/#analyzer');
  await expect(page.getByRole('button', { name: 'Conferma biblioteca' })).toBeVisible();
  await page.goto('/#game');
  await expect(page.getByRole('button', { name: 'Legittima', exact: true })).toBeVisible();
  await page.goto('/#labs/dns');
  await expect(page.locator('#lab-case')).toBeVisible();
  await page.goto('/#study/dns');
  await expect(page.getByRole('main')).toBeVisible();
  await page.goto('/#guide/authentication');
  await expect(page.getByRole('heading', { level: 1 }).first()).toContainText('SPF');
});

test('section aliases (#tools, #simulations) resolve to the legacy views', async ({ page }) => {
  await page.goto('/#tools');
  await expect(page.getByRole('button', { name: 'Conferma biblioteca' })).toBeVisible();
  await page.goto('/#simulations');
  await expect(page.getByRole('button', { name: 'Legittima', exact: true })).toBeVisible();
});

test('overview shows an honest coverage table and links into the learning chain', async ({ page }) => {
  await page.goto('/#overview');
  await expect(page.getByRole('heading', { level: 1, name: 'Panoramica' })).toBeVisible();
  const table = page.getByRole('region', { name: 'Tabella di copertura' });
  await expect(table.getByRole('row')).toHaveCount(12);
  await expect(table).toContainText('Pianificato');
  await table.getByRole('link', { name: /Apri la guida: SPF, DKIM, DMARC/ }).click();
  await expect(page).toHaveURL(/#guide\/authentication$/);
});

test('glossary search filters terms and every term links to its guide', async ({ page }) => {
  await page.goto('/#glossary');
  await expect(page.getByRole('heading', { level: 1, name: 'Glossario' })).toBeVisible();
  const total = await page.locator('.glossary-list > div').count();
  expect(total).toBeGreaterThanOrEqual(18);
  await page.getByLabel('Cerca un termine').fill('dmarc');
  await expect(page.getByRole('status').filter({ hasText: /termin/ })).toBeVisible();
  expect(await page.locator('.glossary-list > div').count()).toBeLessThan(total);
  await page.getByLabel('Cerca un termine').fill('zzzzqqq');
  await expect(page.getByText('Nessun termine corrisponde alla ricerca.')).toBeVisible();
});

test('assessment explains every option and stores only the outcome and the day', async ({ page }) => {
  await page.goto('/#assessment');
  await expect(page.getByRole('heading', { level: 1, name: 'Verifica' })).toBeVisible();
  const card = page.locator('article.card').first();
  await card.getByRole('radio').first().check();
  await card.getByRole('button', { name: 'Rispondi' }).click();
  await expect(card.getByRole('status')).toContainText(/Risposta/);
  await expect(card.getByRole('heading', { name: 'Spiegazione di ogni opzione' })).toBeVisible();
  const raw = await page.evaluate(() => localStorage.getItem('biteradar.preferences'));
  const state = JSON.parse(raw ?? '{}').state as { assessment: Record<string, Record<string, unknown>> };
  const entries = Object.values(state.assessment);
  expect(entries).toHaveLength(1);
  expect(Object.keys(entries[0]!).sort()).toEqual(['at', 'correct', 'first']);
  expect(raw).not.toMatch(/scenario|From:|@/);
});

test('the language switch translates the section names and keeps the route', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#glossary');
  await page
    .getByRole('button', { name: /^EN$|English/ })
    .first()
    .click();
  const nav = page.locator('header.ds-header .ds-header-nav');
  for (const name of ['Overview', 'Guide', 'Tools', 'Labs', 'Simulations', 'Glossary', 'Assessment'])
    await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
  await expect(page).toHaveURL(/#glossary$/);
});

for (const width of [320, 1280])
  for (const theme of ['light', 'dark'] as const)
    test(`new sections fit and pass axe at ${width}px in ${theme}`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width, height: 900 });
      await setScheme(page, theme);
      for (const hash of ['#overview', '#glossary', '#assessment', '#guide']) {
        await page.goto('/' + hash);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expect(page.getByRole('main')).toBeVisible();
        // WebKit can sample a nav tab mid colour-transition after a route change; let it settle.
        await page.waitForTimeout(500);
        await audit(page);
      }
    });

test('glossary: level filter, confusable terms, related links and deep link from a simulation', async ({ page }) => {
  await page.goto('/#glossary');
  await expect(page.getByRole('heading', { level: 1, name: 'Glossario' })).toBeVisible();
  await expect(page.locator('.glossary-list > div').first()).toBeVisible();
  const total = await page.locator('.glossary-list > div').count();
  expect(total).toBeGreaterThanOrEqual(60);
  await page.getByRole('button', { name: 'Avanzato' }).click();
  const advanced = await page.locator('.glossary-list > div').count();
  expect(advanced).toBeLessThan(total);
  await page.getByRole('button', { name: 'Tutti' }).click();
  await page.getByLabel('Cerca un termine').fill('smishing');
  await expect(page.locator('#term-smishing')).toContainText('Da non confondere');
  await page.locator('#term-smishing').getByRole('link', { name: 'Vishing' }).click();
  await expect(page).toHaveURL(/#glossary\/vishing$/);
  // From a simulation outcome to the term.
  await page.goto('/#sim/br-006');
  await page.getByRole('button', { name: 'App ufficiale' }).click();
  await page.getByRole('button', { name: 'Paga la sosta' }).click();
  await page.getByRole('link', { name: 'Quishing' }).click();
  await expect(page).toHaveURL(/#glossary\/quishing$/);
  await expect(page.locator('#term-quishing')).toHaveAttribute('aria-current', 'true');
});

test('overview has no learning-path list and shows autonomous recognition, not a score', async ({ page }) => {
  await page.goto('/#overview');
  await expect(page.getByRole('heading', { level: 1, name: 'Panoramica' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Percorso didattico' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Il tuo riconoscimento autonomo' })).toBeVisible();
  await expect(page.getByText('Non ancora provato').first()).toBeVisible();
  await expect(page.getByText('Non hai ancora provato nulla')).toBeVisible();
  // First attempt risky, second appropriate: "recognized after 2 attempts", never "on your own".
  await page.goto('/#sim/br-006');
  const scene = page.getByRole('group', { name: 'Scena simulata' });
  await scene.getByRole('button', { name: 'Lettore QR' }).click();
  await scene.getByRole('button', { name: 'Inquadra il QR del parcometro' }).click();
  await scene.getByRole('button', { name: 'Apri il collegamento' }).click();
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await scene.getByRole('button', { name: 'App ufficiale' }).click();
  await scene.getByRole('button', { name: 'Paga la sosta' }).click();
  // First attempt appropriate on another scenario.
  await page.goto('/#sim/br-004');
  await page
    .getByRole('group', { name: 'App marketplace simulata' })
    .getByRole('button', { name: 'Acquista con Pagamento Protetto' })
    .click();
  await page.goto('/#overview');
  const panel = page.locator('section[aria-labelledby="overview-autonomy"]');
  await expect(panel).toContainText('QR sul parcometro: Riconosciuto dopo 2 tentativi');
  await expect(panel).toContainText('Marketplace: Riconosciuto da solo al primo tentativo');
  await expect(panel).toContainText('Simulazioni: 1 su 2 provate riconosciute da solo');
  const stored = await page.evaluate(() => localStorage.getItem('biteradar.preferences') ?? '');
  expect(stored).not.toMatch(/mail|password|IBAN/i);
  await panel.getByRole('button', { name: 'Azzera i progressi' }).click();
  await expect(panel.getByText('Non ancora provato').first()).toBeVisible();
});
