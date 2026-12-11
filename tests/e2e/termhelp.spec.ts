import { expect, test } from './fixtures';
import { audit } from './helpers';

const routes = ['#sim', ...Array.from({ length: 10 }, (_, i) => '#sim/br-' + String(i + 2).padStart(3, '0'))];

test('every simulation offers glossary terms on demand, announced during the very first scenes and quiet once you have practised, in IT and EN, accessible when open', async ({
  page
}) => {
  await page.setViewportSize({ width: 1100, height: 1000 });
  // Assisted mode (AN-19): a first-time visitor sees the help announced in its title (it stays closed so the scene remains above the fold).
  await page.goto('/#sim/br-002');
  await expect(page.locator('details.term-help')).not.toHaveAttribute('open', '');
  await expect(page.locator('details.term-help summary')).toContainText('ti aiutano all’inizio');
  expect((await audit(page)).violations).toEqual([]);
  // After a few simulations have been tried the help is back to opening on demand.
  await page.evaluate(() => {
    const entry = { first: 'appropriate', last: 'appropriate', attempts: 1, at: '2026-01-02', firstVariant: 'fraud' };
    localStorage.setItem(
      'biteradar.preferences',
      JSON.stringify({
        version: 7,
        state: { language: 'it', assessment: {}, practice: { 'br-001': entry, 'br-003': entry, 'br-005': entry } }
      })
    );
  });
  for (const route of routes) {
    // A fresh document per route (goto + reload on a hash URL never settles in Firefox).
    await page.goto('about:blank');
    await page.goto('/' + route);
    const help = page.locator('details.term-help');
    await expect(help, route).toHaveCount(1);
    await expect(help, route).not.toHaveAttribute('open', '');
    await expect(help.locator('summary'), route).not.toContainText('ti aiutano');
    await help.locator('summary').click();
    await expect(help.locator('dt a').first(), route).toBeVisible();
    await expect(help.locator('dd').first(), route).not.toBeEmpty();
    if (route === '#sim/br-008') {
      expect((await audit(page)).violations).toEqual([]);
      await page.getByRole('button', { name: 'EN' }).first().click();
      await expect(help.locator('summary')).toHaveText('Useful terms in this scene');
      await page.getByRole('button', { name: 'IT' }).first().click();
    }
  }
});
