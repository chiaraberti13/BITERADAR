/** The two twin scenes of every simulation: a scam and a genuine communication. */
export type SceneVariant = 'fraud' | 'genuine';

declare global {
  interface Window {
    /** Test hook: forces the starting variant so end-to-end tests are deterministic. Inert in normal use. */
    __biteradarVariant?: SceneVariant;
  }
}

/** FNV-1a over a short string; only used to spread starting variants, never for security. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/**
 * Which twin a simulation shows first. It is chosen from the simulation id and the calendar day, so a
 * person does not learn that "the first scene is always a scam" (which would measure suspicion, not
 * calibration), while one day's choice is stable across reloads and "Repeat" still alternates.
 */
export function startVariant(id: string, now: Date = new Date()): SceneVariant {
  if (
    typeof window !== 'undefined' &&
    (window.__biteradarVariant === 'fraud' || window.__biteradarVariant === 'genuine')
  )
    return window.__biteradarVariant;
  return hash(id + ':' + now.toISOString().slice(0, 10)) % 2 === 0 ? 'fraud' : 'genuine';
}
