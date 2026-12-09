import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const routes = ['#sim', ...Array.from({ length: 10 }, (_, i) => '#sim/br-' + String(i + 2).padStart(3, '0'))];

test('every simulation offers glossary terms on demand, collapsed by default, in IT and EN, accessible when open', async ({
  page
}) => {
  await page.setViewportSize({ width: 1100, height: 1000 });
  for (const route of routes) {
    await page.goto('/' + route);
    const help = page.locator('details.term-help');
    await expect(help, route).toHaveCount(1);
    await expect(help, route).not.toHaveAttribute('open', '');
    await help.locator('summary').click();
    await expect(help.locator('dt a').first(), route).toBeVisible();
    await expect(help.locator('dd').first(), route).not.toBeEmpty();
    if (route === '#sim/br-008') {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      await page.getByRole('button', { name: 'EN' }).first().click();
      await expect(help.locator('summary')).toHaveText('Useful terms in this scene');
      await page.getByRole('button', { name: 'IT' }).first().click();
    }
  }
});
