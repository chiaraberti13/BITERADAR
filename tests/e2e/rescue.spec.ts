import { expect, test } from './fixtures';

// AN-50: the "I clicked" guide opens with a local triage that orders first steps by what the person did.
test('rescue triage orders steps by urgency and adds company steps', async ({ page }) => {
  await page.goto('/#guide/i-clicked-what-now');
  const box = page.locator('.rescue');
  await expect(box).toBeVisible();
  await expect(box.getByRole('listitem')).toHaveCount(0);
  await box.getByLabel(/Ho solo aperto il link|I only opened the link/).check();
  await box.getByLabel(/Ho già fatto un pagamento|I already made a payment/).check();
  const first = box.locator('ol li').first();
  await expect(first).toContainText(/banca|bank/i);
  await box.getByLabel(/lavoro|work device/).check();
  await expect(box.locator('ol li').first()).toContainText(/IT|security/i);
});
