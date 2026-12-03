import { readFile } from 'node:fs/promises';
import { expect, it, vi, afterEach } from 'vitest';
import { parse } from './parse';
import { readContent } from './html';
import { analyze } from '../lib/scoring';
import { extractDkimSelector, lookupDomain, lookupSecurityPosture } from '../lib/dns';

it('reads equivalent EML and compound Outlook fixtures, including a small-stream attachment', async () => {
  const fixture = (name: string) => readFile(new URL('../../tests/corpus/' + name, import.meta.url));
  const raw = await fixture('receipt.msg');
  const msg = await parse(Uint8Array.from(raw).buffer);
  const eml = await parse((await fixture('receipt.eml')).toString());
  expect([msg.subject, msg.from, analyze(msg).outcome]).toEqual([eml.subject, eml.from, 'no-signal']);
  expect(msg.attachments[0]).toMatchObject({ name: 'note.txt', type: 'text/plain', size: 14 });
  expect(msg.textBody).toBe(eml.textBody.trim());
});
it('returns insufficient coverage for a quoted or commented method and flags conflicting trusted records', async () => {
  const trace = '\r\nReceived: from relay.example by in1-smtp.messagingengine.com\r\nFrom: a@riva.example';
  for (const note of [
    '(notes; dmarc=pass header.from=riva.example; end)',
    '"notes; dmarc=pass header.from=riva.example; end"'
  ]) {
    const r = analyze(await parse('Authentication-Results: in1-smtp.messagingengine.com; ' + note + trace));
    expect(r.outcome).toBe('insufficient-data');
  }
  expect(
    analyze(
      await parse(
        'Authentication-Results: in1-smtp.messagingengine.com; dmarc=pass header.from=riva.example\r\nAuthentication-Results: in1-smtp.messagingengine.com; dmarc=fail header.from=riva.example' +
          trace
      )
    ).outcome
  ).toBe('suspicious');
});
it('decodes MIME transfer encoding and retains only passive HTML structure', async () => {
  const html = '<div style="color:red"><img src="https://images.example/a"><b>Promemoria</b><form><input></form></div>';
  const msg = await parse(
    'From: a@riva.example\r\nContent-Type: text/html\r\nContent-Transfer-Encoding: base64\r\n\r\n' +
      Buffer.from(html).toString('base64')
  );
  expect(msg.safeHtml).toContain('<b>Promemoria</b>');
  expect(msg.safeHtml).not.toMatch(/src=|style=|<img|<form|input|https:/);
  expect(readContent('<p>leggi &lt;nota&gt;</p>', '').safeHtml).toContain('&lt;nota&gt;');
  expect(() => readContent('<div>'.repeat(140), '')).toThrow();
});
it('collects visible URLs from both MIME alternatives without duplicating shared links', () => {
  const plain = 'https://plain.example/ https://shared.example/';
  const content = readContent('<p>https://shared.example/ https://html.example/</p>', plain);
  expect(content.textBody).toBe(plain);
  expect(content.links.map((link) => link.host)).toEqual(['plain.example', 'shared.example', 'html.example']);
});
it('extracts nested open-redirect targets and detects dangerous URI schemes statically', () => {
  const content = readContent(
    '<a href="https://trusted.example/go?next=https://evil.example/login">Vai</a><a href="javascript:alert(1)">Click</a>',
    ''
  );
  expect(content.links[0].nestedHost).toBe('evil.example');
  expect(content.dangerousUris).toContain('javascript:');
  expect(content.safeHtml).not.toContain('javascript:');
});
afterEach(() => vi.unstubAllGlobals());
it('sends only the selected domain to the resolver and filters DNS replies', async () => {
  const request = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      Status: 0,
      Answer: [
        { type: 16, data: '"v=spf1 -all"' },
        { type: 16, data: '"v=DMARC1; p=reject"' }
      ]
    })
  });
  vi.stubGlobal('fetch', request);
  expect(await lookupDomain('riva.example', new AbortController().signal)).toMatchObject([
    { kind: 'SPF', values: ['v=spf1 -all'] },
    { kind: 'DMARC', values: ['v=DMARC1; p=reject'] }
  ]);
  expect(request.mock.calls.map((x) => x[0])).toEqual([
    'https://cloudflare-dns.com/dns-query?name=riva.example&type=TXT',
    'https://cloudflare-dns.com/dns-query?name=_dmarc.riva.example&type=TXT'
  ]);
  expect(request.mock.calls[0][1].headers).toEqual({ Accept: 'application/dns-json' });
  await expect(lookupDomain('learner@riva.example', new AbortController().signal)).rejects.toThrow();
  expect(request).toHaveBeenCalledTimes(2);
});
it('parses DKIM selectors and queries MX/MTA-STS/BIMI/DKIM posture via DoH', async () => {
  const sel = extractDkimSelector([{ key: 'dkim-signature', value: 'v=1; a=rsa-sha256; d=riva.example; s=s1;' }]);
  expect(sel).toEqual({ selector: 's1', domain: 'riva.example' });
  const request = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      Status: 0,
      Answer: [
        { type: 15, data: '10 mx.riva.example.' },
        { type: 16, data: '"v=STSv1; id=2026"' },
        { type: 16, data: '"v=BIMI1; l=https://riva.example/logo.svg"' },
        { type: 16, data: '"v=DKIM1; k=rsa; p=MIIBIjAN"' }
      ]
    })
  });
  vi.stubGlobal('fetch', request);
  const res = await lookupSecurityPosture('riva.example', new AbortController().signal, sel);
  expect(res).toMatchObject([
    { kind: 'MX', values: ['10 mx.riva.example.'] },
    { kind: 'MTA-STS', values: ['v=STSv1; id=2026'] },
    { kind: 'BIMI', values: ['v=BIMI1; l=https://riva.example/logo.svg'] },
    { kind: 'DKIM', name: 's1._domainkey.riva.example', values: ['p=…'] }
  ]);
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ Status: 0, Answer: [{ type: 16, data: '"v=DKIM1; p="' }] })
    })
  );
  const revoked = await lookupSecurityPosture('riva.example', new AbortController().signal, sel);
  expect(revoked.at(-1)).toMatchObject({ kind: 'DKIM', values: ['p='] });
});

it('keeps independent DNS observations when one query fails and distinguishes a missing name', async () => {
  const request = vi
    .fn()
    .mockRejectedValueOnce(Error('network'))
    .mockResolvedValueOnce({ ok: true, json: async () => ({ Status: 3 }) })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ Status: 0 }) });
  vi.stubGlobal('fetch', request);
  const rows = await lookupSecurityPosture('riva.example', new AbortController().signal);
  expect(rows.map((r) => r.status)).toEqual(['unavailable', 'nxdomain', 'empty']);
  expect(rows.every((r) => Number.isFinite(Date.parse(r.observedAt)))).toBe(true);
});
