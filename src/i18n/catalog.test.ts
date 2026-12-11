import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Localized } from '../types';

// AN-22: the texts of the simulation components live in per-component catalogs (`i18n/sim/*.ts`), built with
// `bi()`; the type already forces both languages, and these tests check content parity and that no component
// goes back to embedding bilingual strings.
const catalogs = {
  ...import.meta.glob<Record<string, unknown>>('./sim/*.ts', { eager: true }),
  ...import.meta.glob<Record<string, unknown>>('./ui/*.ts', { eager: true })
};
const entries = Object.entries(catalogs).filter(([path]) => !path.endsWith('.test.ts'));

const isLocalized = (v: unknown): v is Localized => typeof v === 'object' && v !== null && 'it' in v && 'en' in v;

describe('simulation text catalogs (AN-22)', () => {
  it('finds a catalog for each simulation component', () => {
    expect(entries.length).toBeGreaterThanOrEqual(25);
  });
  it('has a non-empty Italian and English text for every key', () => {
    for (const [path, mod] of entries)
      for (const [name, catalog] of Object.entries(mod)) {
        if (typeof catalog !== 'object' || catalog === null) continue;
        for (const [key, value] of Object.entries(catalog)) {
          const v = (typeof value === 'function' ? value(...Array(value.length).fill('42')) : value) as Localized;
          expect(isLocalized(v), `${path} ${name}.${key}`).toBe(true);
          expect(v.it.trim().length, `${path} ${key} it`).toBeGreaterThan(0);
          expect(v.en.trim().length, `${path} ${key} en`).toBeGreaterThan(0);
        }
      }
  });
  it('keeps numbers and links identical between the two languages', () => {
    const facts = (s: string) => (s.match(/\d+|https?:\/\/\S+/g) ?? []).join('|');
    for (const [path, mod] of entries)
      for (const catalog of Object.values(mod)) {
        if (typeof catalog !== 'object' || catalog === null) continue;
        for (const [key, value] of Object.entries(catalog)) {
          const v = (typeof value === 'function' ? value(...Array(value.length).fill('42')) : value) as Localized;
          expect(facts(v.it), `${path} ${key}`).toBe(facts(v.en));
        }
      }
  });
  it('leaves no embedded bilingual strings in the simulation components', () => {
    const dir = new URL('../components/', import.meta.url);
    const files = readdirSync(dir).filter((f) =>
      /Sim\w*\.tsx$|^(StoryPlayer|Analyzer|ChatMock|Game|MailMock|Report|Results|BackToTop|Glossary|PrintCard|GroupsPage|Overview|SimHub)\.tsx$/.test(
        f
      )
    );
    expect(files.length).toBeGreaterThanOrEqual(27);
    for (const f of files) {
      const src = readFileSync(new URL(f, dir), 'utf8');
      expect(src, f).not.toMatch(/(?<![\w.$])[xt]\(\s*(['"`])[^'"`]*\1\s*,\s*['"`]/);
      expect(src, f).not.toMatch(/lang === 'it' \? ['"`]/);
      expect(src, f).not.toMatch(/const [xt] = \(it: string, en: string\)/);
    }
  });
});
