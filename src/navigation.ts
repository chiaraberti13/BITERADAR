/**
 * Seven-section navigation (see docs/LEARNING_MODEL.md). BiteRadar keeps its hash routes:
 * every link that already existed (`#analyzer`, `#game`, `#guide/<slug>`, `#labs/<id>`,
 * `#study/<id>`, `#privacy`, `#analyzer/sample/<id>`) continues to work unchanged and is mapped
 * to one of the seven sections by `parseRoute`. An empty hash still opens the analyzer: the
 * app stays tool-first. Overview, Glossary and Assessment are new sections.
 */
export const SECTIONS = ['overview', 'guide', 'tools', 'labs', 'simulations', 'glossary', 'assessment'] as const;
export type Section = (typeof SECTIONS)[number];

/** First hash segment as written in the URL (the previous route names are kept). */
export type RouteKind =
  'overview' | 'guide' | 'privacy' | 'study' | 'analyzer' | 'labs' | 'game' | 'soc' | 'sim' | 'glossary' | 'assessment';

export interface Route {
  section: Section;
  kind: RouteKind;
  /** Second segment: guide slug, lab id, … (for `analyzer/sample/<id>`: the sample id). */
  item?: string | undefined;
}

/** Hash that opens each section (the previous route names stay canonical where they existed). */
export const SECTION_HASH: Record<Section, string> = {
  overview: '#overview',
  guide: '#guide',
  tools: '#analyzer',
  labs: '#labs',
  simulations: '#game',
  glossary: '#glossary',
  assessment: '#assessment'
};

/** Names accepted as aliases of the previous routes. */
export const ROUTE_ALIASES: Readonly<Record<string, RouteKind>> = {
  tools: 'analyzer',
  simulations: 'game'
};

const KIND_SECTION: Record<RouteKind, Section> = {
  overview: 'overview',
  guide: 'guide',
  privacy: 'guide',
  study: 'guide',
  analyzer: 'tools',
  labs: 'labs',
  game: 'simulations',
  soc: 'simulations',
  sim: 'simulations',
  glossary: 'glossary',
  assessment: 'assessment'
};

function decode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return '';
  }
}

/** Interpret a fragment (with or without the leading `#`). Never throws; unknown routes open the analyzer. */
export function parseRoute(hash: string): Route {
  const clean = (hash.startsWith('#') ? hash.slice(1) : hash).replace(/^\//, '');
  const [first = '', second, third] = clean.split('/');
  const name = decode(first).toLowerCase();
  const kind = (ROUTE_ALIASES[name] ?? (name in KIND_SECTION ? name : 'analyzer')) as RouteKind;
  const raw = kind === 'analyzer' ? (second === 'sample' ? third : undefined) : second;
  const item = raw ? decode(raw) || undefined : undefined;
  return { section: KIND_SECTION[kind], kind, item };
}
