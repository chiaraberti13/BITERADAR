/**
 * Six-section navigation (see docs/LEARNING_MODEL.md). BiteRadar keeps its hash routes:
 * every link that already existed (`#analyzer`, `#game`, `#guide/<slug>`, `#privacy`, `#analyzer/sample/<id>`)
 * continues to work unchanged and is mapped to one of the six sections by `parseRoute`. The retired laboratories
 * (`#labs/<id>`, `#study/<id>`) are redirected to the simulation or tool that now trains the same skill. An empty hash opens the overview, where the
 * analyzer is one of three doors (`#analyzer` itself is unchanged). Overview, Glossary and Assessment are new sections.
 */
export const SECTIONS = ['overview', 'guide', 'tools', 'simulations', 'glossary', 'assessment'] as const;
export type Section = (typeof SECTIONS)[number];

/**
 * Sections shown in the top navigation. `tools` (the analyzer) is intentionally not here:
 * it is reached from within the Simulations hub, keeping the main nav to five items.
 * Its routes (`#analyzer`, aliases, samples) still resolve — only the top-nav button is gone.
 */
export const NAV_SECTIONS = [
  'overview',
  'guide',
  'simulations',
  'glossary',
  'assessment'
] as const satisfies readonly Section[];

/** First hash segment as written in the URL (the previous route names are kept). */
export type RouteKind =
  | 'overview'
  | 'guide'
  | 'privacy'
  | 'card'
  | 'reason'
  | 'search'
  | 'groups'
  | 'analyzer'
  | 'game'
  | 'sim'
  | 'hub'
  | 'glossary'
  | 'assessment';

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
  simulations: '#hub',
  glossary: '#glossary',
  assessment: '#assessment'
};

/** Names accepted as aliases of the previous routes. */
export const ROUTE_ALIASES: Readonly<Record<string, RouteKind>> = {
  tools: 'analyzer',
  simulations: 'hub'
};

const KIND_SECTION: Record<RouteKind, Section> = {
  overview: 'overview',
  guide: 'guide',
  privacy: 'guide',
  card: 'guide',
  reason: 'simulations',
  search: 'guide',
  groups: 'guide',
  analyzer: 'tools',
  game: 'simulations',
  sim: 'simulations',
  hub: 'simulations',
  glossary: 'glossary',
  assessment: 'assessment'
};

/** Where each retired laboratory is practised now (see docs/COVERAGE_MATRIX.md §5). */
const LAB_REDIRECT: Readonly<Record<string, Route>> = {
  trust: { section: 'simulations', kind: 'sim', item: 'br-012' },
  links: { section: 'simulations', kind: 'sim', item: 'br-001' },
  bec: { section: 'simulations', kind: 'sim', item: 'br-012' },
  dns: { section: 'tools', kind: 'analyzer' },
  report: { section: 'tools', kind: 'analyzer' },
  ioc: { section: 'tools', kind: 'analyzer' }
};
const LAB_FALLBACK: Route = { section: 'simulations', kind: 'hub' };

function decode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return '';
  }
}

/** Interpret a fragment (with or without the leading `#`). Never throws; an empty or unknown route opens the overview (the three doors). */
export function parseRoute(hash: string): Route {
  const clean = (hash.startsWith('#') ? hash.slice(1) : hash).replace(/^\//, '');
  const [first = '', second, third] = clean.split('/');
  const name = decode(first).toLowerCase();
  if (name === 'labs' || name === 'study') return LAB_REDIRECT[decode(second ?? '').toLowerCase()] ?? LAB_FALLBACK;
  const kind = (ROUTE_ALIASES[name] ?? (name in KIND_SECTION ? name : 'overview')) as RouteKind;
  const raw = kind === 'analyzer' ? (second === 'sample' ? third : undefined) : second;
  const item = raw ? decode(raw) || undefined : undefined;
  return { section: KIND_SECTION[kind], kind, item };
}
