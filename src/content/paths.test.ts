import { describe, expect, it } from 'vitest';
import guides from './guides.json';
import { GLOSSARY_TERMS } from './glossaryTerms';
import { LEARNING_PATHS, PATH_IDS } from './paths';
import { PRACTICE_IDS } from './practice';

describe('learning paths', () => {
  it('reference only existing scenes, guides and terms, without repeats', () => {
    const slugs = new Set(guides.map((g) => g.slug));
    const terms = new Set(GLOSSARY_TERMS.map((t) => t.id));
    for (const id of PATH_IDS) {
      const p = LEARNING_PATHS[id];
      for (const s of p.scenes) expect(PRACTICE_IDS, `${id}:${s}`).toContain(s);
      for (const g of p.guides) expect(slugs.has(g), `${id}:${g}`).toBe(true);
      for (const t of p.terms) expect(terms.has(t), `${id}:${t}`).toBe(true);
      expect(new Set(p.scenes).size).toBe(p.scenes.length);
      expect(p.title.it && p.title.en && p.forWhom.it && p.forWhom.en).toBeTruthy();
    }
  });
  it('together cover every scene at least once', () => {
    const all = new Set(PATH_IDS.flatMap((id) => LEARNING_PATHS[id].scenes));
    expect(PRACTICE_IDS.filter((p) => !all.has(p))).toEqual([]);
  });
});
