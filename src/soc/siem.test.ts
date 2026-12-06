import { describe, expect, it } from 'vitest';
import { DOMAIN_AGE_DAYS, SIEM_EVENTS, parseQuery, runQuery } from './siem';

describe('SIEM query language', () => {
  it('uses only synthetic data', () => {
    for (const e of SIEM_EVENTS)
      for (const v of Object.values(e.fields))
        expect(v).toMatch(/\.example$|^(?:192\.0\.2|198\.51\.100)\.|^(allowed|delivered)$|^[a-z]+$/);
    expect(Object.keys(DOMAIN_AGE_DAYS).every((d) => d.endsWith('.example'))).toBe(true);
  });
  it('parses field terms and rejects bad queries with a specific error', () => {
    expect(parseQuery('index=proxy dest_domain="vend0r-pay.example"')).toMatchObject({ ok: true, index: 'proxy' });
    expect(parseQuery('')).toMatchObject({ ok: false, error: 'empty' });
    expect(parseQuery('dest_domain=x.example')).toMatchObject({ ok: false, error: 'missing-index' });
    expect(parseQuery('index=edr')).toMatchObject({ ok: false, error: 'unknown-index' });
    expect(parseQuery('index=proxy password=x')).toMatchObject({
      ok: false,
      error: 'unknown-field',
      detail: 'password'
    });
    expect(parseQuery('index=proxy | delete')).toMatchObject({ ok: false, error: 'syntax' });
  });
  it('filters by index, time range and wildcard, deterministically', () => {
    const hits = runQuery('index=proxy dest_domain=vend0r-pay.example', '24h').rows;
    expect(hits.map((e) => e.id)).toEqual(['p2', 'p1']);
    expect(runQuery('index=proxy dest_domain=vendor.example', '24h').rows).toHaveLength(0);
    expect(runQuery('index=proxy dest_domain=vendor.example', '7d').rows).toHaveLength(1);
    expect(runQuery('index=mail reply_to=*vend0r*', '24h').rows).toHaveLength(4);
    expect(runQuery('index=proxy user=ROSS', '7d').rows).toEqual(runQuery('index=proxy user=ross', '7d').rows);
  });
});
