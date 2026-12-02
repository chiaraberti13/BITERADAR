import { getDomain } from 'tldts';
import { toUnicode } from 'punycode/';
import { rectifyConfusion } from 'unicode-confusables';

export function lookalike(host: string) {
  if (!host.includes('xn--')) return '';
  try {
    const decoded = toUnicode(host);
    if (!/\P{ASCII}/u.test(decoded)) return '';
    const skeleton = rectifyConfusion(decoded.normalize('NFD'));
    return skeleton !== decoded && /^[a-z0-9.-]+$/i.test(skeleton) ? decoded + ' → ' + skeleton : '';
  } catch {
    return '';
  }
}

// Zero-width and bidirectional override characters sometimes smuggled into Display Names.
const INVISIBLE_RE = /[\u200B-\u200D\u202A-\u202E\u2066-\u2069\uFEFF]/;

export function hasInvisibleUnicode(text: string): boolean {
  return INVISIBLE_RE.test(text);
}

function asciiSkeleton(label: string): string {
  return label
    .toLowerCase()
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w')
    .replace(/0/g, 'o')
    .replace(/[1l]/g, 'i')
    .replace(/3/g, 'e')
    .replace(/5/g, 's');
}

function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const next = prev[j];
      prev[j] = a[i - 1] === b[j - 1] ? diag : 1 + Math.min(prev[j], prev[j - 1], diag);
      diag = next;
    }
  }
  return prev[b.length];
}

function domainStem(host: string): string {
  const orgDomain = (getDomain(host, { allowPrivateDomains: true }) ?? host).toLowerCase();
  return orgDomain.split('.')[0] ?? '';
}

/**
 * Compares two distinct organizational domains to catch ASCII typosquatting
 * (e.g. fornitore.example vs fornltore.example or portale-azienda vs portale-az1enda)
 * without generating false positives on unrelated or short domains.
 */
export function asciiLookalike(candidateHost: string, referenceHost: string): string {
  if (!candidateHost || !referenceHost) return '';
  const candOrg = (getDomain(candidateHost, { allowPrivateDomains: true }) ?? candidateHost).toLowerCase();
  const refOrg = (getDomain(referenceHost, { allowPrivateDomains: true }) ?? referenceHost).toLowerCase();
  if (!candOrg || !refOrg || candOrg === refOrg) return '';

  const candStem = domainStem(candOrg);
  const refStem = domainStem(refOrg);
  if (candStem.length < 6 || refStem.length < 6) return '';

  const skCand = asciiSkeleton(candStem);
  const skRef = asciiSkeleton(refStem);
  if (skCand === skRef) return candOrg + ' ≈ ' + refOrg;

  const dist = editDistance(skCand, skRef);
  if (dist <= 1 || (refStem.length >= 8 && dist <= 2)) {
    return candOrg + ' ≈ ' + refOrg;
  }
  return '';
}
