import { expect, it } from 'vitest';
import { GLOSSARY_TERMS } from './glossaryTerms';
import { LEARNING_PATHS, PATH_IDS } from './paths';
import { TERM_NAMES } from './termNames';

it('TERM_NAMES covers every term used by the paths with the glossary label', () => {
  const used = new Set(PATH_IDS.flatMap((p) => LEARNING_PATHS[p].terms));
  expect([...used].sort()).toEqual(Object.keys(TERM_NAMES).sort());
  for (const t of GLOSSARY_TERMS)
    if (t.id in TERM_NAMES) expect(TERM_NAMES[t.id]).toBe(t.name ? `${t.term} — ${t.name}` : t.term);
});
