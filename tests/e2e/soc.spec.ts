import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const external = (page: import('@playwright/test').Page) => {
  const urls: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) urls.push(r.url());
  });
  return urls;
};

test('SOC virtual desktop: windows, triage, redacted export, reset, no network, axe', async ({ page }) => {
  const urls = external(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/#soc');
  const bar = page.getByRole('navigation', { name: 'Barra delle applicazioni' });
  await expect(page.getByRole('heading', { level: 1 })).toContainText('desktop virtuale');
  // Window manager: minimize, reopen from the taskbar, move with the keyboard, close.
  await page.getByRole('button', { name: 'Riduci a icona: Coda ticket' }).click();
  await expect(page.getByRole('heading', { name: 'Coda ticket', level: 2 })).toHaveCount(0);
  await bar.getByRole('button', { name: 'Coda ticket' }).click();
  const queue = page.locator('div.soc-win', { hasText: 'T-101' }).first();
  const before = await queue.boundingBox();
  await page.getByRole('button', { name: /Sposta la finestra.*Coda ticket/ }).focus();
  await page.keyboard.press('ArrowRight');
  expect((await queue.boundingBox())!.x).toBe(before!.x + 16);
  // Triage T-102.
  await page.getByRole('button', { name: /T-102/ }).click();
  await page.getByRole('button', { name: 'Prendi in carico' }).click();
  await page.getByRole('button', { name: 'Raccogli' }).first().click();
  await page.getByRole('button', { name: 'Raccogli' }).first().click();
  await bar.getByRole('button', { name: 'Rubrica indipendente' }).click();
  await page.getByRole('button', { name: /Verifica con la rubrica/ }).click();
  await expect(page.getByRole('status').first()).toContainText('NON conosce');
  await bar.getByRole('button', { name: 'Valutazione' }).click();
  await page.getByLabel('Sospetto').check();
  await page.getByLabel('Confidenza').selectOption('high');
  await page.getByRole('button', { name: 'Registra la valutazione' }).click();
  await page.getByRole('button', { name: 'Chiudi il ticket' }).click();
  await expect(page.getByText(/Punteggio di allenamento: 4\/4/)).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /JSON/ }).click()]);
  expect(dl.suggestedFilename()).toBe('T-102.json');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  // English, then reset.
  await page.getByRole('button', { name: 'EN' }).first().click();
  await expect(page.getByRole('navigation', { name: 'Taskbar' })).toBeVisible();
  await page.getByRole('button', { name: 'Reset session' }).click();
  await expect(page.getByRole('button', { name: /T-102/ })).toContainText('New');
  expect(urls).toEqual([]);
});

test('SOC virtual desktop stacks windows on a phone without overflow and passes axe', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/#soc');
  await expect(page.getByRole('heading', { name: 'Coda ticket', level: 2 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
