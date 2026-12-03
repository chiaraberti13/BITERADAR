import { expect, it } from 'vitest';
import { SCENARIOS } from './dailyChallenge';
import { MAIL_CONTENT } from './mailBodies';
import { buildSource } from '../lib/mailSource';

it('gives every scenario a realistic, bilingual, synthetic message', () => {
  const emailCases = SCENARIOS.filter((s) => !s.chat);
  expect(Object.keys(MAIL_CONTENT).sort()).toEqual(emailCases.map((s) => s.id).sort());
  for (const s of emailCases) {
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

import { validScenario } from './collections';
import { resolveMail } from './mailBodies';

it('accepts a trainer-written message, rejects malformed ones and falls back honestly without text', () => {
  const base = { ...SCENARIOS[1] };
  const mail = {
    subject: { it: 'Oggetto', en: 'Subject' },
    body: [{ it: 'Testo', en: 'Text' }],
    cta: { label: { it: 'Apri', en: 'Open' }, href: 'https://x.example/a' }
  };
  expect(validScenario({ ...base, mail })).toBe(true);
  expect(validScenario({ ...base, mail: { ...mail, body: [{ it: 'solo it' }] } })).toBe(false);
  expect(validScenario({ ...base, mail: { ...mail, cta: { label: mail.cta.label, href: 3 } } })).toBe(false);
  expect(resolveMail({ ...base, id: 'custom-1', mail }).subject.en).toBe('Subject');
  const fallback = resolveMail({ id: 'custom-2', title: base.title, clues: { link: 'https://y.example/' } });
  expect(fallback.body[0].en).toContain('trainer did not write');
  expect(fallback.cta?.href).toBe('https://y.example/');
});
