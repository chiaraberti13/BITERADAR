import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';
import { setScheme } from './helpers';

// Every interactive simulation, in both themes and at phone/desktop widths: WCAG 2.2 AA via axe, no
// horizontal overflow, and the finished state (outcome card) as well as the first screen.
const routes = [
  '#sim',
  '#sim/br-002',
  '#sim/br-003',
  '#sim/br-004',
  '#sim/br-005',
  '#sim/br-006',
  '#sim/br-007',
  '#sim/br-008',
  '#sim/br-009',
  '#sim/br-010',
  '#sim/br-011',
  '#sim/br-012',
  '#hub'
];

for (const scheme of ['light', 'dark'] as const)
  for (const width of [390, 1280])
    for (const route of routes)
      test(`${route} passes axe and fits at ${width}px in ${scheme}`, async ({ browser }) => {
        const ctx = await browser.newContext({ viewport: { width, height: 900 } });
        const page = await ctx.newPage();
        await setScheme(page, scheme);
        await page.goto('/' + route);
        await page.locator('main h1:visible').first().waitFor();
        await expect(page.locator('html')).toHaveAttribute('data-theme', scheme);
        const run = () => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
        expect((await run()).violations).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
        await ctx.close();
      });

for (const scheme of ['light', 'dark'] as const)
  test(`finished states with the analyst notebook pass axe in ${scheme}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 } });
    const page = await ctx.newPage();
    await setScheme(page, scheme);
    // Audit from the top of the page: the sticky header would otherwise overlap what a scrolled view shows.
    const run = async () => {
      await page.evaluate(() => window.scrollTo(0, 0));
      // Colours animate when the active tab changes: measure only once transitions have settled.
      await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));
      return new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
    };
    // BR-004 analyst: notebook, hypothesis, outcome with analyst review.
    await page.goto('/#sim/br-004');
    await page.getByRole('button', { name: 'Guarda come un analista' }).click();
    const app = page.getByRole('group', { name: 'App marketplace simulata' });
    await app.getByRole('button', { name: 'Aiuto' }).click();
    await page.getByRole('button', { name: 'Registra l’ipotesi' }).click();
    expect((await run()).violations).toEqual([]);
    await app.getByRole('button', { name: 'Annuncio' }).click();
    await app.getByRole('button', { name: 'Segnala venditore' }).click();
    await expect(page.getByText('Revisione dell’analista')).toBeVisible();
    expect((await run()).violations).toEqual([]);
    // BR-005 and BR-006 outcome cards (shared parts).
    await page.goto('/#sim/br-005');
    await page
      .getByRole('group', { name: 'App di messaggistica simulata' })
      .getByRole('button', { name: 'Blocca e segnala' })
      .click();
    await expect(page.getByRole('button', { name: 'Ripeti simulazione' })).toBeVisible();
    expect((await run()).violations).toEqual([]);
    await page.goto('/#sim/br-006');
    await page
      .getByRole('group', { name: 'Scena simulata' })
      .getByRole('button', { name: 'Lascia perdere il QR' })
      .click();
    await expect(page.getByRole('button', { name: 'Ripeti simulazione' })).toBeVisible();
    expect((await run()).violations).toEqual([]);
    // Overview with progress, glossary.
    await page.goto('/#overview');
    await expect(page.getByRole('heading', { name: 'Il tuo riconoscimento autonomo' })).toBeVisible();
    expect((await run()).violations).toEqual([]);
    await page.goto('/#glossary/quishing');
    await expect(page.locator('#term-quishing')).toBeVisible();
    expect((await run()).violations).toEqual([]);
    await ctx.close();
  });
