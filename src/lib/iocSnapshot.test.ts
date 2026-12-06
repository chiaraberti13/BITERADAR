import { describe, expect, it } from 'vitest';
import { classifyIndicator, IOC_SNAPSHOT, lookupIndicator } from './iocSnapshot';

describe('IOC snapshot lookup', () => {
  it('uses only synthetic indicators', () => {
    for (const entry of IOC_SNAPSHOT.entries)
      expect(entry.indicator).toMatch(/\.example$|^(?:192\.0\.2|198\.51\.100|203\.0\.113)\./);
  });
  it('classifies indicators and rejects unsupported input', () => {
    expect(classifyIndicator('a.b.example')).toBe('domain');
    expect(classifyIndicator('192.0.2.1')).toBe('ipv4');
    expect(classifyIndicator('999.0.2.1')).toBe('unsupported');
    expect(classifyIndicator('https://x.example/')).toBe('unsupported');
  });
  it('computes age and staleness from the fixed reference date, deterministically', () => {
    const fresh = lookupIndicator('Login-Secure.badhost.example ');
    expect(fresh.matched).toBe(true);
    expect(fresh.entries[0]).toMatchObject({ ageDays: 3, stale: false });
    expect(lookupIndicator('203.0.113.50').entries[0].stale).toBe(true);
    expect(fresh).toEqual(lookupIndicator('login-secure.badhost.example'));
  });
  it('reports absence as no match and never as a verdict', () => {
    const miss = lookupIndicator('unknown.newhost.example');
    expect(miss).toMatchObject({ matched: false, entries: [], isVerdict: false });
  });
});
