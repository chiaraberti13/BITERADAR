import { describe, expect, it } from 'vitest';
import guides from './guides.json';

/**
 * AN-53 — editorial contract for the guides, made executable.
 *
 * Every guide must carry consistent, honest metadata so a reader (technical or not) can decide,
 * before opening it, what level it is, how long it takes and what authority it is anchored to.
 * "Technical review" here means a verifiable anchor to a cited authoritative source, NOT a human
 * sign-off: per AGENTS.md we never attribute a human review or certification that did not happen.
 *
 * The contract:
 *  - level is one of a closed set (base / intermediate / advanced);
 *  - readingTime is "<n> min" in both languages, with IT/EN parity and a sane range;
 *  - audience is "<facet> · <descriptor>", the facet drawn from a shared bilingual map so a new
 *    guide cannot invent an off-brand label and the IT/EN facets always match;
 *  - the guide is anchored to a cited authority (a non-trivial sourceLabel and an https source).
 */

const LEVELS = ['base', 'intermediate', 'advanced'] as const;

/** The closed set of editorial facets: IT label → EN label. A new guide must reuse one of these. */
const FACETS: Record<string, string> = {
  Fondamenta: 'Foundations',
  Tutti: 'Everyone',
  'Fattore umano': 'Human factor',
  'Difesa account': 'Account defense',
  'Primo intervento': 'First response',
  'Analisi tecnica': 'Technical analysis',
  'Aziende & Finance': 'Business & Finance',
  'Contesto italiano & PA': 'Compliance & Public Sector',
  'Cloud & Collaboration': 'Cloud & Collaboration',
  Contesto: 'Context',
  'Risposta agli incidenti': 'Incident response',
  'Malware Triage & DFIR': 'Malware Triage & DFIR',
  'Detection Engineering & Architect': 'Detection Engineering & Architect',
  'Chi vuole avvicinarsi al lavoro di un SOC': 'For people moving towards SOC work',
  'Chi vuole capire come si ricostruisce un incidente di posta':
    'For people who want to understand how a mail incident is reconstructed'
};

type Loc = { it: string; en: string };
type Guide = {
  slug: string;
  level: string;
  readingTime: Loc;
  audience: Loc;
  sourceLabel: string;
  source: string;
};

const all = guides as unknown as Guide[];

describe('editorial contract (AN-53)', () => {
  it('declares a level from the closed set', () => {
    for (const g of all) expect(LEVELS as readonly string[], g.slug).toContain(g.level);
  });

  it('declares a reading time as "<n> min" with IT/EN parity and a sane range', () => {
    for (const g of all) {
      const m = /^(\d+) min$/.exec(g.readingTime.it);
      expect(m, g.slug + ' it').not.toBeNull();
      expect(g.readingTime.en, g.slug + ' parity').toBe(g.readingTime.it);
      const n = Number(m?.[1]);
      expect(n >= 5 && n <= 15, g.slug + ' range ' + n).toBe(true);
    }
  });

  it('declares an audience as "<facet> · <descriptor>" with a facet from the shared bilingual map', () => {
    for (const g of all)
      for (const lang of ['it', 'en'] as const) {
        const parts = g.audience[lang].split('·');
        expect(parts.length, g.slug + ' ' + lang + ' separator').toBe(2);
        const [facet, descriptor] = parts.map((p) => p.trim());
        expect(facet.length > 0 && descriptor.length > 2, g.slug + ' ' + lang + ' parts').toBe(true);
        const expected = lang === 'it' ? facet : FACETS[g.audience.it.split('·')[0].trim()];
        expect(facet, g.slug + ' ' + lang + ' facet').toBe(expected);
      }
  });

  it('every IT facet is registered in the shared bilingual map', () => {
    for (const g of all) {
      const itFacet = g.audience.it.split('·')[0].trim();
      expect(Object.keys(FACETS), g.slug + ' facet "' + itFacet + '"').toContain(itFacet);
    }
  });

  it('is anchored to a cited authority (non-trivial label and an https source)', () => {
    for (const g of all) {
      expect(g.sourceLabel.trim().length, g.slug + ' label').toBeGreaterThan(5);
      expect(() => new URL(g.source), g.slug + ' source url').not.toThrow();
      expect(g.source.startsWith('https://'), g.slug + ' https').toBe(true);
    }
  });
});
