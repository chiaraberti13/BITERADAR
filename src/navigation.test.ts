import { describe, expect, it } from 'vitest';
import { NAV_SECTIONS, ROUTE_ALIASES, SECTIONS, SECTION_HASH, parseRoute } from './navigation';

describe('navigation', () => {
  it('uses the ecosystem primary navigation order', () => {
    expect(NAV_SECTIONS).toEqual(['overview', 'guide', 'simulations', 'glossary', 'assessment']);
  });

  it('opens the overview by default and for unknown routes', () => {
    expect(parseRoute('')).toMatchObject({ section: 'overview', kind: 'overview' });
    expect(parseRoute('#nonexistent').section).toBe('overview');
  });

  it('keeps every previous route working and maps it to its section', () => {
    expect(parseRoute('#analyzer/sample/finance-request')).toEqual({
      section: 'tools',
      kind: 'analyzer',
      item: 'finance-request'
    });
    expect(parseRoute('#game').section).toBe('simulations');
    expect(parseRoute('#guide')).toMatchObject({ section: 'guide', kind: 'guide' });
    expect(parseRoute('#guide/authentication')).toMatchObject({ section: 'guide', item: 'authentication' });
    expect(parseRoute('#privacy')).toMatchObject({ section: 'guide', kind: 'privacy' });
    expect(parseRoute('#groups')).toMatchObject({ section: 'guide', kind: 'groups' });
    expect(parseRoute('#reason')).toMatchObject({ section: 'simulations', kind: 'reason' });
    expect(parseRoute('#search/qr')).toMatchObject({ section: 'guide', kind: 'search', item: 'qr' });
    expect(parseRoute('#card')).toMatchObject({ section: 'guide', kind: 'card' });
    expect(parseRoute('#study/trust')).toMatchObject({ section: 'simulations', kind: 'sim', item: 'br-012' });
    expect(parseRoute('#labs/links')).toMatchObject({ section: 'simulations', kind: 'sim', item: 'br-001' });
    expect(parseRoute('#labs/dns')).toMatchObject({ section: 'tools', kind: 'analyzer' });
    expect(parseRoute('#study')).toMatchObject({ section: 'simulations', kind: 'hub' });
    expect(parseRoute('#labs/unknown')).toMatchObject({ kind: 'hub' });
  });

  it('accepts the new sections and the English aliases', () => {
    expect(parseRoute('#overview').section).toBe('overview');
    expect(parseRoute('#glossary').section).toBe('glossary');
    expect(parseRoute('#assessment').section).toBe('assessment');
    for (const [alias, kind] of Object.entries(ROUTE_ALIASES)) expect(parseRoute('#' + alias).kind).toBe(kind);
    expect(parseRoute('#/labs/dns').kind).toBe('analyzer');
  });

  it('never throws on malformed fragments', () => {
    expect(() => parseRoute('#%E0%A4%A')).not.toThrow();
    expect(parseRoute('#guide/%E0%A4%A').item).toBeUndefined();
  });

  it('gives every section a hash that parses back to it', () => {
    for (const section of SECTIONS) expect(parseRoute(SECTION_HASH[section]).section).toBe(section);
  });
});
