import { GLOSSARY_TERMS } from './glossaryTerms';
import { EXERCISES } from '../assessment/catalog';
import { PRACTICE_INFO, PRACTICE_IDS } from './practice';
import guideData from './guides.json';
import type { Language, Localized } from '../types';

/** One search over terms (and acronyms with their expansion), guides, simulations and exercises. Local only. */
export type HitKind = 'term' | 'guide' | 'sim' | 'exercise';
export interface Hit {
  kind: HitKind;
  title: string;
  snippet: string;
  href: string;
  score: number;
}

export const norm = (s: string): string =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Everyday words that map to the technical vocabulary (both languages), so people find things in their own words. */
const SYNONYMS: Record<string, string[]> = {
  truffa: ['phishing', 'scam', 'fraud'],
  truffe: ['phishing', 'scam', 'fraud'],
  scam: ['phishing', 'truffa'],
  inganno: ['phishing', 'social engineering'],
  raggiro: ['phishing', 'social engineering'],
  fraud: ['phishing', 'truffa'],
  telefonata: ['vishing', 'call'],
  chiamata: ['vishing', 'call'],
  call: ['vishing', 'telefonata'],
  sms: ['smishing', 'text'],
  text: ['smishing', 'sms'],
  messaggio: ['sms', 'chat', 'phishing'],
  message: ['sms', 'chat', 'phishing'],
  banca: ['bank', 'iban', 'carta'],
  bank: ['banca', 'iban', 'card'],
  carta: ['card', 'banca'],
  card: ['carta', 'bank'],
  codice: ['otp', 'code', 'mfa'],
  code: ['otp', 'codice', 'mfa'],
  password: ['credenziali', 'credentials', 'mfa'],
  credenziali: ['password', 'credentials'],
  pacco: ['delivery', 'consegna', 'corriere'],
  consegna: ['delivery', 'pacco'],
  parcel: ['delivery', 'consegna'],
  delivery: ['consegna', 'pacco'],
  soldi: ['payment', 'pagamento', 'iban', 'bonifico'],
  pagamento: ['payment', 'bonifico', 'iban'],
  payment: ['pagamento', 'iban'],
  lavoro: ['job', 'offerta', 'work'],
  job: ['lavoro', 'offerta'],
  amore: ['romance', 'conoscenza'],
  romance: ['amore', 'conoscenza'],
  ricatto: ['blackmail', 'sextortion'],
  blackmail: ['ricatto', 'sextortion'],
  link: ['url', 'collegamento'],
  allegato: ['attachment', 'file'],
  attachment: ['allegato', 'file']
};

const expand = (tokens: string[]): string[] => {
  const out = new Set(tokens);
  for (const t of tokens) for (const x of SYNONYMS[t] ?? []) for (const y of norm(x).split(' ')) out.add(y);
  return [...out];
};

/** Extra words that describe what each simulation is about (it/en), searched together with its title. */
const SIM_KEYWORDS: Partial<Record<(typeof PRACTICE_IDS)[number], string>> = {
  'br-001': 'sms smishing link consegna pacco delivery text message',
  'br-002': 'telefonata vishing banca call bank operatore',
  'br-003': 'annuncio sponsorizzato portale banca browser ad advert',
  'br-004': 'marketplace acquisto vendita compratore annuncio pagamento',
  'br-005': 'whatsapp chat nuovo numero figlio mamma impersonificazione',
  'br-006': 'qr code quishing parcheggio parcometro pagamento',
  'br-007': 'qr email quishing posta',
  'br-008': 'romance amore conoscenza online sentimentale',
  'br-009': 'social supporto assistenza falso account',
  'br-010': 'voce vocale audio deepfake familiare nota vocale',
  'br-011': 'gruppo chat telegram codice link',
  'br-012': 'fattura iban bec bonifico fornitore invoice supplier payment',
  'br-013': 'computer infetto avviso supporto tecnico pop-up virus tech support',
  'br-014': 'investimenti criptovalute gruppo guadagni investment crypto',
  'br-015': 'lavoro offerta recruiter colloquio job offer',
  'br-016': 'direttore capo ceo urgente bonifico chat boss',
  'br-017': 'campagna sms telefonata email multicanale banca campaign channels',
  'br-018': 'avviso pagamento pagopa spid pec ente pubblico multa bollo identità digitale notice payment authority tax',
  'br-019': 'wifi wi-fi rete pubblica bar hotspot captive portal evil twin vpn https rete aperta public network café'
};

