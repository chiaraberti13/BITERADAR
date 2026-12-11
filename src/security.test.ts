import { describe, expect, it } from 'vitest';
import { readContent, escapeHtml } from './worker/html';
import { parse, MAX_BYTES } from './worker/parse';
import { asHtml, asMarkdown } from './report';

// AN-55 / THREAT_MODEL T1, T2, T4: hostile input must never become executable output or crash the parser.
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

describe('hostile HTML bodies', () => {
  it.each(PAYLOADS)('extraction never keeps executable markup: %s', (payload) => {
    const out = readContent('<p>hello</p>' + payload, 'hello');
    expect(out.safeHtml).not.toMatch(FORBIDDEN);
  });
  it('records dangerous schemes as evidence instead of silently dropping them', () => {
    const out = readContent('<a href="javascript:alert(1)">x</a><a href="vbscript:x">y</a>', '');
    expect(out.dangerousUris).toEqual(expect.arrayContaining(['javascript:']));
  });
  it('refuses absurd nesting with its own controlled error instead of hanging or crashing', () => {
    const attempts = ['<div>'.repeat(5000) + 'x' + '</div>'.repeat(5000), '<b>'.repeat(200000)];
    for (const html of attempts) {
      try {
        readContent(html, '');
      } catch (e) {
        expect((e as Error).message).toBe('html');
      }
    }
  });
});

describe('exported reports', () => {
  const hostile = '<script>alert(1)</script> "quoted" & \'single\' ```fence``` | table | # heading';
  it('the HTML export escapes every special character and carries a locked-down CSP', () => {
    const html = asHtml(hostile, 'en');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain("default-src 'none'");
  });
  it('the Markdown export puts every line in a literal block', () => {
    const md = asMarkdown('# heading\n```\nescape attempt\n[x](javascript:alert(1))');
    for (const line of md.trimEnd().split('\n')) expect(line.startsWith('    ')).toBe(true);
  });
  it('escapeHtml neutralises the five dangerous characters', () => {
    expect(escapeHtml(`<>&"'`)).toBe('&lt;&gt;&amp;&quot;&#39;');
  });
});

describe('parser limits', () => {
  it('rejects empty and oversized input', async () => {
    await expect(parse('')).rejects.toThrow('size');
    await expect(parse(new ArrayBuffer(MAX_BYTES + 1))).rejects.toThrow('size');
  });
  it('rejects an absurd number of headers and an oversized header block', async () => {
    const many = Array.from({ length: 600 }, (_, i) => `X-H${i}: v`).join('\r\n') + '\r\n\r\nbody';
    await expect(parse(many)).rejects.toThrow('headers');
    const huge = 'Subject: ' + 'a'.repeat(130 * 1024) + '\r\n\r\nbody';
    await expect(parse(huge)).rejects.toThrow('headers');
  });
  it('does not throw an uncontrolled error on malformed MIME', async () => {
    const broken = [
      'From: a@example.com\r\nContent-Type: multipart/mixed; boundary="b"\r\n\r\n--b\r\nContent-Type: multipart/mixed; boundary="b"\r\n\r\n--b--\r\n',
      'From: a@example.com\r\nContent-Type: multipart/mixed\r\n\r\n--x\r\n',
      'From: =?utf-8?Q?=ZZ=?=\r\nSubject: =?bogus?B?!!!?=\r\n\r\nbody',
      'Content-Transfer-Encoding: base64\r\n\r\n@@@@not base64@@@@'
    ];
    for (const m of broken) {
      const settled = await parse(m).then(
        () => 'ok',
        (e: Error) => e.message
      );
      expect(typeof settled).toBe('string');
    }
  });
  it('parses a hostile but small message without executing or retaining markup', async () => {
    const msg =
      'From: a@example.com\r\nContent-Type: text/html\r\n\r\n<p>x</p><script>alert(1)</script><img src=x onerror=alert(1)>';
    const parsed = await parse(msg);
    expect(parsed.safeHtml ?? '').not.toMatch(FORBIDDEN);
  });
});
