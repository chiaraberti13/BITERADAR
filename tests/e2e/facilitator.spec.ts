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
  await expect(page.getByRole('heading', { name: 'Partial-credit answer · 1/3' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Reasoned answer · 3/3' })).toBeVisible();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download facilitator sheet' }).click();
  const file = await pending;
  const exported = await readFile((await file.path())!, 'utf8');
  expect(exported).toContain(scenario.safeAction.en);
  expect(exported).toContain('Partial-credit answer · 1/3');
  expect(exported).toContain('Reasoned answer · 3/3');
  await page.getByLabel('Discussion case source').selectOption('1');
  await expect(page.getByLabel('Case to discuss').locator('option')).toHaveCount(26);
  await expect(draft).toHaveValue(original);
});

test('trainer can set an expected action that differs from the judgment default', async ({ page }) => {
  await page.goto('/#trainer');
  await page.getByText('Aggiungi uno scenario con modulo guidato', { exact: true }).click();
  await page.getByRole('textbox', { name: 'Titolo (IT)', exact: true }).fill('Conferma dal fornitore');
  await page.getByRole('textbox', { name: 'Situazione osservata (IT)', exact: true }).fill('Messaggio di prova.');
  await page.getByRole('combobox', { name: /Giudizio atteso/ }).selectOption('legitimate');
  await page.getByRole('combobox', { name: /Azione attesa/ }).selectOption('verify');
  await page.getByRole('button', { name: 'Aggiungi al set JSON' }).click();
  const draft = JSON.parse(await page.getByRole('textbox', { name: 'JSON', exact: true }).inputValue());
  expect(draft.at(-1)).toMatchObject({
    answer: 'legitimate',
    safeActionChoice: 'verify',
    safeAction: {
      it: 'Sospendi e verifica fuori banda',
      en: 'Pause and verify through a separate channel'
    }
  });

  await page.getByRole('link', { name: 'Spot the Phish →' }).click();
  await page.getByRole('button', { name: 'Set del formatore' }).click();
  const card = page.locator('.game-card');
  await card.getByRole('button', { name: 'Legittima', exact: true }).click();
  await card.getByRole('button', { name: 'Prosegui dal canale ufficiale già verificato' }).click();
  await card.getByRole('button', { name: /Prossimo caso/ }).click();
  await expect(card.getByRole('heading', { name: 'Conferma dal fornitore' })).toBeVisible();
  await card.getByRole('button', { name: 'Legittima', exact: true }).click();
  await card.getByRole('button', { name: 'Sospendi e verifica fuori banda' }).click();
  await expect(card.getByText(/Azione coerente con il caso/)).toBeVisible();
});
