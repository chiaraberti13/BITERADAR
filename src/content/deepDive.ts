import type { Language } from '../types';

/**
 * Optional technical deep dives (SOC/SIEM and organizational email-defense
 * detection). These topics help anyone who wants to move toward security
 * analysis, but they are NOT required to reach the product's core goal:
 * recognising everyday digital threats. The glossary and the assessment
 * declare them as "Approfondimento" so a non-technical learner knows they
 * can skip them without missing the essentials.
 */
export const DEEP_DIVE_GUIDES = new Set<string>(['infrastructure-and-detection']);

/** True when a glossary term or exercise belongs to the SOC/SIEM deep dive. */
export function isDeepDive(guide: string): boolean {
  return DEEP_DIVE_GUIDES.has(guide);
}

/** Short badge label shown next to SOC/SIEM content. */
export const DEEP_DIVE_LABEL: Record<Language, string> = {
  it: 'Approfondimento SOC/SIEM',
  en: 'SOC/SIEM deep dive'
};

/** One-line explanation of what the badge means, for non-technical learners. */
export const DEEP_DIVE_NOTE: Record<Language, string> = {
  it: 'Approfondimento tecnico facoltativo: utile per chi vuole avvicinarsi all’analisi di sicurezza, non necessario per riconoscere le minacce di tutti i giorni.',
  en: 'Optional technical deep dive: useful for anyone moving toward security analysis, not required to recognise everyday threats.'
};
