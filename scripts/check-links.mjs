// Checks that every external URL cited by the guides responds. Network access required.
// Usage: node scripts/check-links.mjs [--strict]   (--strict exits 1 on any failure)
import { readFile } from 'node:fs/promises';
const guides = JSON.parse(await readFile('src/content/guides.json', 'utf8'));
const urls = new Map();
for (const g of guides)
  for (const url of [g.source, ...(g.references ?? []).map((r) => r.url)])
    urls.set(url, [...(urls.get(url) ?? []), g.slug]);
const strict = process.argv.includes('--strict');
async function probe(url) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const res = await fetch(url, {
        method,
        redirect: 'follow',
        signal: AbortSignal.timeout(15000),
        headers: { 'user-agent': 'biteradar-link-check' }
      });
      if (res.ok) return { ok: true, status: res.status, final: res.url };
      if (method === 'GET') return { ok: false, status: res.status };
    } catch (error) {
      if (method === 'GET') return { ok: false, status: String(error.cause?.code ?? error.message) };
    }
  }
}
const results = [];
for (const [url, slugs] of urls) results.push({ url, slugs, ...(await probe(url)) });
for (const r of results)
  console.log(
    (r.ok ? 'OK   ' : 'FAIL ') +
      String(r.status).padEnd(8) +
      r.url +
      (r.final && r.final !== r.url ? ' -> ' + r.final : '')
  );
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} reachable`);
if (strict && failed.length) process.exit(1);
