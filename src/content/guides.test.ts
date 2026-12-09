import { describe, expect, it } from 'vitest';
import guides from './guides.json';
import { PRACTICE_IDS } from './practice';

type Loc = { it: string; en: string };
const filled = (v: Loc) => v.it.trim().length > 0 && v.en.trim().length > 0;

describe('guide content integrity', () => {
  it('gives every guide a plain-words summary and valid simulation links', () => {
    const ids = new Set(PRACTICE_IDS as readonly string[]);
    for (const g of guides as unknown as { slug: string; plain: Loc; simulations: string[] }[]) {
      expect(filled(g.plain), g.slug).toBe(true);
      expect(g.simulations.length, g.slug).toBeGreaterThan(0);
      for (const id of g.simulations) expect(ids.has(id), g.slug + ' ' + id).toBe(true);
    }
  });

  it('keeps both languages complete for every term, section, myth and example', () => {
    for (const g of guides) {
      expect(filled(g.title as Loc)).toBe(true);
      expect(g.checklist.it.length).toBe(g.checklist.en.length);
      for (const t of g.keyTerms) expect(filled(t.def as Loc)).toBe(true);
      for (const m of g.myths) expect(filled(m.myth as Loc) && filled(m.reality as Loc)).toBe(true);
      for (const s of g.sections as {
        heading: Loc;
        it: string;
        en: string;
        example?: { code: string; title: Loc; note: Loc };
      }[]) {
        expect(filled(s.heading) && s.it.trim() !== '' && s.en.trim() !== '').toBe(true);
        if (s.example)
          expect(s.example.code.trim().length > 20 && filled(s.example.title) && filled(s.example.note)).toBe(true);
      }
    }
  });

  it('gives every guide at least one worked example and three well-formed technical references', () => {
    for (const g of guides as {
      slug: string;
      sections: { example?: unknown }[];
      references?: { label: string; url: string }[];
    }[]) {
      expect(
        g.sections.some((s) => s.example),
        g.slug + ' example'
      ).toBe(true);
      expect(g.references?.length ?? 0, g.slug + ' references').toBeGreaterThanOrEqual(3);
      for (const r of g.references ?? []) {
        expect(r.label.length).toBeGreaterThan(5);
        expect(() => new URL(r.url)).not.toThrow();
        expect(r.url.startsWith('https://')).toBe(true);
      }
      expect(new Set((g.references ?? []).map((r) => r.url)).size).toBe(g.references?.length);
    }
  });

  it('numbers section headings consecutively so the reading order is explicit', () => {
    for (const g of guides as { slug: string; sections: { heading: Loc }[] }[])
      g.sections.forEach((s, i) => {
        expect(s.heading.en.startsWith(String(i + 1) + '.'), g.slug + ' ' + s.heading.en).toBe(true);
        expect(s.heading.it.startsWith(String(i + 1) + '.'), g.slug + ' ' + s.heading.it).toBe(true);
      });
  });
});
