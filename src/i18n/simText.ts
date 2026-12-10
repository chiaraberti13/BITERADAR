import type { Language, Localized } from '../types';

/**
 * Lookup for the texts of the simulation components. Each component owns a catalog under `i18n/sim/`
 * (key → `{ it, en }`, built with `bi()` so both languages are required by the type); `simText` returns the
 * translator for a language and only accepts keys that exist in that catalog.
 */
export const simText =
  <K extends string>(catalog: Readonly<Record<K, Localized>>, lang: Language) =>
  (key: K): string =>
    catalog[key][lang];
