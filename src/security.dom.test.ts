// @vitest-environment jsdom
import DOMPurify from 'dompurify';
import { describe, expect, it } from 'vitest';
import { readContent } from './worker/html';

// Second layer: the isolated body view re-sanitises with DOMPurify (THREAT_MODEL T1).
const PAYLOADS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '<svg onload=alert(1)><circle/></svg>',
  '<a href="javascript:alert(1)">x</a>',
  '<a href="  JaVaScRiPt:alert(1)">x</a>',
  '<a href="data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==">x</a>',
  '<iframe src="https://evil.example"></iframe>',
  '<form action="https://evil.example"><input name=p></form>',
  '<meta http-equiv="refresh" content="0;url=https://evil.example">',
  '<base href="https://evil.example/">',
  '<style>body{background:url(https://evil.example/x)}</style>',
  '<div style="background:url(https://evil.example/x)">x</div>',
  '<object data="https://evil.example"></object><embed src="https://evil.example">',
  '<p onmouseover="alert(1)">hover</p>',
  '<math><mi xlink:href="javascript:alert(1)">x</mi></math>',
  '<a href="vbscript:msgbox(1)">x</a>',
  '<!--[if IE]><script>alert(1)</script><![endif]-->',
  '<noscript><p title="</noscript><img src=x onerror=alert(1)>"></noscript>'
];
const FORBIDDEN =
  /<\s*(script|iframe|object|embed|form|meta|base|svg|math|style|img|link)\b|\son[a-z]+\s*=|javascript:|vbscript:|data:text\/html|url\s*\(/i;

// Same configuration as the isolated body view in `Results.tsx`.
const sanitize = (html: string) =>
  DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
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
      'blockquote',
      'pre',
      'mark'
    ],
    ALLOWED_ATTR: []
  });

describe('isolated body view', () => {
  it.each(PAYLOADS)('removes hostile markup even if extraction missed it: %s', (payload) => {
    const out = sanitize(readContent('<p>hello</p>' + payload, 'hello').safeHtml + payload);
    expect(out).not.toMatch(FORBIDDEN);
    expect(out).toContain('hello');
  });
});
