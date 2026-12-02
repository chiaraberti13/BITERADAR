import { expect, it } from 'vitest';
import { collections, validSet } from './collections';
import guides from './guides.json';

it('loads reviewable bilingual sets with unique scenario identifiers and telemetry clues', () => {
  expect(collections.length).toBeGreaterThan(0);
  const slugs = new Set(guides.map((g) => g.slug));
  const ids = [];
  for (const set of collections) {
    expect(set.title.it.trim()).toBeTruthy();
    expect(set.title.en.trim()).toBeTruthy();
    expect(validSet(set.scenarios)).toBe(true);
    for (const s of set.scenarios) {
      expect(s.clues?.from).toBeTruthy();
      expect(s.clues?.auth).toBeTruthy();
      expect(s.clues?.context.it).toBeTruthy();
      expect(s.clues?.context.en).toBeTruthy();
      expect(s.guideSlug && slugs.has(s.guideSlug)).toBe(true);
    }
    ids.push(...set.scenarios.map((s) => s.id));
  }
  expect(new Set(ids).size).toBe(ids.length);
});

it('rejects incomplete, malformed clues or duplicated imported records', () => {
  const s = collections[0].scenarios[0];
  expect(validSet([s, s])).toBe(false);
  expect(validSet([{ ...s, safeAction: { it: '', en: 'Call' } }])).toBe(false);
  expect(validSet([{ ...s, clues: { from: 'a@b.example', auth: 'spf=pass' } }])).toBe(false);
  expect(validSet(null)).toBe(false);
});

it('accepts legacy scenarios and validates optional safe action choices independently of judgment', () => {
  const scenario = collections[0].scenarios[0];
  expect(validSet([{ ...scenario, safeActionChoice: undefined }])).toBe(true);
  for (const safeActionChoice of ['proceed', 'report', 'verify']) {
    expect(validSet([{ ...scenario, answer: 'legitimate', safeActionChoice }])).toBe(true);
  }
  for (const safeActionChoice of ['', 'hold', null, ['verify']]) {
    expect(validSet([{ ...scenario, safeActionChoice }])).toBe(false);
  }
});