const text = (l: Localized | undefined, lang: Language) => (l ? l[lang] : '');
const clip = (s: string) => (s.length > 150 ? s.slice(0, 147).trimEnd() + '…' : s);

interface Doc extends Omit<Hit, 'score'> {
  head: string;
  body: string;
}
const cache: Partial<Record<Language, Doc[]>> = {};

function build(lang: Language): Doc[] {
  const docs: Doc[] = [];
  for (const t of GLOSSARY_TERMS)
    docs.push({
      kind: 'term',
      title: t.name ? `${t.term} — ${t.name}` : t.term,
      snippet: clip(text(t.plain, lang) || text(t.definition, lang)),
      href: `#glossary/${t.id}`,
      head: norm(`${t.term} ${t.name ?? ''}`),
      body: norm(`${text(t.plain, lang)} ${text(t.definition, lang)} ${text(t.differs, lang)}`)
    });
  type G = {
    slug: string;
    title: Localized;
    goal: Localized;
    plain: Localized;
    sections: { heading: Localized }[];
    keyTerms?: { term: string }[];
  };
  for (const g of (guideData as unknown as G[]) ?? [])
    docs.push({
      kind: 'guide',
      title: text(g.title, lang),
      snippet: clip(text(g.plain, lang) || text(g.goal, lang)),
      href: `#guide/${g.slug}`,
      head: norm(text(g.title, lang)),
      body: norm(
        `${text(g.goal, lang)} ${text(g.plain, lang)} ${g.sections.map((s) => text(s.heading, lang)).join(' ')} ${(g.keyTerms ?? []).map((k) => k.term).join(' ')}`
      )
    });
  for (const id of PRACTICE_IDS) {
    const i = PRACTICE_INFO[id];
    docs.push({
      kind: 'sim',
      title: `${id.toUpperCase()} · ${text(i.title, lang)}`,
      snippet:
        lang === 'it' ? 'Simulazione interattiva con dati inventati.' : 'Interactive simulation with invented data.',
      href: i.href,
      head: norm(text(i.title, lang)),
      body: norm(`${id} ${SIM_KEYWORDS[id] ?? ''}`)
    });
  }
  for (const e of EXERCISES)
    docs.push({
      kind: 'exercise',
      title: clip(text(e.question, lang)),
      snippet: clip(text(e.scenario, lang)),
      href: `#assessment/${e.id}`,
      head: norm(text(e.question, lang)),
      body: norm(text(e.scenario, lang))
    });
  return docs;
}

export function search(query: string, lang: Language, limit = 24): Hit[] {
  const base = norm(query)
    .split(' ')
    .filter((t) => t.length > 1 || /^\d$/.test(t));
  if (base.length === 0) return [];
  const groups = base.map((t) => [t, ...expand([t]).filter((x) => x !== t)]);
  const docs = (cache[lang] ??= build(lang));
  const hits: Hit[] = [];
  for (const d of docs) {
    let score = 0;
    let ok = true;
    for (const g of groups) {
      // Each typed word must be found itself or through one of its everyday synonyms (which weigh less).
      let best = 0;
      g.forEach((t, i) => {
        const w = i === 0 ? 1 : 0.4;
        const inHead = (' ' + d.head + ' ').includes(' ' + t);
        const s = d.head === t ? 10 : inHead ? 5 : d.body.includes(t) ? 1.5 : 0;
        best = Math.max(best, s * w);
      });
      if (best === 0) ok = false;
      score += best;
    }
    if (ok) hits.push({ kind: d.kind, title: d.title, snippet: d.snippet, href: d.href, score });
  }
  return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, limit);
}
