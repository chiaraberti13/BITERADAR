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
  return data.Answer ?? [];
}

export async function lookupDomain(domain: string, signal: AbortSignal) {
  if (domain.length > 253 || !VALID_DOMAIN.test(domain)) throw Error('domain');
  const records = [];
  for (const [label, name, filter] of [
    ['SPF', domain, /^"?v=spf1\b/i],
    ['DMARC', '_dmarc.' + domain, /^"?v=DMARC1\b/i]
  ] as const) {
    const answer = await dohQuery(name, 'TXT', signal);
    const matches = answer.filter((a) => a.type === 16 && filter.test(a.data));
    records.push(label + ' · ' + (matches.map((x) => x.data).join('\n') || '—'));
  }
  return records.join('\n');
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
  const dkimHost = dkim ? `${dkim.selector}._domainkey.${dkim.domain}` : '';
  const [mxAns, stsAns, bimiAns, dkimAns] = await Promise.all([
    dohQuery(domain, 'MX', signal),
    dohQuery('_mta-sts.' + domain, 'TXT', signal),
    dohQuery('default._bimi.' + domain, 'TXT', signal),
    dkimHost ? dohQuery(dkimHost, 'TXT', signal) : Promise.resolve(null)
  ]);

  const mx = mxAns.filter((a) => a.type === 15).map((a) => a.data);
  const sts = stsAns.filter((a) => a.type === 16 && /^"?v=STSv1\b/i.test(a.data)).map((a) => a.data);
  const bimi = bimiAns.filter((a) => a.type === 16 && /^"?v=BIMI1\b/i.test(a.data)).map((a) => a.data);

  const lines = [
    'MX · ' + (mx.join(', ') || '—'),
    'MTA-STS · ' + (sts.join('\n') || '—'),
    'BIMI · ' + (bimi.join('\n') || '—')
  ];

  if (dkimAns && dkimHost) {
    const keyRec = dkimAns
      .filter((a) => a.type === 16 && /p=/i.test(a.data))
      .map((a) => {
        const clean = a.data.replace(/"\s*"/g, '').replace(/^"|"$/g, '');
        if (/p=\s*(?:;|$)/i.test(clean)) return `${dkimHost}: REVOKED (empty p=)`;
        return `${dkimHost}: present (${clean.length} chars)`;
      });
    lines.push('DKIM Key · ' + (keyRec.join('\n') || `${dkimHost}: —`));
  }

  return lines.join('\n');
}
