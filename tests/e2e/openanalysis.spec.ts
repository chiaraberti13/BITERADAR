import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('an open analysis shows a privacy note and can be cleared in one click', async ({ page }) => {
  await page.goto('/#analyzer');
  await page.locator('.example-item button').first().click();
  const note = page.locator('.open-analysis');
  await expect(note).toBeVisible();
  expect((await new AxeBuilder({ page }).include('.open-analysis').analyze()).violations).toEqual([]);
  await note.getByRole('button').click();
  await expect(note).toHaveCount(0);
  await expect(page.locator('section.result')).toHaveCount(0);
});

test('Essential view hides raw details; Technical view reveals them', async ({ page }) => {
  await page.goto('/#analyzer');
  await page.locator('.example-item button').first().click();
  const raw = page.locator('.result details code').first();
  const group = page.getByRole('group', { name: 'Vista' });
  await expect(group.getByRole('button', { name: 'Essenziale' })).toHaveAttribute('aria-pressed', 'true');
  await expect(raw).toBeHidden();
  await group.getByRole('button', { name: 'Tecnica' }).click();
  await expect(group.getByRole('button', { name: 'Tecnica' })).toHaveAttribute('aria-pressed', 'true');
  await raw.locator('xpath=ancestor::details[1]').locator('summary').click();
  await expect(raw).toBeVisible();
});
