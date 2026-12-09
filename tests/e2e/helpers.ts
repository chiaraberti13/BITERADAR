import { expect, type Page } from '@playwright/test';

/**
 * Select the OS colour scheme for a page. Playwright's Firefox only applies the emulation to a page
 * that is already loaded (a context-level `colorScheme` or an emulation set before the first
 * navigation is ignored there), so the app is opened first and the theme listener does the rest.
 * Later `goto` calls that only change the hash keep the same document, so the scheme holds.
 */
export async function setScheme(page: Page, scheme: 'light' | 'dark') {
  await page.goto('/#analyzer');
  await page.emulateMedia({ colorScheme: scheme });
  await expect(page.locator('html')).toHaveAttribute('data-theme', scheme);
}
