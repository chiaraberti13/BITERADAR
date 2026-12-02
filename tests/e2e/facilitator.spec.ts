import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('facilitator prepares a case-specific bilingual discussion without changing the set', async ({ page }) => {
  await page.goto('/#trainer');
  await page.getByRole('button', { name: /Segreteria e fornitori/ }).click();
  const draft = page.getByRole('textbox', { name: 'JSON', exact: true });
  const original = await draft.inputValue();
  const scenario = JSON.parse(original)[1];
  await page.getByLabel('Caso da discutere').selectOption(scenario.id);
  await page.getByLabel('Obiettivo della sessione').selectOption('1');
  await expect(page.getByText('Quale osservazione sostiene la tua ipotesi?')).toBeVisible();
  await page.getByRole('button', { name: 'Switch to English' }).click();
  await expect(page.getByLabel('Case to discuss')).toHaveValue(scenario.id);
  await page.getByText('Facilitator notes', { exact: true }).click();
  await expect(page.getByText(scenario.whatYouCannotConclude.en, { exact: true })).toBeVisible();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download facilitator sheet' }).click();
  const file = await pending;
  expect(await readFile((await file.path())!, 'utf8')).toContain(scenario.safeAction.en);
  await expect(draft).toHaveValue(original);
});
