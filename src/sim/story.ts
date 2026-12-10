import type { Localized } from '../types';
import type { Tone } from './br001';

/**
 * Chained decisions: a story is a small graph of moments (an SMS, a call, an email…) and each choice has
 * its own consequence and may lead to a further moment. Everything is invented and inert.
 */
export interface StoryOption {
  label: Localized;
  tone: Tone;
  consequence: Localized;
  debrief: Localized;
  /** Id of the next moment; absent when this choice ends the story. */
  next?: string;
}
export interface StoryNode {
  /** Where this moment happens: "SMS", "Phone call", "Email"… */
  channel: Localized;
  situation: Localized;
  /** Optional things to look at before deciding (what the real tool would show). */
  checks?: { label: Localized; result: Localized }[];
  options: StoryOption[];
}
export interface Story {
  start: string;
  nodes: Record<string, StoryNode>;
}

export interface Pick {
  node: string;
  option: number;
}

/** The story's overall tone is the worst along the path: one risky choice makes the whole path risky. */
export function pathTone(story: Story, picks: Pick[]): Tone {
  const tones = picks.map((p) => story.nodes[p.node].options[p.option].tone);
  return tones.includes('risky') ? 'risky' : tones.includes('incomplete') ? 'incomplete' : 'appropriate';
}

/** The moment to show next, or null when the story has ended. */
export function currentNode(story: Story, picks: Pick[]): string | null {
  if (picks.length === 0) return story.start;
  const last = picks[picks.length - 1];
  return story.nodes[last.node].options[last.option].next ?? null;
}

/** Every complete path through the story (used by tests to check reachability and termination). */
export function allPaths(story: Story): Pick[][] {
  const walk = (node: string, seen: string[]): Pick[][] => {
    if (seen.includes(node)) throw new Error('cycle at ' + node);
    return story.nodes[node].options.flatMap((o, option) =>
      o.next ? walk(o.next, [...seen, node]).map((rest) => [{ node, option }, ...rest]) : [[{ node, option }]]
    );
  };
  return walk(story.start, []);
}
