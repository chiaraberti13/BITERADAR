import { expect, it } from 'vitest';
import guides from '../content/guides.json';
import { GLOSSARY_TERMS } from '../content/glossaryTerms';
import { SCENARIOS } from '../content/dailyChallenge';

/**
 * Style conventions fixed by the linguistic review (docs/REVISIONE_LINGUISTICA.md): Italian uses the typographic
 * apostrophe and « » quotes, addresses the reader with “tu”, says “email” and “link”; English is British.
 */
const mods = import.meta.glob(['./sim/*.ts', './ui/*.ts', '../content/**/*.ts', '!../content/**/*.test.ts'], {
  eager: true
}) as Record<string, Record<string, unknown>>;

type Pair = { src: string; it: string; en: string };
const pairs: Pair[] = [];
const walk = (src: string, v: unknown) => {
  if (!v || typeof v !== 'object') return;
  const o = v as Record<string, unknown>;
  if (typeof o.it === 'string' && typeof o.en === 'string') return void pairs.push({ src, it: o.it, en: o.en });
  for (const [k, x] of Object.entries(o)) walk(src + '.' + k, x);
};
for (const [f, m] of Object.entries(mods))
  for (const [k, v] of Object.entries(m)) if (typeof v !== 'function') walk(f + ':' + k, v);
walk('guides', guides);
walk('glossary', GLOSSARY_TERMS);
walk('scenarios', SCENARIOS);

it('collects a meaningful number of bilingual strings', () => {
  expect(pairs.length).toBeGreaterThan(2000);
});

it('Italian: typographic apostrophe, « » quotes, no double spaces, no “e-mail”', () => {
  const bad = pairs.filter(
    (p) => /\w'\w/.test(p.it.replace(/https?:\/\/\S+/g, '')) || / {2}/.test(p.it) || /\be-mail\b/i.test(p.it)
  );
  expect(bad.map((p) => p.src + ' → ' + p.it.slice(0, 60))).toEqual([]);
});

it('Italian lay-facing text avoids the calque “fuori banda” (the technical term lives in the glossary and the analyst guides)', () => {
  const lay = pairs.filter((p) => !/glossary|guides|assessment|termNames|skills|br0\d\d|storySim|concepts/.test(p.src));
  expect(lay.filter((p) => /fuori banda/i.test(p.it)).map((p) => p.src)).toEqual([]);
});

it('English: one spelling convention (British), no double spaces', () => {
  const american = /\b(recogniz|organiz|summariz|behavior|colour\b)\w*|\b(favor|neighbor|color|license)\b/i;
  const britishInUs = /\b(recognis|organis|summaris|behaviour|colour|favour|neighbour)\w*/i;
  const us = pairs.filter((p) => american.test(p.en) && !/colour/i.test(p.en));
  expect(us.map((p) => p.src + ' → ' + (p.en.match(american)?.[0] ?? ''))).toEqual([]);
  expect(britishInUs.test('organisation')).toBe(true);
  expect(pairs.filter((p) => / {2}/.test(p.en)).map((p) => p.src)).toEqual([]);
});

it('base guides keep sentences short enough to read on a phone (≤ 235 characters, no one-sentence lists)', () => {
  const long: string[] = [];
  for (const g of guides as { slug: string; level: string; sections: { it: string; en: string }[] }[])
    if (g.level === 'base')
      for (const s of g.sections)
        for (const lang of ['it', 'en'] as const)
          for (const sent of s[lang].split(/(?<=[.!?])\s+/))
            if (sent.length > 235) long.push(g.slug + ' ' + lang + ': ' + sent.slice(0, 60));
  expect(long).toEqual([]);
});
