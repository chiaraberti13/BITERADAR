import { expect, test, type Page } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { audit as axeAudit, setScheme } from './helpers';

const SECTIONS = ['Panoramica', 'Manuale', 'Laboratori', 'Verifica', 'Glossario'];

async function audit(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) }))).toEqual([]);
}

test('the header exposes exactly the five sections and no horizontal overflow at desktop width', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#overview');
  const nav = page.locator('header.ds-header .ds-header-nav');
  for (const name of SECTIONS) await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
  // Tools is no longer a top-nav item: it lives inside the Simulations hub.
  await expect(nav.getByRole('link', { name: 'Strumenti', exact: true })).toHaveCount(0);
  await expect(nav.getByRole('link')).toHaveCount(SECTIONS.length);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('legacy routes keep working and the empty hash opens the overview with three doors', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Impara a riconoscere le truffe digitali' })).toBeVisible();
  await expect(page.locator('section[aria-labelledby="overview-doors"]').getByRole('link')).toHaveCount(3);
  await page
    .locator('section[aria-labelledby="overview-doors"]')
    .getByRole('link', { name: /analizzare un’email in modo tecnico/ })
    .click();
  await expect(page).toHaveURL(/#analyzer$/);
  await expect(page.getByRole('button', { name: 'Conferma biblioteca' })).toBeVisible();
  await page.goto('/#analyzer');
  await expect(page.getByRole('button', { name: 'Conferma biblioteca' })).toBeVisible();
  await page.goto('/#game');
  await expect(page.getByRole('button', { name: 'Legittima', exact: true })).toBeVisible();
  // Retired laboratories land on the simulation or tool that now trains the same skill.
  await page.goto('/#labs/dns');
  await expect(page.getByRole('button', { name: 'Conferma biblioteca' })).toBeVisible();
  await page.goto('/#study/trust');
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  await page.goto('/#guide/authentication');
  await expect(page.getByRole('heading', { level: 1 }).first()).toContainText('SPF');
});

test('section aliases (#tools, #simulations) resolve to the legacy views', async ({ page }) => {
  await page.goto('/#tools');
  await expect(page.getByRole('button', { name: 'Conferma biblioteca' })).toBeVisible();
  await page.goto('/#simulations');
  await expect(page.getByRole('heading', { level: 1, name: 'Laboratori' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Inizia da qui' })).toBeVisible();
  await page.getByRole('link', { name: 'Apri Spot the Phish' }).click();
  await expect(page.getByRole('button', { name: 'Legittima', exact: true })).toBeVisible();
});

test('overview links into the learning chain and has no coverage table', async ({ page }) => {
  await page.goto('/#overview');
  await expect(page.getByRole('heading', { level: 1, name: 'Impara a riconoscere le truffe digitali' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Tabella di copertura' })).toHaveCount(0);
  await page
    .getByRole('link', { name: /Manuale/ })
    .last()
    .click();
  await expect(page).toHaveURL(/#guide$/);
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
  for (const name of ['Overview', 'Manual', 'Labs', 'Assessment', 'Glossary'])
    await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Tools', exact: true })).toHaveCount(0);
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
  await expect(page.getByRole('heading', { level: 1, name: 'Impara a riconoscere le truffe digitali' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Percorso didattico' })).toHaveCount(0);
  // Nothing tried yet: no empty progress panel, the paths lead the way.
  await expect(page.getByRole('heading', { name: 'Il tuo riconoscimento autonomo' })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Percorsi per te' })).toBeVisible();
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
  await expect(panel.locator('li', { hasText: 'QR sul parcometro' })).toContainText('Dopo 2 tentativi');
  await expect(panel.locator('li', { hasText: 'Marketplace' })).toContainText('Riconosciuto da solo');
  await expect(panel.locator('.stat-tile', { hasText: 'Truffe riconosciute da solo' })).toContainText('1 / 2');
  await expect(panel).toContainText('Comunicazioni vere non scambiate per truffe');
  const stored = await page.evaluate(() => localStorage.getItem('biteradar.preferences') ?? '');
  expect(stored).not.toMatch(/mail|password|IBAN/i);
  await panel.getByRole('button', { name: 'Azzera i progressi' }).click();
  // With nothing tried the progress panels give way to the doors and the paths.
  await expect(panel).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Percorsi per te' })).toBeVisible();
});

test('"I already clicked: what now" is reachable from the overview, the guide list and every footer (AN-37)', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  for (const route of ['#overview', '#guide']) {
    await page.goto('/' + route);
    const help = page.getByRole('complementary', { name: 'Aiuto subito' });
    await expect(help).toBeVisible();
    await expect(help).toContainText('Hai già cliccato, risposto o pagato?');
    expect((await axeAudit(page)).violations).toEqual([]);
  }
  await page.goto('/#sim/br-005');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Ho già cliccato: che fare' }).click();
  await expect(page).toHaveURL(/#guide\/i-clicked-what-now$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'EN' }).first().click();
  await page.goto('/#overview');
  await expect(page.getByRole('link', { name: 'I already clicked: what now' }).first()).toBeVisible();
});

test('overview example invites inspection without giving a verdict or opening a destination', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#overview');
  const example = page.locator('.hero-sample');
  await expect(example.locator('details[open]')).toHaveCount(0);
  await example.getByText('Chi scrive davvero?').click();
  await expect(example.getByText(/Un nome visualizzato non conferma/)).toBeVisible();
  await example.getByText('Quanta fretta mette?').click();
  await expect(example.getByText(/Il limite di 24 ore/)).toBeVisible();
  await expect(example.getByRole('link')).toHaveCount(0);
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(example.getByText(/A displayed name does not confirm/)).toBeVisible();
});
