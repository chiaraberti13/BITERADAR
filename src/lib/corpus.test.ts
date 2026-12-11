import { describe, it, expect } from 'vitest';
import { parse } from '../worker/parse';
import { analyze } from './scoring';
import { examples } from '../content/examples';
import { asMarkdown, reportText, asHtml } from '../report';
import { dailyScenario, SCENARIOS } from '../content/dailyChallenge';
import { ips } from './indicators';
import { asciiLookalike, hasInvisibleUnicode, lookalike } from './lookalike';
import { inspectFile } from '../worker/attachments';
import { iocJson, DEFAULT_REDACTION, maskName } from '../report';
import { RULES, ruleGuideSlug } from '../rules';
import guides from '../content/guides.json';
const trace = 'Received: from relay.example by in1-smtp.messagingengine.com; Wed, 4 Mar 2026 12:00:00 +0000';
const auth = 'Authentication-Results: in1-smtp.messagingengine.com; ';
const from = 'From: desk@riva.example';
const pass = auth + 'dmarc=pass header.from=riva.example';
const fail = auth + 'dmarc=fail header.from=riva.example';
const message = (...lines: string[]) => lines.join('\r\n');
const run = async (raw: string, receiver = '') => analyze(await parse(raw), receiver);
describe('labelled synthetic corpus', () => {
  for (const lang of ['it', 'en'] as const)
    for (const [i, s] of examples.entries()) {
      it(lang + ' ' + s.title[lang], async () =>
        expect((await run(s.message(lang))).outcome).toBe(
          ['no-signal', 'strong-risk', 'suspicious', 'no-signal', 'insufficient-data'][i]
        )
      );
    }
  const cases: [string, string, string, string?][] = [
    ['untrusted result', message(trace, fail, from), 'suspicious', 'auth.dmarc.fail'],
    [
      'different service',
      message(fail.replace('in1-smtp.messagingengine.com', 'unlisted.example'), trace, from),
      'suspicious'
    ],
    ['body quotation', message(trace, from, '', fail), 'insufficient-data'],
    ['missing From', message(pass, trace), 'insufficient-data'],
    ['duplicate From', message(pass, trace, from, from), 'insufficient-data'],
    ['missing trace', message(fail, from), 'insufficient-data'],
    ['contradiction', message(pass, trace, fail, from), 'suspicious', 'auth.conflict'],
    ['unrelated DMARC', message(fail.replace('riva.example', 'other.example'), trace, from), 'insufficient-data'],
    ['aligned SPF', message(auth + 'spf=pass smtp.mailfrom=sender@riva.example', trace, from), 'no-signal'],
    [
      'misaligned SPF',
      message(auth + 'spf=pass smtp.mailfrom=elsewhere.example', trace, from),
      'suspicious',
      'auth.alignment'
    ],
    ['aligned DKIM', message(auth + 'dkim=pass header.d=riva.example', trace, from), 'no-signal'],
    [
      'another DKIM aligns',
      message(auth + 'dkim=pass header.d=elsewhere.example; dkim=pass header.d=riva.example', trace, from),
      'no-signal'
    ],
    ['DMARC covers alignment', message(pass + '; spf=pass smtp.mailfrom=other.example', trace, from), 'no-signal'],
    ['role on company domain', message(pass, trace, 'From: Direzione <director@riva.example>'), 'no-signal'],
    ['reply elsewhere', message(pass, trace, from, 'Reply-To: other@reply.example'), 'suspicious', 'identity.reply'],
    ['normal reply', message(pass, trace, from, 'Reply-To: other@riva.example'), 'no-signal'],
    [
      'urgent newsletter',
      message(pass, trace, from, 'Subject: urgente', 'List-Id: <news.riva.example>'),
      'no-signal',
      'body.urgency'
    ],
    ['ARC context', message(fail, trace, 'ARC-Seal: i=1; cv=pass', from), 'strong-risk'],
    [
      'internal hop',
      message('Received: from in1-smtp.messagingengine.com by in1-smtp.messagingengine.com', pass, trace, from),
      'no-signal'
    ],
    [
      'suffix impersonation',
      message(pass, trace.replace('in1-smtp.messagingengine.com', 'in1-smtp.messagingengine.com.example'), from),
      'insufficient-data'
    ],
    [
      'Outlook',
      message(
        pass.replace('in1-smtp.messagingengine.com', 'in.protection.outlook.com'),
        trace.replace('in1-smtp.messagingengine.com', 'in.protection.outlook.com'),
        from
      ),
      'no-signal'
    ],
    ['compauth only', message(auth + 'compauth=pass', trace, from), 'insufficient-data'],
    ['folded', message(auth.trimEnd(), ' dmarc=pass header.from=riva.example', trace, from), 'no-signal'],
    [
      'anchor mismatch',
      message(pass, trace, from, 'Content-Type: text/html', '', '<a href="https://b.example/">https://a.example/</a>'),
      'suspicious',
      'link.mismatch'
    ],
    [
      'anchor same',
      message(pass, trace, from, 'Content-Type: text/html', '', '<a href="https://a.example/">https://a.example/</a>'),
      'no-signal'
    ],
    [
      'display name impersonation',
      message(pass, trace, 'From: "assistenza@banca.example" <mail@riva.example>'),
      'suspicious',
      'identity.display'
    ],
    [
      'display name echoes own address',
      message(pass, trace, 'From: "desk@riva.example" <desk@riva.example>'),
      'no-signal'
    ],
    [
      'hidden preheader text is flagged but low',
      message(
        pass,
        trace,
        from,
        'Content-Type: text/html',
        '',
        '<div style="display:none;font-size:0">Ricevuta del pagamento accreditata sul conto della società</div><p>Ciao</p>'
      ),
      'no-signal',
      'body.hidden'
    ],
    [
      'white-on-white text is hidden by contrast',
      message(
        pass,
        trace,
        from,
        'Content-Type: text/html',
        '',
        '<div style="background-color:#ffffff"><span style="color:#fefefe">Verifica completata, nessuna azione richiesta sul conto aziendale</span></div>'
      ),
      'no-signal',
      'body.hidden'
    ],
    [
      'dark text on a light background is not hidden',
      message(
        pass,
        trace,
        from,
        'Content-Type: text/html',
        '',
        '<div style="background:#ffffff"><span style="color:#222222">Verifica completata, nessuna azione richiesta sul conto aziendale</span></div>'
      ),
      'no-signal'
    ],
    [
      'short hidden padding is ignored',
      message(
        pass,
        trace,
        from,
        'Content-Type: text/html',
        '',
        '<span style="display:none">&nbsp;&zwnj; ok</span><p>Ciao</p>'
      ),
      'no-signal'
    ],
    [
      'message-id from unrelated domain',
      message(pass, trace, from, 'Message-ID: <abc123@bulkmailer.example>'),
      'no-signal',
      'trace.messageid'
    ],
    ['message-id on sender domain', message(pass, trace, from, 'Message-ID: <abc123@mail.riva.example>'), 'no-signal'],
    [
      'QR invitation with an image and no link',
      message(
        pass,
        trace,
        from,
        'Content-Type: text/html',
        '',
        '<p>Per riattivare l’account inquadra il codice QR qui sotto entro oggi.</p><img src="cid:qr1">'
      ),
      'suspicious',
      'body.qr'
    ],
    [
      'QR wording without image is not flagged',
      message(pass, trace, from, 'Content-Type: text/html', '', '<p>Scansiona il QR code sul biglietto cartaceo.</p>'),
      'no-signal'
    ],
    [
      'link to IPv4 literal',
      message(pass, trace, from, 'Content-Type: text/html', '', '<a href="http://203.0.113.9/login">Accedi</a>'),
      'suspicious',
      'link.ip'
    ],
    [
      'link to IPv6 literal',
      message(pass, trace, from, 'Content-Type: text/html', '', '<a href="http://[2001:db8::9]/go">Vai</a>'),
      'suspicious',
      'link.ip'
    ],
    ['empty body', message(trace, from), 'insufficient-data']
  ];
  it('publishes labelled corpus metrics', async () => {
    // These fixtures describe an authorized transaction or a benign mail system.
    // Ambiguous/adversarial fixtures and translations are outside the benign denominator.
    const legitimate = new Set([
      'aligned SPF',
      'aligned DKIM',
      'another DKIM aligns',
      'DMARC covers alignment',
      'role on company domain',
      'reply elsewhere',
      'normal reply',
      'urgent newsletter',
      'internal hop',
      'Outlook',
      'folded',
      'anchor same',
      'display name echoes own address'
    ]);
    const outcomes = await Promise.all(
      cases.map(async ([name, raw, expected]) => ({ name, expected, actual: (await run(raw)).outcome }))
    );
    const benign = outcomes.filter((r) => legitimate.has(r.name));
    const red = benign.filter((r) => r.actual === 'strong-risk').length;
    const insufficient = outcomes.filter((r) => r.expected === 'insufficient-data');
    const matched = insufficient.filter((r) => r.actual === r.expected).length;
    console.info(
      'Corpus: strong-risk on legitimate ' +
        red +
        '/' +
        benign.length +
        '; expected insufficient ' +
        matched +
        '/' +
        insufficient.length
    );
    expect(benign.length).toBe(legitimate.size);
    expect(red / benign.length).toBeLessThanOrEqual(0.05);
    expect(matched).toBe(insufficient.length);
  });
  for (const [name, raw, outcome, rule] of cases)
    it(name, async () => {
      const result = await run(raw);
      expect(result.outcome).toBe(outcome);
      if (rule) expect(result.signals.map((s) => s.rule.id)).toContain(rule);
    });
});
it('explicit receiving host binds to delivery trace', async () => {
  const raw = message(pass, trace, from).replaceAll('in1-smtp.messagingengine.com', 'mx.inbox.example');
  expect((await run(raw, 'mx.inbox.example')).outcome).toBe('no-signal');
});
it('redacts and quotes reports', async () => {
  const r = await run(
    message(
      pass,
      trace,
      from,
      'To: learner@lab.example',
      'Subject: learner@lab.example 192.168.1.2',
      '',
      'https://news.example/?key=secret'
    )
  );
  const text = reportText(r, 'it', { identity: true, trace: true, indicators: true });
  expect(text).not.toMatch(/learner@|192\.168|key=secret/);
  expect(asMarkdown(text)).toMatch(/^ {4}/);
  expect(asHtml('<article>', 'it')).toContain('&lt;article&gt;');
  const json = JSON.parse(iocJson(r));
  expect(json.engineVersion).toBe(r.engineVersion);
  expect(json.links[0].target).toContain('[REDACTED]');
  expect(json.links[0].target).not.toContain('key=secret');
});
it('limits input and rejects a truncated MSG', async () => {
  await expect(parse(new ArrayBuffer(513), 'msg')).rejects.toThrow();
  await expect(parse('x'.repeat(5 * 1024 * 1024 + 1))).rejects.toThrow();
});
it('daily UTC and factual indicators', () => {
  expect(dailyScenario(new Date('2026-11-26T00:00:00Z'))).toEqual(dailyScenario(new Date('2026-11-26T23:59:59Z')));
  expect(SCENARIOS).toHaveLength(109);
  expect(ips('192.0.2.1 [IPv6:2001:db8::1] 999.2.3.4')).toEqual(['192.0.2.1', '2001:db8::1']);
  expect(lookalike('ordinary.example')).toBe('');
  expect(lookalike('xn--80ak6aa92e.example')).toBeTruthy();
  expect(asciiLookalike('fornltore.example', 'fornitore.example')).toContain('≈');
  expect(asciiLookalike('news.example', 'riva.example')).toBe('');
  expect(hasInvisibleUnicode('Amministrazione\u200B')).toBe(true);
});
it('detects typosquatting, invisible display names, and Received timestamp anomalies', async () => {
  const typo = await run(
    message(
      pass.replaceAll('riva.example', 'fornitore.example'),
      trace,
      'From: cassa@fornitore.example',
      'Reply-To: cassa@fornltore.example'
    )
  );
  expect(typo.outcome).toBe('suspicious');
  expect(typo.signals.map((s) => s.rule.id)).toContain('link.typosquat');

  const bidi = await run(message(pass, trace, 'From: "Dir\u202Eezione" <desk@riva.example>'));
  expect(bidi.signals.map((s) => s.rule.id)).toContain('identity.invisible');

  const jump = await run(
    message(
      pass,
      'Received: from hop2.example by in1-smtp.messagingengine.com; Wed, 4 Mar 2026 11:00:00 +0000',
      'Received: from origin.example by hop2.example; Wed, 4 Mar 2026 12:00:00 +0000',
      from
    )
  );
  expect(jump.signals.map((s) => s.rule.id)).toContain('trace.timestamp');
  expect(jump.hops).toHaveLength(2);
  expect(jump.hops![1].deltaSec).toBe(-3600);
});
it('attachment metadata and modern smuggling/container flags', async () => {
  const a = await inspectFile('note.txt', 'text/plain', new TextEncoder().encode('%PDF-1.7 /EmbeddedFile /OpenAction'));
  expect(a.flags).toContain('PDF /EmbeddedFile');
  expect(a.flags).toContain('PDF /OpenAction');
  expect(a.sha256).toHaveLength(64);

  const htmlSmug = await inspectFile(
    'fattura.pdf.html',
    'text/html',
    new TextEncoder().encode(
      '<!doctype html><script>const b = atob("QUJD"); URL.createObjectURL(new Blob([b]));</script>'
    )
  );
  expect(htmlSmug.signature).toBe('HTML');
  expect(htmlSmug.flags).toContain('double extension');
  expect(htmlSmug.flags).toContain('HTML/SVG smuggling');

  const encZip = await inspectFile(
    'archivio.zip',
    'application/zip',
    new Uint8Array([80, 75, 3, 4, 20, 0, 1, 0, 8, 0])
  );
  expect(encZip.flags).toContain('encrypted ZIP');
  expect(ruleGuideSlug('attachment.flags')).toBe('attachment-and-container-analysis');

  const validSlugs = new Set(guides.map((g) => g.slug));
  expect(guides).toHaveLength(32);
  for (const r of RULES) {
    expect(validSlugs.has(ruleGuideSlug(r.id))).toBe(true);
  }
  expect(validSlugs.has(ruleGuideSlug('unknown.rule'))).toBe(true);

  const commentedBoundary = await run(
    message(
      'Authentication-Results: in1-smtp.messagingengine.com (edge-01); dmarc=fail header.from=riva.example',
      trace,
      from
    )
  );
  expect(commentedBoundary.boundary).toBe('in1-smtp.messagingengine.com');
  expect(commentedBoundary.outcome).toBe('strong-risk');

  const protonBec = await run(
    message(pass.replace(/riva\.example/g, 'proton.me'), trace, 'From: "Direttore Finanziario" <dir@proton.me>')
  );
  expect(protonBec.outcome).toBe('suspicious');
  expect(protonBec.signals.map((s) => s.rule.id)).toContain('identity.role');

  const svgSmug = await inspectFile(
    'fattura.svg',
    'image/svg+xml',
    new TextEncoder().encode('<svg onload="fetch(\'https://bad.example\')"><foreignObject></foreignObject></svg>')
  );
  expect(svgSmug.signature).toBe('SVG');
  expect(svgSmug.flags).toContain('HTML/SVG smuggling');
});

