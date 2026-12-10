import { describe, expect, it } from 'vitest';
import { PRACTICE_IDS } from './practice';
import { NEXT_STEPS } from './nextSteps';

describe('next steps after a risky outcome', () => {
  it('covers every simulation with an ordered, bilingual plan', () => {
    expect(Object.keys(NEXT_STEPS).sort()).toEqual([...PRACTICE_IDS].sort());
    for (const id of PRACTICE_IDS) {
      const c = NEXT_STEPS[id];
      expect(c.steps.length, id).toBeGreaterThanOrEqual(4);
      for (const l of [c.situation, ...c.steps]) {
        expect(l.it.length, id).toBeGreaterThan(20);
        expect(l.en.length, id).toBeGreaterThan(20);
      }
    }
  });
  it('never gives phone numbers, links or addresses: only the kind of official channel', () => {
    for (const id of PRACTICE_IDS) {
      for (const l of [NEXT_STEPS[id].situation, ...NEXT_STEPS[id].steps]) {
        for (const text of [l.it, l.en]) expect(text).not.toMatch(/\d{3,}|https?:|www\.|@/);
      }
    }
  });
});
