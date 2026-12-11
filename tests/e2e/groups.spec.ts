import { expect, test } from './fixtures';
import { audit } from './helpers';

// AN-03: "For schools, families and small businesses" exposes ready sessions and the facilitation kit.
test('#groups lists three sessions whose links all resolve, offers the kit and passes axe in both languages', async ({
  page,
  request
}) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) external.push(r.url());
  });
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/#groups');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Per scuole, famiglie e PMI');
  await expect(page.locator('.groups-plan')).toHaveCount(3);
  expect((await audit(page)).violations).toEqual([]);

  // The kit is a real file served with the site.
  const kit = page.getByRole('link', { name: /Scheda di conduzione di 20 minuti/ });
  const res = await request.get((await kit.getAttribute('href'))!);
  expect(res.ok()).toBe(true);
  expect(await res.text()).toContain('Sessione in italiano');

  // Every simulation, guide and closing check linked from the sessions opens a real page.
  const hrefs = await page.locator('.groups-plan a').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
  expect(hrefs.length).toBeGreaterThanOrEqual(15);
  for (const href of [...new Set(hrefs)]) {
    await page.goto('/' + href);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    await expect(page.getByText(/non trovat|not found/i)).toHaveCount(0);
  }

  // Reachable from the Overview and the footer, and available in English.
  await page.goto('/#overview');
  await page.getByRole('link', { name: 'Per scuole, famiglie e PMI' }).first().click();
  await expect(page).toHaveURL(/#groups$/);
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('For schools, families and small businesses');
  expect((await audit(page)).violations).toEqual([]);
  expect(external).toEqual([]);
});
