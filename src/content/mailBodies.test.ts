import { expect, it } from 'vitest';
import { SCENARIOS } from './dailyChallenge';
import { MAIL_CONTENT } from './mailBodies';
import { buildSource } from '../lib/mailSource';

it('gives every scenario a realistic, bilingual, synthetic message', () => {
  expect(Object.keys(MAIL_CONTENT).sort()).toEqual(SCENARIOS.map((s) => s.id).sort());
  for (const s of SCENARIOS) {
    const c = MAIL_CONTENT[s.id];
    expect(c.subject.it.length && c.subject.en.length, s.id + ' subject').toBeTruthy();
    expect(c.body.length > 0 || !!c.attachment, s.id + ' has content').toBe(true);
    for (const p of c.body) expect(p.it.length && p.en.length, s.id + ' body parity').toBeTruthy();
    if (s.clues?.link) expect(!!c.cta, s.id + ' keeps its link').toBe(true);
    if (s.clues?.attachment && !c.qr) expect(!!c.attachment, s.id + ' keeps its attachment').toBe(true);
    if (c.cta) {
      const host = /^https:\/\/([^/]+)/.exec(c.cta.href)?.[1] ?? '';
      expect(/\.example$|^\d+\.\d+\.\d+\.\d+$/.test(host), s.id + ' uses reserved names only: ' + host).toBe(true);
    }
  }
});

it('builds a full synthetic message source with transport and authentication headers', () => {
  const s = SCENARIOS[0];
  const src = buildSource(s.clues!, MAIL_CONTENT[s.id], 0);
  for (const h of [
    'Received:',
    'Authentication-Results: mx.provider.example;',
    'Message-ID:',
    'DKIM-Signature:',
    'Subject:'
  ])
    expect(src).toContain(h);
  expect(src).toContain('dmarc=pass header.from=biblioteca.example');
});
