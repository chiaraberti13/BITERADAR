import { useState } from 'react';
import type { Language } from '../types';
import { search, type HitKind } from '../content/searchIndex';

const KIND: Record<HitKind, { it: string; en: string }> = {
  guide: { it: 'Guide', en: 'Guides' },
  term: { it: 'Glossario', en: 'Glossary' },
  sim: { it: 'Simulazioni', en: 'Simulations' },
  exercise: { it: 'Verifica', en: 'Assessment' }
};
const ORDER: HitKind[] = ['guide', 'term', 'sim', 'exercise'];

/** Search across guides, glossary, simulations and exercises; everything runs in the browser. */
export function SearchPage({ lang, initial }: { lang: Language; initial?: string | undefined }) {
  const it = lang === 'it';
  const [q, setQ] = useState(initial ?? '');
  const hits = search(q, lang);
  const groups = ORDER.map((k) => ({ k, items: hits.filter((h) => h.kind === k) })).filter((g) => g.items.length > 0);
  return (
    <section className="search-page" aria-labelledby="search-title">
      <h1 id="search-title">{it ? 'Cerca in tutto BiteRadar' : 'Search all of BiteRadar'}</h1>
      <p className="lead">
        {it
          ? 'Guide, glossario, simulazioni ed esercizi. Puoi scrivere con parole tue («truffa», «pacco», «codice») o con la sigla (DMARC, MFA). La ricerca avviene sul tuo dispositivo.'
          : 'Guides, glossary, simulations and exercises. Use your own words (“scam”, “parcel”, “code”) or the acronym (DMARC, MFA). The search runs on your device.'}
      </p>
      <label htmlFor="global-search">{it ? 'Cosa cerchi?' : 'What are you looking for?'}</label>
      <input
        id="global-search"
        type="search"
        value={q}
        maxLength={80}
        autoComplete="off"
        onChange={(e) => setQ(e.target.value)}
      />
      <div role="status" aria-live="polite">
        {q.trim().length > 1 && hits.length === 0 && (
          <p>
            {it
              ? 'Nessun risultato. Prova con una parola più semplice o con il nome del canale (SMS, email, WhatsApp).'
              : 'No results. Try a simpler word or the name of the channel (text, email, WhatsApp).'}
          </p>
        )}
        {q.trim().length > 1 && hits.length > 0 && (
          <p className="soc-note">
            {hits.length} {it ? 'risultati' : 'results'}
          </p>
        )}
      </div>
      {groups.map((g) => (
        <section key={g.k} aria-label={KIND[g.k][lang]}>
          <h2>{KIND[g.k][lang]}</h2>
          <ul className="search-list">
            {g.items.map((h) => (
              <li key={h.href} className="card">
                <a href={h.href}>{h.title}</a>
                <p>{h.snippet}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
