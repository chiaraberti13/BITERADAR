import { spawn } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';
import { chromium, expect } from '@playwright/test';

const url = 'http://127.0.0.1:4175/';
const server = spawn(process.execPath, ['scripts/serve.mjs'], {
  env: { ...process.env, PORT: '4175' },
  stdio: 'inherit'
});
let browser;
const samples = [];

async function analyze(page) {
  await page.getByRole('button', { name: 'Conferma biblioteca', exact: true }).click();
  await expect(page.getByRole('heading', { name: /Nessun segnale evidente/ })).toBeVisible();
}

try {
  let ready = false;
  for (let attempt = 0; attempt < 50; attempt++) {
    if (server.exitCode !== null) throw new Error('Preview server exited');
    try {
      ready = (await fetch(url)).ok;
      if (ready) break;
    } catch {
      // Wait for the preview server to bind.
    }
    await wait(100);
  }
  if (!ready) throw new Error('Build the app first with npm run build');
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  for (let run = 0; run < 3; run++) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    try {
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 150,
        downloadThroughput: 1_600_000 / 8,
        uploadThroughput: 750_000 / 8
      });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      const requests = new Map();
      let documentBytes = 0;
      cdp.on('Network.requestWillBeSent', ({ requestId, request }) => {
        if (request.url.startsWith(url)) requests.set(requestId, request.url);
      });
      cdp.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
        if (requests.delete(requestId)) documentBytes += encodedDataLength;
      });

      const started = performance.now();
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await analyze(page);
      const firstAnalysisMs = Math.round(performance.now() - started);
      const pageTargetBytes = documentBytes;
      await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
      const offlineReadyMs = Math.round(performance.now() - started);
      const precache = await page.evaluate(async () => {
        const key = (await globalThis.caches.keys()).find((name) => name.startsWith('biteradar-assets-'));
        if (!key) throw new Error('Asset cache missing');
        const cache = await globalThis.caches.open(key);
        const entries = await cache.keys();
        const sizes = await Promise.all(
          entries.map(async (request) => (await (await cache.match(request)).arrayBuffer()).byteLength)
        );
        return { entries: entries.length, bytes: sizes.reduce((total, size) => total + size, 0) };
      });

      await context.setOffline(true);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await analyze(page);
      samples.push({ firstAnalysisMs, pageTargetBytes, offlineReadyMs, ...precache });
    } finally {
      await context.close();
    }
  }
  console.log(JSON.stringify({ chromium: browser.version(), samples }, null, 2));
} finally {
  if (browser) await browser.close();
  server.kill();
}
