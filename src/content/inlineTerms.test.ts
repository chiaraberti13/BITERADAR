import { describe, expect, it } from 'vitest';
import { GLOSSARY_TERMS } from './glossaryTerms';
import { INLINE_TERMS, splitTerms } from './inlineTerms';

describe('inline terms (AN-30)', () => {
  it('only points to glossary entries that exist', () => {
    for (const t of INLINE_TERMS)
      expect(
        GLOSSARY_TERMS.some((g) => g.id === t.id),
        t.id
      ).toBe(true);
  });
  it('marks the first occurrence of each word only, and acronyms only in capitals', () => {
    const p = splitTerms('SPF e spf: lo SPF passa, il phishing no. Phishing di nuovo.');
    expect(p.filter((x) => x.id).map((x) => `${x.id}:${x.text}`)).toEqual(['spf:SPF', 'phishing:phishing']);
    expect(p.map((x) => x.text).join('')).toBe('SPF e spf: lo SPF passa, il phishing no. Phishing di nuovo.');
  });
  it('does not match inside longer words or hyphenated names', () => {
    expect(splitTerms('antiphishing e DKIM-signature').some((x) => x.id)).toBe(false);
  });
  it('prefers the longer phrase and follows the language', () => {
    expect(splitTerms('un dominio simile alla banca', 'it').find((x) => x.id)?.id).toBe('lookalike-domain');
    expect(splitTerms('the domain is new', 'en').find((x) => x.id)?.id).toBe('domain');
    expect(splitTerms('the domain is new', 'it').some((x) => x.id)).toBe(false);
  });
  it('matches Reply-To as one term', () => {
    expect(splitTerms('Il campo Reply-To è diverso').find((x) => x.id)?.id).toBe('reply-to');
  });
});
