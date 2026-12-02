import { Parser } from 'htmlparser2';
import type { Link } from '../types';
export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const allowed = new Set([
  'p',
  'br',
  'b',
  'strong',
  'i',
  'em',
  'u',
  'ul',
  'ol',
  'li',
  'div',
  'span',
  'h1',
  'h2',
  'h3',
  'table',
  'tr',
  'td',
  'th',
  'blockquote',
  'pre'
]);
const REDIRECT_PARAMS = ['url', 'u', 'next', 'redirect', 'redirect_uri', 'target', 'dest', 'redir', 'goto', 'continue'];
const DANGEROUS_SCHEME = /^\s*(javascript|vbscript|data|ms-msdt|search-ms):/i;

function web(raw: string) {
  if (raw.length > 4096 || !/^https?:\/\//i.test(raw)) return null;
  try {
    return new URL(raw);
  } catch {
    return null;
  }
}

function extractNestedHost(url: URL): string | undefined {
  for (const key of REDIRECT_PARAMS) {
    const val = url.searchParams.get(key);
    if (!val) continue;
    const inner = web(val);
    if (inner && inner.hostname !== url.hostname) return inner.hostname;
  }
  return undefined;
}

export function readContent(html: string, plain: string) {
  const links: Link[] = [],
    seen = new Set<string>(),
    dangerous = new Set<string>();
  let safeHtml = '',
    body = '',
    hidden = 0,
    depth = 0,
    anchor: { href: string; text: string; offset: number } | null = null;
  function add(target: string, label: string) {
    const schemeMatch = DANGEROUS_SCHEME.exec(target);
    if (schemeMatch) {
      if (dangerous.size < 16) dangerous.add(schemeMatch[1].toLowerCase() + ':');
      return false;
    }
    const url = web(target);
    if (!url) return;
    const key = target + '\n' + label;

    const visible =
      web(label.trim()) ??
      (/^(?:[a-z0-9-]+\.)+[a-z]{2,}(?:[/?#]\S*)?$/i.test(label.trim()) ? web('https://' + label.trim()) : null);
    const mismatch = !!visible && visible.hostname !== url.hostname;
    if (seen.has(key)) return mismatch;
    if (links.length >= 256) throw Error('links');
    seen.add(key);
    const nestedHost = extractNestedHost(url);
    links.push({
      target: url.href,
      label,
      host: url.hostname,
      mismatch,
      ...(nestedHost ? { nestedHost } : {})
    });
    return mismatch;
  }
  if (html) {
    const parser = new Parser(
      {
        onopentag(tag, attrs) {
          if (++depth > 128) throw Error('html');
          if (hidden || ['script', 'style', 'head', 'template', 'svg', 'math', 'iframe', 'object'].includes(tag)) {
            hidden++;
            return;
          }
          if (tag === 'a') anchor = { href: attrs.href ?? '', text: '', offset: safeHtml.length };
          if (allowed.has(tag)) {
            safeHtml += '<' + tag + '>';
            if (['p', 'br', 'li', 'div', 'tr'].includes(tag)) body += '\n';
          }
          if (tag === 'img') safeHtml += '[▧]';
        },
        ontext(t) {
          if (hidden) return;
          safeHtml += escapeHtml(t);
          body += t;
          if (anchor) anchor.text += t;
        },
        onclosetag(tag) {
          depth--;
          if (hidden) {
            hidden--;
            return;
          }
          if (tag === 'a' && anchor) {
            if (add(anchor.href, anchor.text.slice(0, 4096)))
              safeHtml = safeHtml.slice(0, anchor.offset) + '<mark>' + safeHtml.slice(anchor.offset) + '</mark>';
            anchor = null;
          }
          if (allowed.has(tag) && tag !== 'br') safeHtml += '</' + tag + '>';
        }
      },
      { decodeEntities: true }
    );
    parser.end(html);
  }
  for (const text of [plain, body])
    for (const m of text.matchAll(/https?:\/\/[^\s<>"']+/gi)) add(m[0].replace(/[.,;)]+$/, ''), '');
  const dangerousUris = [...dangerous];
  return {
    textBody: plain || body.trim(),
    safeHtml,
    links,
    ...(dangerousUris.length ? { dangerousUris } : {})
  };
}
