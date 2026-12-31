import { expect, test } from './fixtures';

// AN-48: equivalent cards that share a row must have the same height, so a row never looks ragged.
// Overflow is covered by responsive.spec.ts; this guards the alignment of the card grids.
const grids = [
  { route: '#overview', selector: 'a.eco-dashboard-card', min: 4 },
  { route: '#hub', selector: '.eco-catalog-stack > section .eco-practice-grid a.eco-card', min: 3 },
  { route: '#guide', selector: '.eco-manual-grid a.eco-manual-card', min: 6 }
];
const widths = [360, 768, 1024, 1280, 1920];

for (const g of grids) {
  for (const width of widths) {
    test(`${g.route} ${g.selector} rows are even at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/' + g.route);
      const cards = page.locator(g.selector);
      await expect(cards.first()).toBeVisible();
      const boxes = await cards.evaluateAll((els) =>
        els.map((e) => {
          const r = e.getBoundingClientRect();
          return { top: Math.round(r.top + window.scrollY), height: Math.round(r.height) };
        })
      );
      expect(boxes.length).toBeGreaterThanOrEqual(g.min);
      const rows = new Map<number, number[]>();
      for (const b of boxes) {
        const key = [...rows.keys()].find((k) => Math.abs(k - b.top) <= 2) ?? b.top;
        rows.set(key, [...(rows.get(key) ?? []), b.height]);
      }
      for (const [top, heights] of rows) {
        expect(
          Math.max(...heights) - Math.min(...heights),
          `row at y=${top}: ${heights.join(',')}`
        ).toBeLessThanOrEqual(2);
      }
    });
  }
}
