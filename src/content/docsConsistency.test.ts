// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import guides from './guides.json';
import { SCENARIOS } from './dailyChallenge';
import { SIM_ORDER } from './simOrder';
import pkg from '../../package.json';
import { ENGINE_VERSION } from '../lib/scoring';

/** Single source of truth: the code. The READMEs must state the same counts and the engine version. */
const facts = {
  guides: guides.length,
  levels: ['base', 'intermediate', 'advanced'].map((l) => guides.filter((g) => g.level === l).length),
  scenarios: SCENARIOS.length,
  chat: SCENARIOS.filter((s) => s.chat).length,
  sims: SIM_ORDER.length
};
const itNumber: Record<number, string> = { 17: 'diciassette' };
const read = (f: string) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');

describe('README facts match the code', () => {
  it('has coherent derived facts', () => {
    expect(facts.levels.reduce((a, b) => a + b, 0)).toBe(facts.guides);
    expect(facts.scenarios - facts.chat).toBeGreaterThan(0);
  });
  for (const [file, lang] of [
    ['README.md', 'en'],
    ['README.it.md', 'it']
  ] as const) {
    it(file, () => {
      const text = read(file);
      expect(text).toContain(`${facts.guides} `);
      expect(text).toContain(`${facts.scenarios} `);
      expect(text).toContain(`${facts.scenarios - facts.chat} email`);
      expect(text).toContain(`${facts.chat} `);
      expect(text).toContain(`(${facts.levels[0]} ${lang === 'en' ? 'beginner' : 'base'}`);
      expect(text).toContain(`${facts.levels[1]} ${lang === 'en' ? 'intermediate' : 'intermedie'}`);
      expect(text).toContain(`${facts.levels[2]} ${lang === 'en' ? 'advanced' : 'avanzate'}`);
      expect(text.toLowerCase()).toContain(lang === 'en' ? 'seventeen' : (itNumber[facts.sims] ?? '?'));
      expect(text).toContain(ENGINE_VERSION);
      expect(text).toContain('`' + pkg.version + '`');
      // No other guide/scenario totals may linger from older versions.
      for (const m of text.matchAll(/\b(\d{2,3}) (?:guides|guide|scenarios|scenari)\b/g))
        expect([facts.guides, facts.scenarios]).toContain(Number(m[1]));
    });
  }
});
