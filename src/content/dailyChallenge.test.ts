import { expect, it } from 'vitest';
import { SCENARIOS } from './dailyChallenge';

it('gives each built-in case its own evidence limit, next step and reassessment in both languages', () => {
  expect(SCENARIOS).toHaveLength(32);
  for (const lang of ['it', 'en'] as const) {
    for (const field of ['whatYouCannotConclude', 'safeAction', 'reassess'] as const) {
      const texts = SCENARIOS.map((s) => s[field]?.[lang].trim());
      expect(texts.every(Boolean)).toBe(true);
      expect(new Set(texts).size).toBe(SCENARIOS.length);
    }
  }
  expect(SCENARIOS.find((s) => s.id === 'BR-09')).toMatchObject({
    answer: 'verify-elsewhere',
    safeActionChoice: 'report'
  });
});