it('applies automatic report redaction and included fields to structured IOC export', async () => {
  const result = await run(
    message(
      pass,
      trace,
      from,
      'To: learner@lab.example',
      '',
      'https://private-user:private-pass@192.168.1.9/path?token=secret'
    )
  );
  result.email.attachments.push({
    name: 'learner@lab.example-192.168.1.2.pdf',
    signature: 'pdf',
    type: 'application/pdf',
    size: 12,
    sha256: 'a'.repeat(64),
    flags: []
  });
  const exported = iocJson(result);
  expect(exported).not.toMatch(/private-user|private-pass|token=secret|learner@lab|192(?:\[\.\]|\.)168/);
  expect(JSON.parse(exported).attachments[0].name).toContain('[REDACTED]');
  const omitted = JSON.parse(iocJson(result, undefined, { identity: false, trace: false, indicators: false }));
  expect(omitted).toMatchObject({ boundary: null, fromDomain: null, replyToDomain: null, links: [], attachments: [] });
});
it('redacts IPv6 private ranges, loopback/link-local, opaque path tokens and attachment names in reports', async () => {
  const result = await run(
    message(
      pass,
      trace,
      from,
      'To: learner@lab.example',
      'Subject: fd12:3456:789a::1 fe80::1ff:fe23:4567:890a 127.0.0.1 169.254.10.20 ::1',
      '',
      'https://portal.example/reset/AbCdEfGhIjKlMnOpQrStUvWxYz012345/confirm'
    )
  );
  result.email.attachments.push({
    name: 'invoice_Mario_Rossi.pdf',
    signature: 'pdf',
    type: 'application/pdf',
    size: 12,
    sha256: 'b'.repeat(64),
    flags: []
  });
  const fields = { identity: true, trace: true, indicators: true };
  const text = reportText(result, 'it', fields);
  expect(text).not.toMatch(/fd12:|fe80:|127\.0\.0\.1|169\.254|AbCdEfGh|Mario_Rossi/);
  expect(text).toContain('.pdf');
  expect(text).toContain('portal[.]example');
  const open = reportText(result, 'it', fields, {
    ...DEFAULT_REDACTION,
    redactAttachmentNames: false
  });
  expect(open).toContain('Mario_Rossi');
  expect(maskName('a.b.tar.gz', 'X')).toBe('X.gz');
  expect(maskName('noext', 'X')).toBe('X');
  expect(maskName('.hidden', 'X')).toBe('X');
});
