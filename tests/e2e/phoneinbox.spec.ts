import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * AN-20 — interface realism for the virtual phone (BR-001): a lock-screen
 * notification stack and a Messages inbox where the scam SMS sits next to
 * ordinary, legitimate conversations. The learner recognises the scam in
 * context, and the benign threads are inert (no decision, no links to open).
 */

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => {
    localStorage.setItem(
      'biteradar.preferences',
      JSON.stringify({ state: { language: 'it', assessment: {}, practice: {}, lastGuide: null }, version: 7 })
    );
  });
});

test('lock screen shows a realistic notification stack', async ({ page }) => {
  await page.goto('/#sim/br-001');
  const notifs = page.locator('.ph-notif');
  // The scam SMS plus two ordinary notifications (bank code, a friend).
  await expect(notifs).toHaveCount(3);
});

test('Messages inbox lists the scam among ordinary conversations', async ({ page }) => {
  await page.goto('/#sim/br-001');
  // Open the scam SMS from its notification, then step back to the inbox.
  await page.locator('.ph-notif').first().click();
  await expect(page.getByRole('button', { name: 'Segnala come spam e blocca' })).toBeVisible();
  await page.getByRole('button', { name: '← Conversazioni' }).click();
  await expect(page.getByRole('heading', { name: 'Conversazioni' })).toBeVisible();
  await expect(page.locator('.ph-thread')).toHaveCount(3);
  // The phone region stays accessible with the inbox open.
  const inboxAxe = await new AxeBuilder({ page }).include('.ph-os').withTags(WCAG).analyze();
  expect(inboxAxe.violations).toEqual([]);
});

test('a benign thread is inert and explains why it is safe', async ({ page }) => {
  await page.goto('/#sim/br-001');
  await page.locator('.ph-notif').first().click();
  await page.getByRole('button', { name: '← Conversazioni' }).click();
  // Second row is the legitimate bank code (an everyday distractor).
  await page.locator('.ph-thread').nth(1).click();
  await expect(page.getByText('Perché è sicuro')).toBeVisible();
  // No decision controls: it is read-only, nothing to report or delete.
  await expect(page.getByRole('button', { name: 'Segnala come spam e blocca' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Elimina conversazione' })).toHaveCount(0);
  const benignAxe = await new AxeBuilder({ page }).include('.ph-os').withTags(WCAG).analyze();
  expect(benignAxe.violations).toEqual([]);
});

test('opening Messages from the home grid shows the inbox list', async ({ page }) => {
  await page.goto('/#sim/br-001');
  // From the scam notification into the thread, Home, then the Messages app → inbox list.
  await page.locator('.ph-notif').first().click();
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await page.getByRole('button', { name: 'Messaggi' }).click();
  await expect(page.getByRole('heading', { name: 'Conversazioni' })).toBeVisible();
  await expect(page.locator('.ph-thread')).toHaveCount(3);
});
