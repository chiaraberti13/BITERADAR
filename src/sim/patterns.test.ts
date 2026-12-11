import { describe, expect, it } from 'vitest';
import { recurringPatterns } from './patterns';

const entry = (decisions: Record<string, number>) => ({
  first: 'risky' as const,
  last: 'risky' as const,
  attempts: 1,
  at: '2026-01-02',
  firstVariant: 'fraud' as const,
  decisions
});

describe('recurring patterns (AN-10)', () => {
  it('returns nothing without counters or with only good outcomes', () => {
    expect(recurringPatterns({})).toEqual([]);
    expect(recurringPatterns({ 'br-001': entry({ 'fraud.appropriate.verify': 4 }) })).toEqual([]);
    expect(
      recurringPatterns({
        'br-001': { first: 'risky', last: 'risky', attempts: 1, at: '2026-01-02', firstVariant: 'fraud' }
      })
    ).toEqual([]);
  });
  it('classifies by variant and tone, sums across simulations and lists the most frequent places first', () => {
    const rows = recurringPatterns({
      'br-001': entry({ 'fraud.risky.open': 1, 'fraud.risky.reply': 1 }),
      'br-005': entry({ 'fraud.risky.transfer': 3, 'genuine.incomplete.report': 1 }),
      'br-010': entry({ 'fraud.incomplete.block': 2, 'genuine.risky.pay': 1 })
    });
    expect(rows.map((r) => [r.cls, r.count])).toEqual([
      ['acted', 5],
      ['skipped-check', 2],
      ['lucky', 1],
      ['over-distrust', 1]
    ]);
    expect(rows[0]!.sims).toEqual(['br-005', 'br-001']);
  });
});
