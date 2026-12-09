import { afterEach, describe, expect, it } from 'vitest';
import { startVariant } from './variant';

const ids = Array.from({ length: 12 }, (_, i) => 'br-' + String(i + 1).padStart(3, '0'));

describe('startVariant', () => {
  afterEach(() => {
    delete (globalThis as { window?: unknown }).window;
  });
  it('is stable within a day and uses both twins across the simulations', () => {
    const day = new Date('2026-12-09T10:00:00Z');
    const first = ids.map((id) => startVariant(id, day));
    expect(ids.map((id) => startVariant(id, new Date('2026-12-09T23:00:00Z')))).toEqual(first);
    expect(new Set(first)).toEqual(new Set(['fraud', 'genuine']));
  });
  it('varies from one day to the next for the same simulation', () => {
    const seen = new Set<string>();
    for (let d = 1; d <= 20; d++) seen.add(startVariant('br-001', new Date(Date.UTC(2026, 11, d))));
    expect(seen).toEqual(new Set(['fraud', 'genuine']));
  });
  it('honours the test override', () => {
    (globalThis as { window?: unknown }).window = { __biteradarVariant: 'genuine' };
    expect(startVariant('br-001', new Date('2026-12-09'))).toBe('genuine');
  });
});
