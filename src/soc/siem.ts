/** Synthetic SIEM dataset and a deliberately tiny, safe query language: `index=proxy dest_domain="x.example" action=allowed`. */
export type SiemIndex = 'proxy' | 'dns' | 'mail';
export const SIEM_FIELDS = [
  'user',
  'src_ip',
  'dest_domain',
  'action',
  'sender',
  'recipient',
  'reply_to',
  'query',
  'answer'
] as const;
export type SiemField = (typeof SIEM_FIELDS)[number];

export interface SiemEvent {
  id: string;
  index: SiemIndex;
  /** Age in hours relative to the fixed synthetic reference time (2026-12-06T09:00:00Z). */
  ageHours: number;
  fields: Partial<Record<SiemField, string>>;
  /** Evidence (of ticket T-102) that this row supports, if the analyst adds it to the case. */
  evidence?: string;
}

const REF = Date.parse('2026-12-06T09:00:00Z');
export const eventTime = (e: SiemEvent) => new Date(REF - e.ageHours * 3_600_000).toISOString().replace('.000Z', 'Z');

export const SIEM_EVENTS: SiemEvent[] = [
  {
    id: 'p1',
    index: 'proxy',
    ageHours: 5,
    fields: { user: 'ross', src_ip: '192.0.2.21', dest_domain: 'vend0r-pay.example', action: 'allowed' },
    evidence: 'e-102-d'
  },
  {
    id: 'p2',
    index: 'proxy',
    ageHours: 4,
    fields: { user: 'bianchi', src_ip: '192.0.2.34', dest_domain: 'vend0r-pay.example', action: 'allowed' },
    evidence: 'e-102-d'
  },
  {
    id: 'p3',
    index: 'proxy',
    ageHours: 30,
    fields: { user: 'verdi', src_ip: '192.0.2.40', dest_domain: 'vendor.example', action: 'allowed' }
  },
  {
    id: 'p4',
    index: 'proxy',
    ageHours: 3,
    fields: { user: 'ross', src_ip: '192.0.2.21', dest_domain: 'cdn.shared-host.example', action: 'allowed' }
  },
  {
    id: 'p5',
    index: 'proxy',
    ageHours: 2,
    fields: { user: 'neri', src_ip: '192.0.2.55', dest_domain: 'www.intranet.example', action: 'allowed' }
  },
  {
    id: 'd1',
    index: 'dns',
    ageHours: 5,
    fields: { user: 'ross', src_ip: '192.0.2.21', query: 'vend0r-pay.example', answer: '198.51.100.77' }
  },
  {
    id: 'd2',
    index: 'dns',
    ageHours: 4,
    fields: { user: 'bianchi', src_ip: '192.0.2.34', query: 'vend0r-pay.example', answer: '198.51.100.77' }
  },
  {
    id: 'm1',
    index: 'mail',
    ageHours: 6,
    fields: {
      sender: 'billing@vendor.example',
      recipient: 'amministrazione@corp.example',
      reply_to: 'billing@vendor.example',
      action: 'delivered'
    }
  },
  {
    id: 'm2',
    index: 'mail',
    ageHours: 6,
    fields: {
      sender: 'billing@vendor.example',
      recipient: 'ross@corp.example',
      reply_to: 'billing@vend0r-pay.example',
      action: 'delivered'
    }
  },
  {
    id: 'm3',
    index: 'mail',
    ageHours: 6,
    fields: {
      sender: 'billing@vendor.example',
      recipient: 'bianchi@corp.example',
      reply_to: 'billing@vend0r-pay.example',
      action: 'delivered'
    }
  },
  {
    id: 'm4',
    index: 'mail',
    ageHours: 6,
    fields: {
      sender: 'billing@vendor.example',
      recipient: 'neri@corp.example',
      reply_to: 'billing@vend0r-pay.example',
      action: 'delivered'
    }
  },
  {
    id: 'm5',
    index: 'mail',
    ageHours: 6,
    fields: {
      sender: 'billing@vendor.example',
      recipient: 'gialli@corp.example',
      reply_to: 'billing@vend0r-pay.example',
      action: 'delivered'
    }
  }
];

export type ParsedQuery =
  | { ok: true; index: SiemIndex; terms: [SiemField, string][] }
  | { ok: false; error: 'empty' | 'syntax' | 'unknown-field' | 'missing-index' | 'unknown-index'; detail?: string };

export const SIEM_RANGES = { '24h': 24, '7d': 168 } as const;
export type SiemRange = keyof typeof SIEM_RANGES;

/** Parse `field=value` terms joined by spaces (implicit AND). No operators, no evaluation. */
export function parseQuery(raw: string): ParsedQuery {
  const q = raw.trim();
  if (!q) return { ok: false, error: 'empty' };
  const re = /([a-z_]+)=("[^"]*"|[^\s"]+)/gy;
  const terms: [string, string][] = [];
  let pos = 0;
  while (pos < q.length) {
    re.lastIndex = pos;
    const m = re.exec(q);
    if (!m) return { ok: false, error: 'syntax' };
    terms.push([m[1], m[2].replace(/^"|"$/g, '')]);
    pos = re.lastIndex;
    while (q[pos] === ' ') pos++;
  }
  const idx = terms.find(([k]) => k === 'index');
  if (!idx) return { ok: false, error: 'missing-index' };
  if (!['proxy', 'dns', 'mail'].includes(idx[1])) return { ok: false, error: 'unknown-index', detail: idx[1] };
  const rest = terms.filter(([k]) => k !== 'index');
  for (const [k] of rest)
    if (!(SIEM_FIELDS as readonly string[]).includes(k)) return { ok: false, error: 'unknown-field', detail: k };
  return { ok: true, index: idx[1] as SiemIndex, terms: rest as [SiemField, string][] };
}

const matches = (value: string | undefined, pattern: string) => {
  if (value === undefined) return false;
  const esc = pattern
    .toLowerCase()
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*');
  return new RegExp('^' + esc + '$').test(value.toLowerCase());
};

export function runQuery(raw: string, range: SiemRange, events = SIEM_EVENTS) {
  const parsed = parseQuery(raw);
  if (!parsed.ok) return { parsed, rows: [] as SiemEvent[] };
  const rows = events
    .filter((e) => e.index === parsed.index && e.ageHours <= SIEM_RANGES[range])
    .filter((e) => parsed.terms.every(([k, v]) => matches(e.fields[k], v)))
    .sort((a, b) => a.ageHours - b.ageHours || a.id.localeCompare(b.id));
  return { parsed, rows };
}

/** Synthetic WHOIS-like registration age used by the threat-intel tab (days before the reference date). */
export const DOMAIN_AGE_DAYS: Record<string, number> = {
  'vendor.example': 3200,
  'vend0r-pay.example': 4,
  'cdn.shared-host.example': 2100,
  'login-secure.badhost.example': 12
};
