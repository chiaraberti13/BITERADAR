import { expect, type Page } from '@playwright/test';

/**
 * Select the OS colour scheme for a page. Playwright's Firefox only applies the emulation to a page
 * that is already loaded (a context-level `colorScheme` or an emulation set before the first
 * navigation is ignored there), so the app is opened first and the theme listener does the rest.
 * Later `goto` calls that only change the hash keep the same document, so the scheme holds.
 */
export async function setScheme(page: Page, scheme: 'light' | 'dark') {
  await page.goto('/#analyzer');
  // The kit starts in Light (approved prototype); Dark is an explicit, saved choice.
  await page.emulateMedia({ colorScheme: scheme });
  await page.evaluate((t) => localStorage.setItem('ds-theme', t), scheme);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', scheme);
}

/**
 * Run axe once CSS transitions have settled: the active tab's colour animates when the route changes,
 * and a mid-transition frame can measure a contrast just under the threshold.
 */
export async function audit(page: Page) {
  const { default: AxeBuilder } = await import('@axe-core/playwright');
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));
  return new AxeBuilder({ page }).analyze();
}
