import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

// DS-05: print and forced-colors (Windows high contrast) behaviour of the shared surfaces.
const pages = ['#guide/qr-codes-and-quishing', '#glossary', '#sim/br-004', '#overview'];

for (const route of pages)
  test(`${route} prints its own content (not a blank sheet) without the app chrome`, async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 1000 });
    await page.goto('/' + route);
    await page.locator('main h1:visible').first().waitFor();
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('main h1:visible').first()).toBeVisible();
    await expect(page.locator('.ds-header').first()).toBeHidden();
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(255, 255, 255)');
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
  });

for (const route of [...pages, '#sim/br-006'])
  test(`${route} stays usable in forced-colors mode`, async ({ page }) => {
    await page.setViewportSize({ width: 1100, height: 900 });
    await page.goto('/' + route);
    // Reduced motion: the cards' entrance animation would otherwise be measured half-faded.
    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
    await page.locator('main h1:visible').first().waitFor();
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze()).violations).toEqual(
      []
    );
    // Every visible action button keeps a border or outline, otherwise it disappears in high contrast.
    const bare = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('main button:not([disabled])')]
        .filter((b) => b.offsetParent !== null)
        .filter((b) => {
          const cs = getComputedStyle(b);
          return parseFloat(cs.borderTopWidth) === 0 && parseFloat(cs.outlineWidth) === 0 && cs.boxShadow === 'none';
        })
        .map((b) => (b.textContent ?? '').trim().slice(0, 30))
    );
    expect(bare).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
  });
