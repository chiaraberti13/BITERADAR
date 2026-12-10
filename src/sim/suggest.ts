import type { PracticeId } from '../content/practice';
import { SIM_LEVEL, SIM_ORDER } from '../content/simOrder';
import { SIM_SKILLS, type SkillId } from '../content/skills';
import type { PracticeEntry } from '../store';

/**
 * Deterministic, local "what next" rule for the simulations. No score and nothing sent anywhere:
 *  - review: a scene not yet recognised is due at once; a recognised one comes back after a spacing that
 *    grows with how easily it was recognised (14 days at the first attempt, 7 after retries);
 *  - next: among untried scenes, the one that trains the skill where you have recognised least on your own;
 *    intermediate scenes are offered only after a few basic ones have been tried.
 */
export const REVIEW_AFTER_DAYS = { first: 14, retried: 7 } as const;
export const MIN_TRIED_FOR_INTERMEDIATE = 4;

export type ReviewReason = 'retry' | 'spaced';
export interface Suggestion {
  review: { id: PracticeId; reason: ReviewReason; days: number }[];
  next?: { id: PracticeId; skill: SkillId };
}

const dayNumber = (iso: string) => Math.floor(Date.parse(iso + 'T00:00:00Z') / 86_400_000);

export function suggest(practice: Partial<Record<PracticeId, PracticeEntry>>, today: string): Suggestion {
  const now = dayNumber(today);
  const review = SIM_ORDER.flatMap((id): Suggestion['review'] => {
    const e = practice[id];
    if (!e) return [];
    const days = Math.max(0, now - dayNumber(e.at));
    if (e.last !== 'appropriate') return [{ id, reason: 'retry', days }];
    const after = e.attempts === 1 && e.first === 'appropriate' ? REVIEW_AFTER_DAYS.first : REVIEW_AFTER_DAYS.retried;
    return days >= after ? [{ id, reason: 'spaced', days }] : [];
  }).sort((a, b) => (a.reason === b.reason ? b.days - a.days : a.reason === 'retry' ? -1 : 1));

  const tried = SIM_ORDER.filter((id) => practice[id]);
  const need = (skill: SkillId) => {
    const scenes = SIM_ORDER.filter((id) => SIM_SKILLS[id].includes(skill) && practice[id]);
    if (scenes.length === 0) return 1;
    const alone = scenes.filter((id) => practice[id]?.first === 'appropriate').length;
    return 1 - alone / scenes.length;
  };
  const allowIntermediate = tried.length >= MIN_TRIED_FOR_INTERMEDIATE;
  let best: { id: PracticeId; skill: SkillId; score: number } | undefined;
  for (const id of SIM_ORDER) {
    if (practice[id] || (SIM_LEVEL[id] === 'intermediate' && !allowIntermediate)) continue;
    const needs = SIM_SKILLS[id].map((s) => ({ s, n: need(s) }));
    const score = needs.reduce((sum, x) => sum + x.n, 0);
    const top = needs.reduce((a, b) => (b.n > a.n ? b : a));
    if (!best || score > best.score) best = { id, skill: top.s, score };
  }
  return { review, ...(best ? { next: { id: best.id, skill: best.skill } } : {}) };
}
