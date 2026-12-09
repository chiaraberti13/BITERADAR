import { expect, test } from './fixtures';
import { setScheme } from './helpers';

// DS-03: responsive matrix. Every main section and simulation must fit without horizontal overflow at the
// common phone/tablet/desktop widths, in landscape, at 200% browser zoom (≈ half the CSS width) and with
// text enlarged to 200%. Primary controls keep a 44 px touch target on touch-sized viewports.
const routes = [
  '#overview',
  '#guide',
  '#glossary',
  '#assessment',
  '#labs/dns',
  '#tools',
  '#simulations',
  '#sim',
  '#sim/br-002',
  '#sim/br-004',
  '#sim/br-006',
  '#sim/br-008',
  '#sim/br-011',
  '#sim/br-012',
  '#hub'
];
const viewports = [
  { name: '320', width: 320, height: 700 },
  { name: '375', width: 375, height: 760 },
  { name: '430', width: 430, height: 900 },
  { name: '768', width: 768, height: 1000 },
  { name: '1024', width: 1024, height: 800 },
  { name: '1920', width: 1920, height: 1000 },
  { name: 'landscape 844x390', width: 844, height: 390 },
  { name: 'zoom 200% (640)', width: 640, height: 450 }
];

for (const scheme of ['light', 'dark'] as const)
  for (const vp of viewports)
    test(`no horizontal overflow at ${vp.name} in ${scheme}`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();
      await setScheme(page, scheme);
      const bad: string[] = [];
      for (const route of routes) {
        await page.goto('/' + route);
        await page.locator('main h1:visible').first().waitFor();
        const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (over > 0) bad.push(`${route} +${over}px`);
      }
      expect(bad).toEqual([]);
      await ctx.close();
    });

test('text enlarged to 200% keeps the simulations usable without horizontal overflow', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const page = await ctx.newPage();
  await page.goto('/#analyzer');
  const bad: string[] = [];
  for (const route of ['#overview', '#sim', '#sim/br-004', '#sim/br-010', '#glossary']) {
    await page.goto('/' + route);
    await page.locator('main h1:visible').first().waitFor();
    await page.addStyleTag({ content: 'html{font-size:200% !important}' });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 0) bad.push(`${route} +${over}px`);
  }
  expect(bad).toEqual([]);
  await ctx.close();
});

// Stacked blocks never touch: the guide cards and the labs-theory card below them keep a visible gap.
for (const width of [390, 1280])
  test(`guide list and the card after it are separated at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#guide');
    await page.locator('main h1:visible').first().waitFor();
    const gap = await page.evaluate(() => {
      const list = document.querySelector('.guide-list')!.getBoundingClientRect();
      const next = document.querySelector('[aria-labelledby="lab-theory-heading"]')!.getBoundingClientRect();
      return next.top - list.bottom;
    });
    expect(gap).toBeGreaterThanOrEqual(12);
  });
