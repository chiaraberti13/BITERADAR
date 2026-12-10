import { describe, expect, it } from 'vitest';
import guides from './guides.json';
import { EXERCISE_IDS } from '../assessment/ids';
import { PRACTICE_IDS } from './practice';
import { EXERCISE_SKILLS, GUIDE_SKILLS, SIM_SKILLS, SKILLS, SKILL_IDS } from './skills';

/** Skills without a Verifica exercise yet: tracked as AN-07 in the roadmap. Remove a skill from here once covered. */
const NO_EXERCISE_YET: string[] = ['urgency'];

describe('competence map', () => {
  it('tags every simulation, exercise and guide with known skills', () => {
    expect(Object.keys(SIM_SKILLS).sort()).toEqual([...PRACTICE_IDS].sort());
    expect(Object.keys(EXERCISE_SKILLS).sort()).toEqual([...EXERCISE_IDS].sort());
    const slugs = (guides as { slug: string }[]).map((g) => g.slug).sort();
    expect(Object.keys(GUIDE_SKILLS).sort()).toEqual(slugs);
    for (const map of [SIM_SKILLS, EXERCISE_SKILLS, GUIDE_SKILLS])
      for (const [id, skills] of Object.entries(map)) {
        expect(skills.length, id).toBeGreaterThan(0);
        for (const s of skills) expect(SKILL_IDS, id).toContain(s);
      }
  });
  it('trains every skill with at least one scene and one guide (and an exercise unless tracked as a known gap), and names it in both languages', () => {
    for (const s of SKILL_IDS) {
      expect(
        Object.values(SIM_SKILLS).some((l) => l.includes(s)),
        s
      ).toBe(true);
      expect(
        Object.values(EXERCISE_SKILLS).some((l) => l.includes(s)),
        s
      ).toBe(!NO_EXERCISE_YET.includes(s));
      expect(
        Object.values(GUIDE_SKILLS).some((l) => l.includes(s)),
        s
      ).toBe(true);
      for (const l of [SKILLS[s].name, SKILLS[s].about]) {
        expect(l.it.length).toBeGreaterThan(10);
        expect(l.en.length).toBeGreaterThan(10);
      }
    }
  });
});
