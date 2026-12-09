import { describe, expect, it } from 'vitest';
import { ROUTE_ALIASES, SECTIONS, SECTION_HASH, parseRoute } from './navigation';

describe('navigation', () => {
  it('opens the analyzer by default and for unknown routes (tool-first)', () => {
    expect(parseRoute('')).toMatchObject({ section: 'tools', kind: 'analyzer' });
    expect(parseRoute('#nonexistent').section).toBe('tools');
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
    expect(parseRoute('#study/trust')).toMatchObject({ section: 'guide', kind: 'study', item: 'trust' });
    expect(parseRoute('#labs/links')).toMatchObject({ section: 'guide', kind: 'labs', item: 'links' });
  });

  it('accepts the new sections and the English aliases', () => {
    expect(parseRoute('#overview').section).toBe('overview');
    expect(parseRoute('#glossary').section).toBe('glossary');
    expect(parseRoute('#assessment').section).toBe('assessment');
    for (const [alias, kind] of Object.entries(ROUTE_ALIASES)) expect(parseRoute('#' + alias).kind).toBe(kind);
    expect(parseRoute('#/labs/dns').item).toBe('dns');
  });

  it('never throws on malformed fragments', () => {
    expect(() => parseRoute('#%E0%A4%A')).not.toThrow();
    expect(parseRoute('#guide/%E0%A4%A').item).toBeUndefined();
  });

  it('gives every section a hash that parses back to it', () => {
    for (const section of SECTIONS) expect(parseRoute(SECTION_HASH[section]).section).toBe(section);
  });
});
