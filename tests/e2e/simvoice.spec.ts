import { expect, test } from './fixtures';

// AN-34: simulations speak to the person first (situation, then scene); builder details stay out of the way.
for (const id of ['br-001', 'br-005', 'br-010', 'br-012', 'br-013', 'br-017']) {
  test(`${id}: situation first, no internal code in the title, tools in a closed note`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(`/#sim/${id}`);
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toBeVisible();
    await expect(h1).not.toContainText(/BR-\d{3}/);
    await expect(page.locator('.mm-ribbon')).toContainText(id.toUpperCase());
    // The tools it imitates are declared but collapsed, after the scene.
    const about = page.locator('details.sim-about');
    await expect(about).toHaveCount(1);
    await expect(about).not.toHaveAttribute('open', '');
    await expect(about.locator('summary')).toContainText('Come è fatta questa simulazione');
    // Navigation between scenes comes last.
    const nav = page.getByRole('navigation', { name: 'Simulazioni interattive' });
    const [hy, ny] = await Promise.all([
      h1.evaluate((e) => e.getBoundingClientRect().top + scrollY),
      nav.evaluate((e) => e.getBoundingClientRect().top + scrollY)
    ]);
    expect(ny).toBeGreaterThan(hy + 400);
    if (id !== 'br-017') {
      // The perspective switch is reachable high on the page and says what it does.
      const sw = page.getByRole('button', { name: 'Guarda come un analista' });
      const top = await sw.evaluate((e) => e.getBoundingClientRect().top + scrollY);
      expect(top).toBeLessThan(520);
    }
  });
}
