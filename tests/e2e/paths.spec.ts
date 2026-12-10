import { expect, test } from './fixtures';
import { audit } from './helpers';

test('role paths list scenes, guides and terms and track only what was tried on this device', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#overview');
  const paths = page.getByRole('region', { name: 'Percorsi per te' });
  // First visit: doors and paths, no wall of empty progress rows.
  await expect(page.locator('section[aria-labelledby="overview-autonomy"]')).toHaveCount(0);
  await expect(page.locator('section[aria-labelledby="overview-skills"]')).toHaveCount(0);
  await expect(paths.locator('details.path')).toHaveCount(4);
  const family = paths.locator('details[data-path="family"]');
  await expect(family).toContainText('0 di 6 scene provate');
  await family.locator('summary').click();
  await expect(family.getByRole('link', { name: 'Chat «nuovo numero»' })).toBeVisible();
  await expect(family.getByRole('link', { name: /Verifica fuori banda/ })).toBeVisible();
  await expect(family).toContainText('Prossima scena: Chat «nuovo numero»');
  await expect(family).toContainText('livello non ancora raggiunto');
  await expect(family).toContainText('Livello 0 · Riconoscere: 0 di 3 scene');
  await expect(family).toContainText('Livello 1 · Verificare');
  expect((await audit(page)).violations).toEqual([]);

  // Trying the first scene updates the progress and moves the suggestion on.
  await family.getByRole('link', { name: 'Chat «nuovo numero»' }).click();
  await expect(page).toHaveURL(/#sim\/br-005$/);
  const app = page.getByRole('group', { name: 'App di messaggistica simulata' });
  await app.getByRole('button', { name: 'Certo, dimmi pure.' }).click();
  await expect(app).toContainText('bonifico urgente');
  await app.getByRole('button', { name: 'Apri l’app della banca' }).click();
  await app.getByRole('button', { name: 'Conferma bonifico' }).click();
  await page.goto('/#overview');
  await expect(page.locator('details[data-path="family"]')).toContainText('1 di 6 scene provate');
});

test('the closing check of a path shows only its written cases and updates the path', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.goto('/#overview');
  const family = page.locator('details[data-path="family"]');
  await family.locator('summary').click();
  await family.getByRole('link', { name: 'Apri la verifica di sintesi' }).click();
  await expect(page).toHaveURL(/#assessment\/path-family$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Verifica di sintesi: In famiglia');
  await expect(page.locator('article.card')).toHaveCount(3);
  const first = page.locator('article.card').first();
  await first.getByRole('radio').first().check();
  await first.getByRole('button', { name: 'Rispondi' }).click();
  await expect(first.getByRole('status')).toBeVisible();
  expect((await audit(page)).violations).toEqual([]);
  await page.getByRole('link', { name: 'Torna ai percorsi' }).click();
  await page.locator('details[data-path="family"] summary').click();
  await expect(page.locator('details[data-path="family"]')).toContainText('ne hai svolti 1');
});
