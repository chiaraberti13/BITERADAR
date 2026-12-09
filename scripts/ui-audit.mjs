// Rendered-UI audit: opens every route at many viewports and in both themes in a real browser and
// measures reflow overflow, interactive targets, touching/overlapping controls, small text and
// (optionally) axe violations. Output: JSON lines on stdout, summary on stderr.
//   node scripts/serve.mjs &   CHROMIUM_PATH=... node scripts/ui-audit.mjs [--axe] [--shots dir] [--routes a,b]
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const base = process.env.AUDIT_URL || 'http://127.0.0.1:4173/';
const routes = opt('--routes')
  ? opt('--routes').split(',')
  : [
      '#overview',
      '#guide',
      '#guide/what-is-phishing',
      '#guide/authentication',
      '#analyzer',
      '#labs/trust',
      '#study',
      '#game',
      '#sim',
      '#sim/br-002',
      '#sim/br-003',
      '#sim/br-004',
      '#sim/br-005',
      '#sim/br-006',
      '#sim/br-007',
      '#sim/br-008',
      '#sim/br-009',
      '#sim/br-010',
      '#sim/br-011',
      '#sim/br-012',
      '#hub',
      '#glossary',
      '#assessment',
      '#privacy'
    ];
const viewports = opt('--viewports')
  ? opt('--viewports')
      .split(',')
      .map((v) => v.split('x').map(Number))
  : [
      [320, 568],
      [375, 667],
      [390, 844],
      [430, 932],
      [667, 375],
      [768, 1024],
      [1024, 768],
      [1280, 720],
      [1440, 900],
      [1920, 1080],
      [2560, 1440],
      [3840, 2160]
    ];
const themes = opt('--theme') ? [opt('--theme')] : ['light', 'dark'];
const shots = opt('--shots');
if (shots) mkdirSync(shots, { recursive: true });

const measure = () => {
  const vis = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return (
      r.width > 0 &&
      r.height > 0 &&
      cs.visibility !== 'hidden' &&
      cs.display !== 'none' &&
      el.closest('[hidden],[inert]') === null
    );
  };
  const sel = (el) =>
    el.tagName.toLowerCase() +
    (el.id ? '#' + el.id : '') +
    (el.className && typeof el.className === 'string'
      ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
      : '');
  const out = {
    overflowX: document.documentElement.scrollWidth > innerWidth + 1,
    offenders: [],
    small: [],
    touching: [],
    overlap: [],
    tinyText: [],
    headerH: document.querySelector('header')?.getBoundingClientRect().height
  };
  const inScroller = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const o = getComputedStyle(p).overflowX;
      if ((o === 'auto' || o === 'scroll') && p.scrollWidth > p.clientWidth) return true;
    }
    return false;
  };
  for (const el of document.querySelectorAll('main *, header *, footer *')) {
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    if ((r.right > innerWidth + 1 || r.left < -1) && !inScroller(el) && out.offenders.length < 8)
      out.offenders.push(sel(el) + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
  }
  const ctl = [
    ...document.querySelectorAll(
      'a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=tab], summary'
    )
  ].filter(vis);
  const rects = ctl.map((el) => ({ el, r: el.getBoundingClientRect() }));
  for (const { el, r } of rects) {
    const inline =
      el.tagName === 'A' && el.closest('p, li, dd, small, span, td') && getComputedStyle(el).display === 'inline';
    if (!inline && (r.height < 24 || r.width < 24) && out.small.length < 10)
      out.small.push(sel(el) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }
  for (let i = 0; i < rects.length; i++)
    for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i],
        b = rects[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const dx = Math.max(b.r.left - a.r.right, a.r.left - b.r.right);
      const dy = Math.max(b.r.top - a.r.bottom, a.r.top - b.r.bottom);
      if (dx < 0 && dy < 0) {
        if (out.overlap.length < 6) out.overlap.push(sel(a.el) + ' x ' + sel(b.el));
      } else if (Math.max(dx, dy) >= 0 && Math.max(dx, dy) < 4 && Math.min(dx, dy) < 0 && out.touching.length < 6)
        out.touching.push(sel(a.el) + ' | ' + sel(b.el) + ' ' + Math.round(Math.max(dx, dy)) + 'px');
    }
  const walker = document.createTreeWalker(document.querySelector('main') ?? document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const n = walker.currentNode;
    if (!n.textContent.trim() || !n.parentElement || !vis(n.parentElement)) continue;
    const fs = parseFloat(getComputedStyle(n.parentElement).fontSize);
    const key = sel(n.parentElement);
    if (fs < 11.5 && !seen.has(key) && out.tinyText.length < 6) {
      seen.add(key);
      out.tinyText.push(key + ' ' + fs + 'px');
    }
  }
  return out;
};

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const bad = { overflow: 0, small: 0, touching: 0, overlap: 0, tiny: 0, axe: 0 };
let n = 0;
for (const theme of themes) {
  const ctx = await browser.newContext({ colorScheme: theme });
  if (opt('--lang') === 'en')
    await ctx.addInitScript(() =>
      localStorage.setItem('biteradar.preferences', JSON.stringify({ state: { language: 'en' }, version: 6 }))
    );
  const page = await ctx.newPage();
  for (const [w, h] of viewports) {
    await page.setViewportSize({ width: w, height: h });
    for (const route of routes) {
      await page.goto(base + route);
      await page.waitForSelector('main h1, main h2', { timeout: 8000 }).catch(() => {});
      await page.waitForTimeout(150);
      const m = await page.evaluate(measure);
      const rec = { route, w, h, theme, ...m };
      if (flag('--axe') && [320, 390, 768, 1280, 1920].includes(w))
        rec.axe = (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze()).violations.map(
          (v) => v.id + '×' + v.nodes.length
        );
      if (shots && (theme === 'light' ? [320, 390, 768, 1280, 1920].includes(w) : [390, 1280].includes(w)))
        await page.screenshot({ path: `${shots}/${route.replace(/[#/]/g, '_')}-${w}-${theme}.png`, fullPage: false });
      n++;
      if (m.overflowX || m.offenders.length) bad.overflow++;
      if (m.small.length) bad.small++;
      if (m.touching.length) bad.touching++;
      if (m.overlap.length) bad.overlap++;
      if (m.tinyText.length) bad.tiny++;
      if (rec.axe?.length) bad.axe++;
      console.log(JSON.stringify(rec));
    }
  }
  await ctx.close();
}
await browser.close();
console.error(`ui-audit: ${n} pages`, JSON.stringify(bad));
