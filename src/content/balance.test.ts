import { describe, expect, it } from 'vitest';
import { EXERCISES } from '../assessment/catalog';
import { SCENARIOS } from './scenarios';

// AN-31: the right answer must not be recognisable by how much is written about it. Declared thresholds:
// - the longest option is at most 1.6× the shortest (exercises, and the decision buttons of the scenes);
// - the safe decisions (verify, report) average 0.75–1.33× the length of the risky ones, and the verify
//   button is worded differently in every scene (a fixed phrase would become the tell);
// - the correct option may be the longest in at most half the items (chance is one in three);
// - the explanation of the correct option is at most twice as long as the average of the wrong ones in the
//   typical case, so "the long explanation is the right one" is not a strategy.
const langs = ['it', 'en'] as const;

describe('length balance of alternatives (AN-31)', () => {
  it('scene decision buttons stay within a 1.6× length ratio, per scenario and language', () => {
    for (const s of SCENARIOS)
      for (const l of langs) {
        const len = Object.values(s.endings).map((t) => t[l].length);
        expect(Math.max(...len) / Math.min(...len), `${s.id} ${l}`).toBeLessThanOrEqual(1.6);
      }
  });
  it('the safe decisions are not recognisable by being shorter or longer than the risky ones', () => {
    for (const s of SCENARIOS)
      for (const l of langs) {
        const mean = (keys: (keyof typeof s.endings)[]) =>
          keys.reduce((a, k) => a + s.endings[k][l].length, 0) / keys.length;
        const ratio = mean(['hold', 'report']) / mean(['comply', 'engage']);
        expect(ratio, `${s.id} ${l}`).toBeGreaterThanOrEqual(0.75);
        expect(ratio, `${s.id} ${l}`).toBeLessThanOrEqual(1.33);
      }
  });
  it('the verification button is worded for its scene, never the same phrase everywhere', () => {
    for (const l of langs) {
      const labels = SCENARIOS.map((s) => s.endings.hold[l]);
      expect(new Set(labels).size, l).toBe(labels.length);
    }
  });
  it('scene debriefs do not single out one decision by length', () => {
    for (const s of SCENARIOS)
      for (const v of ['fraud', 'genuine'] as const)
        for (const l of langs) {
          const len = Object.values(s.scenes[v].decisions).map((d) => d.debrief[l].length);
          expect(Math.max(...len) / Math.min(...len), `${s.id} ${v} ${l}`).toBeLessThanOrEqual(3);
        }
  });
  it('the explanation of the correct exercise option is not systematically the longest', () => {
    for (const l of langs) {
      let longest = 0;
      for (const e of EXERCISES) {
        const len = e.options.map((o) => o.why[l].length);
        if (len[e.answer] === Math.max(...len)) longest++;
      }
      expect(longest / EXERCISES.length, l).toBeLessThanOrEqual(0.5);
    }
  });
});
