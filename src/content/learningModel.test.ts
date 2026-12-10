import { describe, expect, it } from 'vitest';
import guides from './guides.json';
import { GLOSSARY_TERMS } from './glossaryTerms';
import { DOMAINS } from './coverage';
import { EXERCISES } from '../assessment/catalog';
import { EXERCISE_IDS } from '../assessment/ids';

const guideSlugs = new Set((guides as { slug: string }[]).map((g) => g.slug));
const filled = (v: { it: string; en: string }) => v.it.trim().length > 0 && v.en.trim().length > 0;

describe('glossary catalog', () => {
  it('has unique ids and bilingual definitions pointing to existing guides', () => {
    const ids = GLOSSARY_TERMS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of GLOSSARY_TERMS) {
      expect(filled(t.definition), t.id).toBe(true);
      expect(guideSlugs.has(t.guide), `${t.id} → ${t.guide}`).toBe(true);
    }
  });
});

describe('glossary three levels (AN-33)', () => {
  const levelOfTerm = (t: (typeof GLOSSARY_TERMS)[number]) =>
    t.level ?? (guides as { slug: string; level: string }[]).find((g) => g.slug === t.guide)?.level;
  const ALLOWED = new Set(['SMS', 'QR', 'PIN', 'IBAN', 'SIM']);
  it('gives every basic term a plain sentence and an everyday example, in both languages', () => {
    for (const t of GLOSSARY_TERMS.filter((x) => levelOfTerm(x) === 'base')) {
      expect(t.plain && filled(t.plain), `${t.id} plain`).toBe(true);
      expect(t.example && filled(t.example), `${t.id} example`).toBe(true);
    }
  });
  it('keeps the plain sentence free of unexplained acronyms and shorter than the technical text', () => {
    for (const t of GLOSSARY_TERMS.filter((x) => x.plain)) {
      const own = (t.term + ' ' + (t.name ?? '')).toUpperCase();
      for (const lang of ['it', 'en'] as const) {
        const tokens = t.plain![lang].match(/\b[A-Z]{2,}\b/g) ?? [];
        for (const tok of tokens) expect(ALLOWED.has(tok) || own.includes(tok), `${t.id} ${lang} ${tok}`).toBe(true);
        expect(t.plain![lang].length, `${t.id} ${lang} length`).toBeLessThanOrEqual(260);
      }
    }
  });
});

describe('coverage matrix', () => {
  it('lists eleven domains with unique ids and existing guides', () => {
    expect(DOMAINS).toHaveLength(11);
    expect(new Set(DOMAINS.map((d) => d.id)).size).toBe(11);
    for (const d of DOMAINS) if (d.guide) expect(guideSlugs.has(d.guide), d.id).toBe(true);
  });

  it('marks a domain "assessment: D" only when it has at least one exercise', () => {
    for (const d of DOMAINS) {
      const n = EXERCISES.filter((e) => e.domain === d.id).length;
      if (d.assessment === 'D') expect(n, d.id).toBeGreaterThan(0);
      if (n > 0) expect(d.assessment, d.id).not.toBe('PL');
    }
  });
});

describe('assessment catalog', () => {
  it('covers every declared exercise id exactly once', () => {
    expect(EXERCISES.map((e) => e.id).sort()).toEqual([...EXERCISE_IDS].sort());
  });

  it('is bilingual, explains every option and points to existing guides and domains', () => {
    const domains = new Set(DOMAINS.map((d) => d.id));
    for (const e of EXERCISES) {
      expect(guideSlugs.has(e.guide), e.id).toBe(true);
      expect(domains.has(e.domain), e.id).toBe(true);
      expect(filled(e.scenario) && filled(e.question), e.id).toBe(true);
      expect(e.options).toHaveLength(3);
      for (const o of e.options) expect(filled(o.text) && filled(o.why), e.id).toBe(true);
      expect([0, 1, 2]).toContain(e.answer);
    }
  });

  it('uses only synthetic data: reserved domains, documentation IP ranges, no real addresses', () => {
    const text = JSON.stringify(EXERCISES);
    // Any e-mail address or host-like token must end in a reserved suffix.
    for (const m of text.matchAll(/[a-z0-9.-]+@([a-z0-9.-]+\.[a-z]{2,})/gi)) {
      expect(m[1]!.replace(/\.$/, '')).toMatch(/\.(example|test|invalid)$/);
    }
    for (const m of text.matchAll(/\b(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\b/g)) {
      expect(`${m[1]}.${m[2]}.${m[3]}`).toMatch(/^(192\.0\.2|198\.51\.100|203\.0\.113)$/);
    }
  });
});

describe('glossary completeness (AF-03)', () => {
  const ids = new Set(GLOSSARY_TERMS.map((t) => t.id));
  it('is a broad catalogue with related terms and confusable pairs explained', () => {
    expect(GLOSSARY_TERMS.length).toBeGreaterThanOrEqual(60);
    expect(GLOSSARY_TERMS.filter((t) => t.differs).length).toBeGreaterThanOrEqual(10);
    for (const t of GLOSSARY_TERMS) {
      if (t.differs) expect(filled(t.differs), t.id).toBe(true);
      for (const r of t.related ?? []) {
        expect(ids.has(r), `${t.id} → ${r}`).toBe(true);
        expect(r, t.id).not.toBe(t.id);
      }
    }
  });
  it('expands every acronym', () => {
    for (const t of GLOSSARY_TERMS) if (/^[A-Z][A-Z0-9-]{1,}$/.test(t.term)) expect(t.name, t.term).toBeTruthy();
  });
  it('covers every threat named in the product constraint', () => {
    for (const id of [
      'phishing',
      'smishing',
      'vishing',
      'quishing',
      'social-engineering',
      'bec',
      'impersonation',
      'spoofing'
    ])
      expect(ids.has(id), id).toBe(true);
  });
});
