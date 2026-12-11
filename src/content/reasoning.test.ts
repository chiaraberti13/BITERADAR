import { describe, expect, it } from 'vitest';
import { REASON_CASES, certaintyQuality, scoreCase } from './reasoning';

const facts = (c: (typeof REASON_CASES)[number]) => c.statements.flatMap((s, i) => (s.fact ? [i] : []));
const bestOf = (xs: { quality: number }[]) => xs.findIndex((x) => x.quality === 2);

describe('reasoning cases', () => {
  it('every case has facts and inferences, one best interpretation and one best action', () => {
    for (const c of REASON_CASES) {
      expect(c.statements.some((s) => s.fact)).toBe(true);
      expect(c.statements.some((s) => !s.fact)).toBe(true);
      expect(c.interpretations.filter((x) => x.quality === 2)).toHaveLength(1);
      expect(c.actions.filter((x) => x.quality === 2)).toHaveLength(1);
    }
  });
  it('covers fraudulent, genuine and undecidable situations', () => {
    expect(REASON_CASES.map((c) => c.best)).toEqual(expect.arrayContaining(['unsure', 'probable', 'certain']));
  });
  it('explains every option in both languages', () => {
    for (const c of REASON_CASES)
      for (const x of [...c.statements, ...c.interpretations, ...c.actions]) {
        expect(x.why.it.length).toBeGreaterThan(15);
        expect(x.why.en.length).toBeGreaterThan(15);
      }
  });
  it('the best answer in each step is not always in the same position', () => {
    const pos = REASON_CASES.map((c) => bestOf(c.actions));
    expect(new Set(pos).size).toBeGreaterThan(2);
    expect(new Set(REASON_CASES.map((c) => bestOf(c.interpretations))).size).toBeGreaterThan(1);
  });
  it('the best option is not recognisable by length (it is never much longer than the others)', () => {
    for (const c of REASON_CASES)
      for (const list of [c.actions, c.interpretations])
        for (const lang of ['it', 'en'] as const) {
          const best = list.find((x) => x.quality === 2)!.text[lang].length;
          const others = list.filter((x) => x.quality !== 2).map((x) => x.text[lang].length);
          const avg = others.reduce((a, b) => a + b, 0) / others.length;
          expect(best / avg, `${c.id} ${lang}`).toBeLessThanOrEqual(1.25);
        }
  });
  it('a good action with weak observation is reported as weak reasoning', () => {
    const c = REASON_CASES[0]!;
    const r = scoreCase(c, [], bestOf(c.interpretations), c.best, bestOf(c.actions));
    expect(r.verdict).toBe('weak-reasoning');
  });
  it('full marks give solid reasoning; a risky action never does', () => {
    for (const c of REASON_CASES) {
      expect(scoreCase(c, facts(c), bestOf(c.interpretations), c.best, bestOf(c.actions)).verdict).toBe('solid');
      const bad = c.actions.findIndex((x) => x.quality === 0);
      expect(scoreCase(c, facts(c), bestOf(c.interpretations), c.best, bad).verdict).toBe('review');
    }
  });
  it('calibration is judged by distance', () => {
    expect(certaintyQuality('probable', 'probable')).toBe(2);
    expect(certaintyQuality('probable', 'certain')).toBe(1);
    expect(certaintyQuality('unsure', 'certain')).toBe(0);
  });
});
