import { test, expect } from '@playwright/test';
import { assertCatalogCards, assertDashboardRhythm, assertStats } from '../../scripts/eco-rendered';

for (const width of [355, 356, 390, 768, 1440]) {
  for (const language of ['it', 'en'] as const) {
    for (const theme of ['light', 'dark']) {
      test(`ecosystem journey ${width} ${language} ${theme}`, async ({ page }) => {
        const it = language === 'it';
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript(
          ({ language, theme }) => {
            localStorage.setItem('biteradar-onboarded', '1');
            localStorage.setItem('ds-theme', theme);
            const attempt = {
              first: 'appropriate',
              last: 'appropriate',
              attempts: 1,
              at: '2026-12-29',
              firstVariant: 'genuine'
            };
            localStorage.setItem(
              'biteradar.preferences',
              JSON.stringify({
                version: 7,
                state: { language, assessment: {}, practice: { 'br-001': attempt, 'br-002': attempt }, lastGuide: '' }
              })
            );
          },
          { language, theme }
        );
        const fit = async () => {
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
        };
        await page.goto('/');
        const navLabels = it
          ? ['Dashboard', 'Manuale', 'Pratica', 'Glossario', 'Verifica']
          : ['Dashboard', 'Manual', 'Practice', 'Glossary', 'Assessment'];
        const menu = page.getByRole('button', { name: it ? 'Apri il menu' : 'Open menu' });
        if (await menu.isVisible()) {
          await menu.click();
          const drawer = page.getByRole('dialog');
          await expect(drawer.getByRole('navigation').getByRole('link')).toHaveText(navLabels);
          await page.keyboard.press('Escape');
          await expect(drawer).not.toBeVisible();
        } else {
          await expect(
            page.getByRole('navigation', { name: it ? 'Navigazione principale' : 'Main navigation' }).getByRole('link')
          ).toHaveText(navLabels);
        }
        const tiles = page.locator('.studio .eco-dashboard-grid > a');
        await expect(tiles).toHaveCount(4);
        await assertDashboardRhythm(page, width);
        await expect(tiles.nth(1)).toHaveAttribute('href', '#hub');
        await expect(tiles.nth(2)).toHaveAttribute('href', '#glossary');
        await expect(page.getByText('2/19', { exact: true })).toBeVisible();
        await expect(page.locator('.studio .hero .actions a.primary')).toHaveAttribute('href', '#sim/br-003');
        await expect(page.locator('.studio .prac-preview a.primary')).toHaveAttribute('href', '#sim/br-003');
        await fit();
        await tiles.first().click();
        await assertCatalogCards(page, '.eco-manual-grid .eco-manual-card', width);
        await assertStats(page, width);
        await page.getByRole('searchbox', { name: it ? 'Cerca nel manuale' : 'Search the manual' }).fill('phishing');
        await page.locator('.eco-manual-grid .eco-manual-card').first().click();
        await page
          .getByRole('navigation', { name: it ? 'In questa pagina' : 'On this page' })
          .getByRole('button', { name: it ? 'Passi' : 'Steps' })
          .click();
        await expect(page.locator('#g-steps h2')).toBeFocused();
        await fit();
        await page.getByRole('link', { name: it ? 'Tutte le guide' : 'All guides' }).click();
        await expect(page.getByRole('heading', { name: it ? 'Manuale' : 'Manual', exact: true })).toBeVisible();
        await page.goto('/#hub');
        await expect(page.getByRole('heading', { name: it ? 'Pratica' : 'Practice', exact: true })).toBeVisible();
        const open = page.getByRole('link', { name: it ? 'Apri attività' : 'Open activity' });
        await expect(open).toHaveAttribute('href', '#sim/br-003');
        const search = page.locator('section[aria-labelledby="hub-filter-heading"] input[type=search]');
        await search.fill('zzzz-unmatched');
        await expect(page.locator('.eco-catalog-stack > section .eco-practice-grid a')).toHaveCount(0);
        await page.getByRole('button', { name: it ? 'Azzera filtri' : 'Reset filters' }).click();
        await expect(page.locator('.eco-catalog-stack > section .eco-practice-grid a')).toHaveCount(19);
        await assertCatalogCards(page, '.eco-catalog-stack > section .eco-practice-grid .eco-card', width);
        await assertStats(page, width);
        await fit();
        await open.click();
        await expect(page).toHaveURL(/#sim\/br-003$/);
        await expect(page.locator('a.sim-return')).toBeVisible();
        await page.locator('a.sim-return').click();
        await expect(page).toHaveURL(/#hub$/);
        expect(errors).toEqual([]);
      });
    }
  }
}
