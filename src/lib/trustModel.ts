import type { AuthMethod, AuthRecord, Header, ParsedEmail, ReceivedHop } from '../types';

export function domainOf(address: string): string {
  return (address.trim().match(/@([a-z0-9.-]+)>?$/i)?.[1] ?? '').toLowerCase();
}

function hostClause(value: string, clause: 'from' | 'by') {
  // Remove comments before reading an SMTP trace clause. Ambiguous traces stay untrusted.
  const trace = value.split(';')[0].replace(/\([^()]*\)/g, ' ');
  if (/[()]/.test(trace)) return '';
  return trace.match(new RegExp('(?:^|\\s)' + clause + '\\s+([a-z0-9.-]+)(?=\\s|$)', 'i'))?.[1]?.toLowerCase() ?? '';
}

function family(host: string) {
  if (host === 'mx.google.com') return 'google';
  if (/^(?:[a-z0-9-]+\.)+protection\.outlook\.com$/.test(host)) return 'outlook';
  if (/^(?:[a-z0-9-]+\.)*messagingengine\.com$/.test(host)) return 'fastmail';
  if (/^(?:[a-z0-9-]+\.)*(?:icloud\.com|me\.com)$/.test(host) && host.includes('mail')) return 'icloud';
  if (/^(?:[a-z0-9-]+\.)*proton(?:mail)?\.ch$/.test(host)) return 'proton';
  if (/^(?:[a-z0-9-]+\.)*yahoodns\.net$/.test(host)) return 'yahoo';
  if (/^(?:[a-z0-9-]+\.)*(?:aruba\.it|pec\.it|legalmail\.it)$/.test(host) && /mx|pec|relay|mail/.test(host))
    return 'pec';
  return '';
}

// Delimiters inside comments or quoted values have no structural meaning.
function bareResults(value: string) {
  let out = '',
    depth = 0,
    quoted = false,
    escaped = false;
  for (const ch of value) {
    if (escaped) {
      escaped = false;
      continue;
    }
    if ((quoted || depth) && ch === '\\') {
      escaped = true;
      continue;
    }
    if (!depth && ch === '"') {
      quoted = !quoted;
      out += ' ';
      continue;
    }
    if (!quoted && ch === '(') {
      depth++;
      out += ' ';
      continue;
    }
    if (!quoted && ch === ')') {
      if (!depth) return '';
      depth--;
      continue;
    }
    if (!quoted && !depth) out += ch;
  }
  return depth || quoted || escaped ? '' : out;
}

function parseMethods(value: string): AuthMethod[] {
  return bareResults(value)
    .split(';')
    .slice(1)
    .flatMap((clause) => {
      const cleaned = clause.trim();
      const match =
        /^(spf|dkim|dmarc|compauth)=(pass|fail|softfail|neutral|none|temperror|permerror|bestguesspass)\b/i.exec(
          cleaned
        );
      if (!match) return [];
      const method = match[1].toLowerCase();
      const prop = method === 'dmarc' ? 'header\\.from' : method === 'dkim' ? 'header\\.d' : 'smtp\\.mailfrom';
      const identity = new RegExp('(?:^|\\s)' + prop + '=([^\\s;]+)', 'i').exec(cleaned)?.[1] ?? '';
      return [
        {
          method,
          result: match[2].toLowerCase(),
          domain: identity.toLowerCase().split('@').pop()!.replace(/^<|>$/g, '')
        }
      ];
    });
}

export function parseReceivedHops(headers: Pick<Header, 'key' | 'value'>[]): ReceivedHop[] {
  const rawHops = headers
    .filter((h) => h.key === 'received')
    .map((h) => {
      const from = hostClause(h.value, 'from');
      const by = hostClause(h.value, 'by');
      const semi = h.value.lastIndexOf(';');
      const timestamp = semi >= 0 ? h.value.slice(semi + 1).trim() : '';
      const parsed = timestamp ? Date.parse(timestamp) : NaN;
      return {
        from,
        by,
        timestamp,
        epochMs: Number.isFinite(parsed) ? parsed : null
      };
    })
    .reverse(); // Bottom-to-top: origin relay -> final receiving MX

  return rawHops.map((hop, idx) => {
    const prev = idx > 0 ? rawHops[idx - 1] : null;
    const deltaSec =
      hop.epochMs !== null && prev?.epochMs !== null && prev !== null
        ? Math.round((hop.epochMs - prev.epochMs) / 1000)
        : null;
    return { ...hop, deltaSec };
  });
}

export function identifyTrustBoundary(email: Pick<ParsedEmail, 'headers'>, receiver = '') {
  const headers = email.headers;
  const first = headers.findIndex((h) => h.key === 'received');
  const top = first >= 0 ? hostClause(headers[first].value, 'by') : '';
  const selected = receiver.trim().toLowerCase();
  const provider = family(top);
  const belongs = (host: string) => !!host && (selected ? host === selected : !!provider && family(host) === provider);
  let boundary = -1;
  if (belongs(top)) {
    for (let i = first; i < headers.length; i++) {
      if (headers[i].key !== 'received') continue;
      if (!belongs(hostClause(headers[i].value, 'by'))) break;
      const from = hostClause(headers[i].value, 'from');
      if (!from) break;
      if (!belongs(from)) {
        boundary = i;
        break;
      }
    }
  }
  const records: AuthRecord[] = headers.flatMap((h, i) => {
    if (h.key !== 'authentication-results') return [];
    const service = /^([a-z0-9.-]+)\s*(?:\([^)]*\)\s*)?(?:1\s*)?;/i.exec(h.value)?.[1].toLowerCase() ?? '';
    return [{ service, trusted: i < boundary && belongs(service), methods: parseMethods(h.value), raw: h.value }];
  });
  return {
    trustedAuthServId: boundary >= 0 ? top : null,
    hasRecipientAuthResults: records.some((r) => r.trusted && r.methods.some((m) => m.method !== 'compauth')),
    records
  };
}
