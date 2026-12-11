import { describe, expect, it } from 'vitest';
import { norm, search } from './searchIndex';

const top = (q: string, lang: 'it' | 'en' = 'it') => search(q, lang).map((h) => h.href);

describe('global search', () => {
  it('ignores case and accents', () => {
    expect(norm('Verifica è Ciò')).toBe('verifica e cio');
  });
  it('finds an acronym through its expansion', () => {
    expect(top('domain based message authentication', 'en')).toContain('#glossary/dmarc');
    expect(top('dmarc')).toContain('#glossary/dmarc');
  });
  it('finds technical content with everyday words', () => {
    expect(top('truffa').length).toBeGreaterThan(3);
    const kinds = new Set(search('truffa', 'it').map((h) => h.kind));
    expect(kinds.has('guide')).toBe(true);
  });
  it('finds simulations by what they are about', () => {
    expect(top('iban')).toContain('#sim/br-012');
    expect(top('qr')).toEqual(expect.arrayContaining(['#sim/br-006', '#sim/br-007']));
  });
  it('requires every typed word and returns nothing for gibberish or short input', () => {
    expect(search('zzzqqq xylophone', 'it')).toEqual([]);
    expect(search('a', 'it')).toEqual([]);
    expect(search('   ', 'en')).toEqual([]);
  });
  it('works in English too', () => {
    expect(top('delivery sms', 'en').length).toBeGreaterThan(0);
  });
  it('every result links to something that exists in the app', () => {
    for (const q of ['phishing', 'password', 'sms', 'bank'])
      for (const h of search(q, 'it')) expect(h.href).toMatch(/^#(glossary|guide|sim|assessment)(\/[a-z0-9-]+)?$/);
  });
});
