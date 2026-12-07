import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
const root = resolve('dist');
const { headers } = JSON.parse(await readFile('vercel.json', 'utf8'));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json',
  '.md': 'text/plain; charset=utf-8'
};
createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = resolve(root, '.' + path + (path.endsWith('/') ? 'index.html' : ''));
    if (!file.startsWith(root + sep)) throw Error('path');
    const bytes = await readFile(file);
    // This server speaks plain HTTP: WebKit would upgrade subresources to HTTPS and fail the TLS
    // handshake, so only this local copy drops `upgrade-insecure-requests` (vercel.json is unchanged).
    for (const { key, value } of headers[0].headers)
      res.setHeader(key, value.replace(/;\s*upgrade-insecure-requests/, ''));
    res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream');
    // Production hosting compresses text assets; do the same so the local/CI audit measures realistic transfer sizes.
    const compressible = ['.html', '.css', '.js', '.svg', '.json', '.webmanifest', '.md'].includes(extname(file));
    if (compressible && /\bgzip\b/.test(String(req.headers['accept-encoding'] ?? ''))) {
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.end(gzipSync(bytes));
    } else res.end(bytes);
  } catch {
    res.statusCode = 404;
    res.end();
  }
}).listen(Number(process.env.PORT || 4173), '127.0.0.1');
