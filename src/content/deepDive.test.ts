import { describe, expect, it } from 'vitest';
import { isDeepDive, DEEP_DIVE_GUIDES, DEEP_DIVE_LABEL, DEEP_DIVE_NOTE } from './deepDive';
import { GLOSSARY_TERMS } from './glossaryTerms';
import { EXERCISES } from '../assessment/catalog';

describe('SOC/SIEM deep-dive declaration (AN-15)', () => {
  it('flags the SOC and SIEM glossary terms as a deep dive', () => {
    const soc = GLOSSARY_TERMS.find((t) => t.id === 'soc');
    const siem = GLOSSARY_TERMS.find((t) => t.id === 'siem');
    expect(soc && isDeepDive(soc.guide)).toBe(true);
    expect(siem && isDeepDive(siem.guide)).toBe(true);
  });

  it('flags the SOC correlation exercise as a deep dive', () => {
    const socEx = EXERCISES.find((e) => e.id === 'soc-correlation');
    expect(socEx && isDeepDive(socEx.guide)).toBe(true);
  });

  it('does not flag everyday awareness content', () => {
    const phishing = GLOSSARY_TERMS.find((t) => t.id === 'phishing');
    expect(phishing && isDeepDive(phishing.guide)).toBe(false);
  });

  it('every deep-dive guide actually exists in the glossary or assessment', () => {
    for (const guide of DEEP_DIVE_GUIDES) {
      const used = GLOSSARY_TERMS.some((t) => t.guide === guide) || EXERCISES.some((e) => e.guide === guide);
      expect(used, `deep-dive guide "${guide}" is unused`).toBe(true);
    }
  });

  it('provides a bilingual label and note', () => {
    for (const lang of ['it', 'en'] as const) {
      expect(DEEP_DIVE_LABEL[lang].length).toBeGreaterThan(0);
      expect(DEEP_DIVE_NOTE[lang].length).toBeGreaterThan(0);
    }
  });
});
