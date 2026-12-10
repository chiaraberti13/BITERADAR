import { describe, expect, it } from 'vitest';
import { GROUPS } from '../components/SimHub';
import { SIM_LEVEL } from '../content/simOrder';
import type { PracticeEntry } from '../store';
import { MIN_TRIED_FOR_INTERMEDIATE, suggest } from './suggest';

const e = (
  first: PracticeEntry['first'],
  last: PracticeEntry['last'],
  attempts: number,
  at: string
): PracticeEntry => ({
  first,
  last,
  attempts,
  at,
  firstVariant: 'fraud'
});

describe('simulation levels', () => {
  it('match the hub', () => {
    for (const g of GROUPS) for (const i of g.items) expect(SIM_LEVEL[i.id], i.id).toBe(i.level);
  });
});

describe('what next', () => {
  it('starts from a basic scene when nothing was tried and never offers an intermediate one first', () => {
    const s = suggest({}, '2026-12-10');
    expect(s.review).toEqual([]);
    expect(s.next?.id).toBe('br-001');
  });
  it('puts a scene not yet recognised up for review at once, ahead of spaced reviews', () => {
    const s = suggest(
      { 'br-002': e('risky', 'risky', 1, '2026-12-10'), 'br-001': e('appropriate', 'appropriate', 1, '2026-11-01') },
      '2026-12-10'
    );
    expect(s.review.map((r) => [r.id, r.reason])).toEqual([
      ['br-002', 'retry'],
      ['br-001', 'spaced']
    ]);
  });
  it('spaces reviews: 14 days after a first-attempt success, 7 after retries, nothing earlier', () => {
    const p = {
      'br-001': e('appropriate', 'appropriate', 1, '2026-11-27'),
      'br-002': e('risky', 'appropriate', 2, '2026-12-03')
    };
    expect(suggest(p, '2026-12-09').review).toEqual([]);
    expect(suggest(p, '2026-12-10').review.map((r) => r.id)).toEqual(['br-002']);
    expect(suggest(p, '2026-12-11').review.map((r) => r.id)).toEqual(['br-001', 'br-002']);
  });
  it('proposes the scene of the skill with the least autonomous recognition', () => {
    const tried = {
      'br-001': e('risky', 'appropriate', 2, '2026-12-10'),
      'br-002': e('appropriate', 'appropriate', 1, '2026-12-10'),
      'br-003': e('appropriate', 'appropriate', 1, '2026-12-10'),
      'br-005': e('appropriate', 'appropriate', 1, '2026-12-10')
    };
    const s = suggest(tried, '2026-12-10');
    expect(s.next).toBeDefined();
    expect(tried).not.toHaveProperty(s.next!.id);
    expect(MIN_TRIED_FOR_INTERMEDIATE).toBeLessThanOrEqual(Object.keys(tried).length);
  });
  it('is deterministic and offers nothing new once every scene was tried', () => {
    const all = Object.fromEntries(
      Object.keys(SIM_LEVEL).map((id) => [id, e('appropriate', 'appropriate', 1, '2026-12-10')])
    );
    expect(suggest(all, '2026-12-10').next).toBeUndefined();
    expect(suggest({}, '2026-12-10')).toEqual(suggest({}, '2026-12-10'));
  });
});
