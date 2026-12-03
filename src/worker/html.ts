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
const HIDING_STYLE =
  /display\s*:\s*none|visibility\s*:\s*hidden|font-size\s*:\s*0(?:px|pt|em|rem|%)?\s*(?:;|$|!)|opacity\s*:\s*0(?:\.0+)?\s*(?:;|$|!)|(?:max-height|height|width)\s*:\s*0(?:px|pt)?\s*(?:;|$|!)[^"]*overflow\s*:\s*hidden|text-indent\s*:\s*-\d{3,}/i;
const NAMED: Record<string, string> = {
  white: 'ffffff',
  black: '000000',
  silver: 'c0c0c0',
  gray: '808080',
  grey: '808080'
};
function rgbOf(raw: string): [number, number, number] | null {
  const v = raw.trim().toLowerCase();
  const name = NAMED[v];
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(name ? '#' + name : v)?.[1];
  if (hex) {
    const f = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
    return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)) as [number, number, number];
  }
  const m = /^rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})/.exec(v);
  return m ? ([+m[1], +m[2], +m[3]].map((n) => Math.min(255, n)) as [number, number, number]) : null;
}
const luminance = ([r, g, b]: [number, number, number]) =>
  [r, g, b]
    .map((c) => c / 255)
    .reduce(
      (sum, c, i) => sum + (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][i],
      0
    );
/** WCAG 2.x contrast ratio between two CSS colours, or null when either cannot be parsed. */
export function contrastRatio(a: string, b: string): number | null {
  const x = rgbOf(a),
    y = rgbOf(b);
  if (!x || !y) return null;
  const [hi, lo] = [luminance(x), luminance(y)].sort((m, n) => n - m);
  return (hi + 0.05) / (lo + 0.05);
}
const styleValue = (style: string, prop: string) =>
  new RegExp('(?:^|;)\\s*' + prop + '\\s*:\\s*([^;!]+)', 'i').exec(style)?.[1].trim();
const isPadding = (c: string) => {
  const n = c.charCodeAt(0);
  return /\s/.test(c) || n === 0x34f || n === 0xad || (n >= 0x200b && n <= 0x200f) || n === 0x2060 || n === 0x2064;
};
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
    dangerous = new Set<string>(),
    concealStack: boolean[] = [],
    backgrounds: (string | null)[] = [];
  let safeHtml = '',
    body = '',
    hidden = 0,
    depth = 0,
    images = 0,
    concealed = 0,
    concealedChars = 0,
    concealedSample = '',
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
          const style = attrs.style ?? '';
          const ownBg =
            styleValue(style, 'background-color') ?? styleValue(style, 'background')?.split(/\s+/)[0] ?? null;
          backgrounds.push(ownBg);
          const bg = ownBg ?? [...backgrounds].reverse().find(Boolean) ?? null;
          const fg = styleValue(style, 'color');
          const lowContrast = !!(fg && bg && (contrastRatio(fg, bg) ?? 21) < 1.2);
          const conceals = !hidden && (attrs.hidden !== undefined || HIDING_STYLE.test(style) || lowContrast);
          concealStack.push(conceals);
          if (conceals) concealed++;
          if (tag === 'img' && !hidden) images++;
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
          if (concealed) {
            for (const c of t) if (!isPadding(c)) concealedChars++;
            if (concealedSample.length < 80) concealedSample += t.trim().slice(0, 80 - concealedSample.length) + ' ';
          }
          safeHtml += escapeHtml(t);
          body += t;
          if (anchor) anchor.text += t;
        },
        onclosetag(tag) {
          depth--;
          if (concealStack.pop()) concealed--;
          backgrounds.pop();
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
    ...(dangerousUris.length ? { dangerousUris } : {}),
    ...(concealedChars > 0 ? { hiddenText: { chars: concealedChars, sample: concealedSample.trim() } } : {}),
    ...(images ? { imageCount: images } : {})
  };
}
