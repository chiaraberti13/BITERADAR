import type { Header } from '../types';

// Network inventory exception: a user-initiated DNS-over-HTTPS lookup, credentials omitted.
// Never accept an endpoint, query string, mailbox or message from the UI.
const VALID_DOMAIN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

async function dohQuery(name: string, type: 'TXT' | 'MX', signal: AbortSignal) {
  // eslint-disable-next-line no-restricted-syntax -- sole opt-in resolver in the published inventory
  const response = await fetch(
    'https://cloudflare-dns.com/dns-query?name=' + encodeURIComponent(name) + '&type=' + type,
    {
      headers: { Accept: 'application/dns-json' },
      signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-store',
      redirect: 'error'
    }
  );
  if (!response.ok) throw Error('dns');
  const data = (await response.json()) as { Status: number; Answer?: { type: number; data: string }[] };
  if (![0, 3].includes(data.Status)) throw Error('dns');
  return data;
}

type DnsRecordKind = 'SPF' | 'DMARC' | 'MX' | 'MTA-STS' | 'BIMI' | 'DKIM';
export interface DnsObservation {
  kind: DnsRecordKind;
  name: string;
  status: 'found' | 'empty' | 'nxdomain' | 'unavailable';
  values: string[];
  observedAt: string;
}

async function observe(kind: DnsRecordKind, name: string, signal: AbortSignal): Promise<DnsObservation> {
  const values: string[] = [];
  let status: DnsObservation['status'];
  try {
    const isMx = kind === 'MX';
    const response = await dohQuery(name, isMx ? 'MX' : 'TXT', signal);
    const patterns = {
      SPF: /^v=spf1(?:\s|$)/i,
      DMARC: /^v=DMARC1(?:\s*;|$)/,
      'MTA-STS': /^v=STSv1(?:\s*;|$)/,
      BIMI: /^v=BIMI1(?:\s*;|$)/
    };
    for (const answer of response.Answer ?? []) {
      if (answer.type !== (isMx ? 15 : 16) || response.Status !== 0) continue;
      const value = isMx ? answer.data : answer.data.replace(/"\s*"/g, '').replace(/^"|"$/g, '');
      if (kind === 'DKIM') {
        const key = /(?:^|;)\s*p\s*=([^;]*)/.exec(value);
        if (key) values.push(key[1].trim() ? 'p=…' : 'p=');
      } else if (kind === 'MX' || patterns[kind].test(value)) values.push(value);
    }
    status = response.Status === 3 ? 'nxdomain' : values.length ? 'found' : 'empty';
  } catch (error) {
    if (signal.aborted) throw error;
    status = 'unavailable';
  }
  return { kind, name, status, values, observedAt: new Date().toISOString() };
}

export async function lookupDomain(domain: string, signal: AbortSignal) {
  if (domain.length > 253 || !VALID_DOMAIN.test(domain)) throw Error('domain');
  return Promise.all([observe('SPF', domain, signal), observe('DMARC', '_dmarc.' + domain, signal)]);
}

export function extractDkimSelector(
  headers: Pick<Header, 'key' | 'value'>[]
): { selector: string; domain: string } | null {
  const sig = headers.find((h) => h.key === 'dkim-signature')?.value;
  if (!sig) return null;
  const s = /(?:^|[;\s])s=([a-z0-9._-]+)/i.exec(sig)?.[1];
  const d = /(?:^|[;\s])d=([a-z0-9.-]+)/i.exec(sig)?.[1];
  if (!s || !d || !VALID_DOMAIN.test(d)) return null;
  return { selector: s, domain: d.toLowerCase() };
}

export async function lookupSecurityPosture(
  domain: string,
  signal: AbortSignal,
  dkim?: { selector: string; domain: string } | null
) {
  if (domain.length > 253 || !VALID_DOMAIN.test(domain)) throw Error('domain');
  const queries = [
    observe('MX', domain, signal),
    observe('MTA-STS', '_mta-sts.' + domain, signal),
    observe('BIMI', 'default._bimi.' + domain, signal)
  ];
  if (dkim) {
    const host = dkim.selector + '._domainkey.' + dkim.domain;
    if (
      host.length <= 253 &&
      VALID_DOMAIN.test(dkim.domain) &&
      dkim.selector.split('.').every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))
    )
      queries.push(observe('DKIM', host, signal));
  }
  return Promise.all(queries);
}
