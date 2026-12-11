import { describe, expect, it } from 'vitest';
import { RESCUE_ANSWERS, rescuePlan } from './rescue';

describe('rescue plan', () => {
  it('has both languages for every text', () => {
    for (const a of RESCUE_ANSWERS) {
      expect(a.label.it.length).toBeGreaterThan(10);
      expect(a.label.en.length).toBeGreaterThan(10);
      for (const s of a.steps) {
        expect(s.it.length).toBeGreaterThan(10);
        expect(s.en.length).toBeGreaterThan(10);
      }
    }
  });
  it('puts what can still cause damage first, regardless of click order', () => {
    expect(rescuePlan(['opened', 'remote', 'card'], 'private').order).toEqual(['remote', 'card', 'opened']);
  });
  it('gives nothing when nothing is selected', () => {
    const p = rescuePlan([], 'private');
    expect(p.steps).toEqual([]);
    expect(p.always).toEqual([]);
  });
  it('adds the company steps only at work', () => {
    expect(rescuePlan(['password'], 'private').work).toEqual([]);
    expect(rescuePlan(['password'], 'work').work.length).toBeGreaterThan(0);
  });
  it('never tells people to call the number in the message', () => {
    const all = RESCUE_ANSWERS.flatMap((a) => a.steps.map((s) => s.en)).join(' ');
    expect(all).toMatch(/not the one in the message|official/);
  });
});
