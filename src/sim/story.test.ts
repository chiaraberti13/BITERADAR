import { describe, expect, it } from 'vitest';
import { CHAINS } from '../content/stories/chains';
import { BR017_FRAUD, BR017_GENUINE } from '../content/stories/br017';
import { allPaths, currentNode, pathTone, type Story } from './story';

const chains: [string, Story][] = Object.entries(CHAINS).flatMap(([id, byDecision]) =>
  Object.entries(byDecision ?? {}).map(([d, s]) => [`${id}/${d}`, s] as [string, Story])
);
const all: [string, Story][] = [...chains, ['br-017 fraud', BR017_FRAUD], ['br-017 genuine', BR017_GENUINE]];

describe.each(all)('story %s', (_name, story) => {
  it('terminates on every path and every moment is reachable', () => {
    const paths = allPaths(story);
    expect(paths.length).toBeGreaterThan(1);
    const reached = new Set(paths.flat().map((p) => p.node));
    expect([...reached].sort()).toEqual(Object.keys(story.nodes).sort());
  });
  it('is bilingual, offers a safe way out at the first moment and never a dead end without a verdict', () => {
    for (const n of Object.values(story.nodes)) {
      expect(n.options.length).toBeGreaterThanOrEqual(2);
      for (const l of [n.channel, n.situation, ...(n.checks ?? []).flatMap((c) => [c.label, c.result])]) {
        expect(l.it.length).toBeGreaterThan(2);
        expect(l.en.length).toBeGreaterThan(2);
      }
      for (const o of n.options) {
        for (const l of [o.label, o.consequence, o.debrief]) {
          expect(l.it.length).toBeGreaterThan(10);
          expect(l.en.length).toBeGreaterThan(10);
        }
        if (o.next) expect(story.nodes[o.next]).toBeDefined();
      }
    }
    const first = story.nodes[story.start].options;
    expect(first.some((o) => o.tone === 'appropriate')).toBe(true);
    expect(JSON.stringify(story)).not.toMatch(/https?:|www\./);
  });
});

describe('overall tone', () => {
  it('is the worst along the path', () => {
    const paths = allPaths(BR017_FRAUD);
    const allSafe = paths.find((p) => pathTone(BR017_FRAUD, p) === 'appropriate');
    const risky = paths.find((p) => pathTone(BR017_FRAUD, p) === 'risky');
    expect(allSafe).toBeDefined();
    expect(risky).toBeDefined();
    expect(currentNode(BR017_FRAUD, [])).toBe('sms');
    expect(currentNode(BR017_FRAUD, allSafe!)).toBeNull();
  });
  it('the genuine campaign never rewards acting without a check and has no risky choice', () => {
    const tones = allPaths(BR017_GENUINE).map((p) => pathTone(BR017_GENUINE, p));
    expect(tones).not.toContain('risky');
    expect(tones).toContain('appropriate');
    expect(tones).toContain('incomplete');
  });
  it('chains continue only the scam: each is keyed by a decision of the scam scene', () => {
    expect(Object.keys(CHAINS['br-012'] ?? {}).sort()).toEqual(['open', 'pay']);
    expect(Object.keys(CHAINS['br-001'] ?? {}).sort()).toEqual(['open', 'reply']);
    expect(Object.keys(CHAINS['br-003'] ?? {})).toEqual(['fake-login']);
  });
});
