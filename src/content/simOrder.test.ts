import { describe, expect, it } from 'vitest';
import { GROUPS } from '../components/SimHub';
import { PRACTICE_IDS } from './practice';
import { SIM_ORDER } from './simOrder';

describe('simulation order', () => {
  it('lists every simulation once, in the same order as the hub', () => {
    expect([...SIM_ORDER].sort()).toEqual([...PRACTICE_IDS].sort());
    expect(GROUPS.flatMap((g) => g.items.map((i) => i.id))).toEqual([...SIM_ORDER]);
  });
});
