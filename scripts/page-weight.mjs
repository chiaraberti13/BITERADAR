// Measures what a first visit to each route downloads (gzip estimate of JS/CSS/fonts/other, in KiB)
// against the budgets in BUDGETS. Usage: serve `dist` on 127.0.0.1:4173, then `node scripts/page-weight.mjs`.
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4173';
const ROUTES = ['#overview', '#hub', '#sim/br-001', '#sim/br-005', '#sim/br-012', '#sim/br-017', '#guide', '#analyzer'];
// Gzip KiB budgets per route (JS + CSS); fonts and the parser worker are reported separately.
const BUDGETS = { simulation: 240, other: 340 };

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
let failed = false;
console.log('route'.padEnd(14), 'js+css'.padStart(8), 'fonts'.padStart(8), 'worker'.padStart(8), 'budget'.padStart(8));
for (const route of ROUTES) {
  const ctx = await browser.newContext({ serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const sizes = { code: 0, fonts: 0, worker: 0 };
  page.on('response', async (res) => {
    try {
      const body = await res.body();
      const gz = gzipSync(body).length / 1024;
      const url = res.url();
      if (/\.woff2?$/.test(url)) sizes.fonts += body.length / 1024;
      else if (/worker/.test(url)) sizes.worker += gz;
      else if (/\.(js|css)$/.test(url)) sizes.code += gz;
    } catch {
      // aborted or redirected responses have no body to measure
    }
  });
  await page.goto(`${BASE}/${route}`, { waitUntil: 'networkidle' });
  await ctx.close();
  const budget = route.startsWith('#sim') ? BUDGETS.simulation : BUDGETS.other;
  const over = sizes.code > budget;
  failed ||= over;
  const f = (n) => n.toFixed(0).padStart(8);
  console.log(route.padEnd(14), f(sizes.code), f(sizes.fonts), f(sizes.worker), f(budget), over ? 'OVER' : 'ok');
}
await browser.close();
process.exit(failed ? 1 : 0);
