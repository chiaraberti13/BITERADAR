import type { PracticeId } from '../content/practice';
import type { PracticeEntry } from '../store';

/**
 * Recurring patterns from the locally stored outcome counters (AN-10). Only the four ways an attempt can go
 * wrong are counted (a scam acted on, a scam avoided without checking, a genuine message acted on by luck, a
 * genuine message discarded); the decision code is kept for the simulation, the class comes from variant + tone.
 */
export const PATTERN_CLASSES = ['acted', 'skipped-check', 'lucky', 'over-distrust'] as const;
export type PatternClass = (typeof PATTERN_CLASSES)[number];

const CLASS_OF: Record<string, PatternClass> = {
  'fraud.risky': 'acted',
  'fraud.incomplete': 'skipped-check',
  'genuine.risky': 'lucky',
  'genuine.incomplete': 'over-distrust'
};

export interface PatternRow {
  cls: PatternClass;
  count: number;
  /** Simulations where it happened most, most frequent first (at most three). */
  sims: PracticeId[];
}

export function recurringPatterns(practice: Partial<Record<PracticeId, PracticeEntry>>): PatternRow[] {
  const total = new Map<PatternClass, number>();
  const bySim = new Map<PatternClass, Map<PracticeId, number>>();
  for (const [id, entry] of Object.entries(practice) as [PracticeId, PracticeEntry | undefined][]) {
    for (const [key, n] of Object.entries(entry?.decisions ?? {})) {
      const [variant, tone] = key.split('.');
      const cls = CLASS_OF[`${variant}.${tone}`];
      if (!cls) continue;
      total.set(cls, (total.get(cls) ?? 0) + n);
      const sims = bySim.get(cls) ?? new Map<PracticeId, number>();
      sims.set(id, (sims.get(id) ?? 0) + n);
      bySim.set(cls, sims);
    }
  }
  return PATTERN_CLASSES.filter((c) => total.has(c))
    .map((cls) => ({
      cls,
      count: total.get(cls)!,
      sims: [...bySim.get(cls)!.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([id]) => id)
    }))
    .sort((a, b) => b.count - a.count);
}
