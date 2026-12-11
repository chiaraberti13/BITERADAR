/**
 * Words that the scene texts may contain and that the glossary explains (AN-30). `InlineTerms` marks the first
 * occurrence of each in a text block as a button that opens a short, neutral explanation (what the word is,
 * never what to decide). Acronyms match only in capitals; plain words match in any case.
 */
export interface InlineTerm {
  id: string;
  /** Regular-expression source of the word as written, per language (a plain word is its own source). */
  it: string;
  en: string;
  /** Acronyms are matched case-sensitively. */
  acronym?: boolean;
}

const acr = (id: string, word = id.toUpperCase()): InlineTerm => ({ id, it: word, en: word, acronym: true });
const same = (id: string, word: string): InlineTerm => ({ id, it: word, en: word });

export const INLINE_TERMS: readonly InlineTerm[] = [
  acr('spf'),
  acr('dkim'),
  acr('dmarc'),
  acr('arc'),
  acr('bec'),
  acr('ioc'),
  acr('siem'),
  acr('soc'),
  acr('mfa'),
  acr('otp'),
  acr('edr'),
  acr('vpn'),
  acr('https'),
  acr('url'),
  acr('qr-code', 'QR'),
  acr('iban'),
  acr('sms'),
  acr('pin'),
  same('phishing', 'phishing'),
  same('smishing', 'smishing'),
  same('vishing', 'vishing'),
  same('quishing', 'quishing'),
  same('spoofing', 'spoofing'),
  same('punycode', 'punycode'),
  same('malware', 'malware'),
  same('ransomware', 'ransomware'),
  same('sandbox', 'sandbox'),
  same('reply-to', 'Reply-To'),
  same('password-manager', 'password manager'),
  { id: 'domain', it: 'domin(?:io|i)', en: 'domains?' },
  { id: 'lookalike-domain', it: 'dominio simile', en: 'lookalike domain' }
];

export type Piece = { text: string; id?: string };

const patterns = (['it', 'en'] as const).reduce(
  (acc, lang) => {
    // Longer phrases first so "lookalike domain" wins over "domain".
    const sorted = [...INLINE_TERMS].sort((a, b) => b[lang].length - a[lang].length);
    acc[lang] = {
      sorted,
      re: new RegExp(`(?<![\\w-])(${sorted.map((t) => `(?:${t[lang]})`).join('|')})(?![\\w-])`, 'gi')
    };
    return acc;
  },
  {} as Record<'it' | 'en', { sorted: InlineTerm[]; re: RegExp }>
);

/** Splits a text into plain pieces and the first occurrence of each known term. */
export function splitTerms(text: string, lang: 'it' | 'en' = 'it'): Piece[] {
  const { sorted, re } = patterns[lang];
  const seen = new Set<string>();
  const out: Piece[] = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    const found = m[1]!;
    const term = sorted.find((t) => new RegExp(`^(?:${t[lang]})$`, t.acronym ? '' : 'i').test(found));
    if (!term || seen.has(term.id)) continue;
    seen.add(term.id);
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: found, id: term.id });
    last = m.index + found.length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out.length ? out : [{ text }];
}
