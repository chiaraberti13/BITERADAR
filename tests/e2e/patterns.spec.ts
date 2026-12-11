import { expect, test } from './fixtures';
import { audit } from './helpers';

// AN-10: outcome counters per decision code turn into plain recurring patterns on the Overview.
test('a risky choice shows up as a recurring pattern with its simulation, only counts are stored', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#overview');
  await expect(page.getByRole('heading', { name: 'Dove ti capita di inciampare' })).toHaveCount(0);

  await page.goto('/#sim/br-013');
  const act = page.getByRole('group', { name: 'Cosa fai' });
  await act.getByRole('button', { name: 'Fai quello che chiede l’avviso' }).click();
  await expect(page.getByRole('status').last()).toContainText('potenzialmente rischiosa');
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await act.getByRole('button', { name: 'Fai quello che chiede l’avviso' }).click();

  await page.goto('/#overview');
  const panel = page.getByRole('region', { name: 'Dove ti capita di inciampare' });
  await expect(panel).toContainText('Hai agito su una richiesta falsa senza verificare');
  await expect(panel.getByRole('link', { name: /computer infetto/ }).first()).toBeVisible();
  expect((await audit(page)).violations).toEqual([]);

  // Only codes and counters are stored: no free text, no message content.
  const stored = await page.evaluate(() => localStorage.getItem('biteradar.preferences')!);
  const decisions = JSON.parse(stored).state.practice['br-013'].decisions as Record<string, number>;
  for (const key of Object.keys(decisions))
    expect(key).toMatch(/^(fraud|genuine)\.(risky|incomplete|appropriate)\.[A-Za-z0-9-]+$/);
  expect(stored).not.toContain('avviso');
});
