import { test, expect } from './fixtures';
import { audit } from './helpers';

test('guide reading path focuses the chosen step and checklist tracks only marked items', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#guide/authentication');
  const path = page.getByRole('navigation', { name: 'Percorso di lettura' });
  await path.getByRole('button').nth(1).press('Enter');
  await expect(page.locator('#g-step-1')).toBeFocused();
  const check = page.locator('.guide-task-list').getByRole('checkbox').first();
  await check.check();
  await expect(page.getByText(/^Controlli spuntati: 1\//)).toBeVisible();
  await page.getByRole('button', { name: 'Azzera spunte' }).click();
  await expect(check).not.toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await audit(page)).violations).toEqual([]);
});

test('glossary comparison uses technical definitions and jumps to a term', async ({ page }) => {
  await page.goto('/#glossary');
  const comparison = page.locator('.gl-compare');
  await comparison.locator('summary').click();
  await expect(comparison.locator('.gl-compare-card')).toHaveCount(3);
  await comparison.getByRole('link', { name: 'DMARC', exact: true }).click();
  await expect(page.locator('#term-dmarc')).toBeFocused();
  await expect(page.locator('#term-dmarc')).toHaveAttribute('aria-current', 'true');
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.locator('#term-dmarc')).toContainText('DMARC');
});

test('actual findings power the causal evidence path and can be explored on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#analyzer');
  await page.getByRole('button', { name: 'Estratto incompleto' }).click();
  const path = page.locator('.evidence-path');
  await path.locator('summary').click();
  await expect(path).toContainText('Nessuna regola attivata');
  await page.goto('/#analyzer/sample/finance-request');
  await page.getByRole('button', { name: 'Sostituisci il messaggio e analizza l’esempio' }).click();
  await path.locator('summary').click();
  const select = path.getByLabel('Scegli un’evidenza');
  await expect(select).toBeVisible();
  await expect(path.locator('.evidence-path-steps li')).toHaveCount(3);
  const choices = await select.locator('option').count();
  if (choices > 1) {
    await select.selectOption({ index: 1 });
    const label = await select.locator('option:checked').textContent();
    await expect(path.locator('.evidence-path-steps li').first()).toContainText(label!);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await audit(page)).violations).toEqual([]);
});

test('citizen notebook shows only observations gathered, without the analyst hypothesis gate', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#sim/br-005');
  const app = page.getByRole('group', { name: 'App di messaggistica simulata' });
  const notebook = page.locator('.evidence-notebook');
  await expect(notebook).toHaveCount(0);
  await app.getByRole('button', { name: 'Rubrica' }).click();
  await expect(notebook.locator('li')).toHaveCount(1);
  await app.getByRole('button', { name: /^Chiama Mamma/ }).click();
  await expect(notebook).toBeVisible();
  await expect(notebook.locator('li')).toHaveCount(2);
  await expect(notebook.getByRole('button', { name: 'Registra l’ipotesi' })).toHaveCount(0);
  await app.getByRole('button', { name: 'Chat', exact: true }).click();
  await app.getByRole('button', { name: 'Blocca e segnala' }).click();
  await page.getByRole('button', { name: 'Ripeti simulazione' }).click();
  await expect(notebook).toHaveCount(0);
});
