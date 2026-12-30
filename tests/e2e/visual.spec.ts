import { expect, test } from './fixtures';
import { setScheme } from './helpers';

// DS-04: visual regression baselines, Light/Dark × IT/EN. Pixel output depends on the platform's fonts, so the
// baselines are generated and compared on the same Linux/Chromium image and the suite runs only on demand:
//   npm run test:visual           compare against the committed baselines
//   npm run test:visual:update    regenerate them after an intentional visual change
test.skip(!process.env.VISUAL, 'Visual regression runs on demand (VISUAL=1)');

const mobile = ['#overview', '#guide', '#glossary', '#sim/br-001', '#sim/br-004', '#sim/br-010'];
const desktop = ['#overview', '#sim/br-004'];
const shots = [
  ...mobile.map((route) => ({ route, width: 390, height: 844 })),
  ...desktop.map((route) => ({ route, width: 1280, height: 900 }))
];

for (const scheme of ['light', 'dark'] as const)
  for (const lang of ['it', 'en'] as const)
    for (const { route, width, height } of shots)
      test(`${route} ${width}px ${scheme} ${lang}`, async ({ browser }) => {
        const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
        // This test builds its own context, so it skips the first-visit welcome like the shared fixtures do.
        await ctx.addInitScript(() => localStorage.setItem('biteradar-onboarded', '1'));
        const page = await ctx.newPage();
        await setScheme(page, scheme);
        await page.goto('/' + route);
        await page.locator('main h1:visible').first().waitFor();
        if (lang === 'en') {
          await page.getByRole('button', { name: 'EN' }).first().click();
          await expect(page.locator('html')).toHaveAttribute('lang', 'en');
        }
        await expect(page).toHaveScreenshot(`${route.replace(/[#/]/g, '-')}-${width}-${scheme}-${lang}.png`, {
          animations: 'disabled',
          maxDiffPixelRatio: 0.01
        });
        await ctx.close();
      });
