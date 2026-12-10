import { bi } from '../../types';
import type { Tone } from '../../sim/br001';
import type { StoryOption } from '../../sim/story';

type P = [string, string];
export const pair = ([it, en]: P) => bi(it, en);
/** Shorthand: label, tone, consequence, debrief (each [it, en]) and the next moment. */
export const opt = (label: P, tone: Tone, consequence: P, debrief: P, next?: string): StoryOption => ({
  label: pair(label),
  tone,
  consequence: pair(consequence),
  debrief: pair(debrief),
  ...(next ? { next } : {})
});
