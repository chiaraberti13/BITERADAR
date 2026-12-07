import { describe, expect, it } from 'vitest';
import { EXERCISES } from './catalog';

const langs = ['it', 'en'] as const;

describe('assessment distractor quality (AF-01)', () => {
  it('has unique ids and an explanation for every option in both languages', () => {
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length);
    for (const e of EXERCISES)
      for (const o of e.options)
        for (const l of langs) expect(o.text[l].length > 10 && o.why[l].length > 10).toBe(true);
  });
  it('does not reveal the answer by position: every slot is used and none dominates', () => {
    const counts = [0, 0, 0];
    for (const e of EXERCISES) counts[e.answer]++;
    for (const c of counts) {
      expect(c).toBeGreaterThanOrEqual(Math.floor(EXERCISES.length / 3) - 1);
      expect(c).toBeLessThanOrEqual(Math.ceil(EXERCISES.length / 3) + 1);
    }
  });
  it('does not reveal the answer by length or detail', () => {
    for (const l of langs) {
      let longest = 0;
      for (const e of EXERCISES) {
        const len = e.options.map((o) => o.text[l].length);
        expect(Math.max(...len) / Math.min(...len), `${e.id} ${l}`).toBeLessThanOrEqual(1.6);
        if (len[e.answer] === Math.max(...len)) longest++;
      }
      // By chance one in three; far above that means "pick the longest" works.
      expect(longest, l).toBeLessThanOrEqual(Math.ceil(EXERCISES.length * 0.5));
    }
  });
  it('keeps the correct option free of tell-tale markers', () => {
    for (const e of EXERCISES)
      for (const l of langs) expect(e.options[e.answer].text[l]).not.toMatch(/^(corretto|correct)/i);
  });
});

describe('assessment answer key', () => {
  it('marks as correct exactly the option whose explanation says so', () => {
    for (const e of EXERCISES) {
      e.options.forEach((o, i) => {
        for (const [l, re] of [
          ['it', /^Corretto/],
          ['en', /^Correct/]
        ] as const)
          expect(re.test(o.why[l]), `${e.id} option ${i} ${l}`).toBe(i === e.answer);
      });
    }
  });
});
