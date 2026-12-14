import type { PracticeId } from './practice';

/** Order of the simulations as the hub lists them (channel by channel); also used for "next scene". */
export const SIM_ORDER: readonly PracticeId[] = [
  'br-001',
  'br-002',
  'br-010',
  'br-017',
  'br-005',
  'br-011',
  'br-008',
  'br-009',
  'br-014',
  'br-015',
  'br-016',
  'br-003',
  'br-004',
  'br-006',
  'br-013',
  'br-019',
  'br-007',
  'br-012',
  'br-018'
];

/** Level of each simulation (kept in step with the hub groups by a test). */
export const SIM_LEVEL: Record<(typeof SIM_ORDER)[number], 'base' | 'intermediate'> = {
  'br-001': 'base',
  'br-002': 'base',
  'br-010': 'base',
  'br-017': 'intermediate',
  'br-005': 'base',
  'br-011': 'base',
  'br-008': 'base',
  'br-009': 'base',
  'br-014': 'base',
  'br-015': 'base',
  'br-016': 'intermediate',
  'br-003': 'base',
  'br-004': 'base',
  'br-006': 'base',
  'br-013': 'base',
  'br-019': 'intermediate',
  'br-007': 'intermediate',
  'br-012': 'intermediate',
  'br-018': 'intermediate'
};
