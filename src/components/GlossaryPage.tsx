import { useId, useMemo, useState } from 'react';
import type { Language } from '../types';
import { GLOSSARY_TERMS } from '../content/glossaryTerms';
import guides from '../content/guides.json';

const titles = new Map((guides as { slug: string; title: Record<Language, string> }[]).map((g) => [g.slug, g.title]));

export function GlossaryPage({ lang }: { lang: Language }) {
  const it = lang === 'it';
  const inputId = useId();
  const [query, setQuery] = useState('');
  const entries = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter(
      (entry) =>
        !needle || (entry.term + ' ' + (entry.name ?? '') + ' ' + entry.definition[lang]).toLowerCase().includes(needle)
    )
      .slice()
      .sort((a, b) => a.term.localeCompare(b.term, lang));
  }, [lang, query]);
  const count = entries.length;
  return (
    <>
      <header className="intro">
        <h1>{it ? 'Glossario' : 'Glossary'}</h1>
        <p className="lead">
          {it
            ? 'Termini di email security in ordine alfabetico, con cosa dicono e cosa non dimostrano.'
            : 'Email security terms in alphabetical order, with what they say and what they do not prove.'}
        </p>
      </header>
      <section className="card">
        <label htmlFor={inputId}>{it ? 'Cerca un termine' : 'Search a term'}</label>
        <input
          id={inputId}
          type="search"
          value={query}
          maxLength={80}
          autoComplete="off"
          onChange={(event) => setQuery(event.target.value)}
        />
        <p role="status">
          {it ? `${count} ${count === 1 ? 'termine' : 'termini'}` : `${count} ${count === 1 ? 'term' : 'terms'}`}
        </p>
        {count === 0 ? (
          <p>{it ? 'Nessun termine corrisponde alla ricerca.' : 'No term matches the search.'}</p>
        ) : (
          <dl className="glossary-list">
            {entries.map((entry) => (
              <div key={entry.id} id={'term-' + entry.id}>
                <dt>
                  <strong>{entry.term}</strong>
                  {entry.name ? <span> — {entry.name}</span> : null}
                </dt>
                <dd>
                  {entry.definition[lang]}{' '}
                  <a href={'#guide/' + entry.guide}>
                    {it ? 'Guida' : 'Guide'}: {titles.get(entry.guide)?.[lang] ?? entry.guide}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </section>
    </>
  );
}
