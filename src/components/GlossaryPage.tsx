import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { LEARNING_TEXT } from '../i18n/ui/learning';
import { simText } from '../i18n/simText';
import type { Language } from '../types';
import { GLOSSARY_TERMS } from '../content/glossaryTerms';
import { isDeepDive, DEEP_DIVE_LABEL } from '../content/deepDive';
import guides from '../content/guides.json';
import { SearchIcon, CloseIcon } from './icons';

/** Highlights every case-insensitive occurrence of the query inside the text. */
function Highlight({ text, query }: { text: string; query: string }) {
  const needle = query.trim();
  if (!needle) return <>{text}</>;
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'ig'));
  return (
    <>
      {parts.map((part, index) =>
        part && part.toLowerCase() === needle.toLowerCase() ? (
          <mark key={index} className="gl-mark">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  );
}

type Level = 'base' | 'intermediate' | 'advanced';
const guideList = guides as { slug: string; level: Level; title: Record<Language, string> }[];
const titles = new Map(guideList.map((g) => [g.slug, g.title]));
const levelOf = new Map(guideList.map((g) => [g.slug, g.level]));
const termIndex = new Map(GLOSSARY_TERMS.map((e) => [e.id, e]));
const LEVELS: Level[] = ['base', 'intermediate', 'advanced'];
const levelName: Record<Level, { it: string; en: string }> = {
  base: { it: 'Base', en: 'Basic' },
  intermediate: { it: 'Intermedio', en: 'Intermediate' },
  advanced: { it: 'Avanzato', en: 'Advanced' }
};

export function GlossaryPage({ lang, term }: { lang: Language; term?: string }) {
  return <GlossaryExplorer key={term ?? 'all'} lang={lang} term={term} />;
}

function GlossaryExplorer({ lang, term }: { lang: Language; term?: string }) {
  const it = lang === 'it';
  const t = simText(LEARNING_TEXT, lang);
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<Level | null>(null);
  const hasFilters = query.trim().length > 0 || level !== null;
  useEffect(() => {
    if (term) {
      const entry = document.getElementById('term-' + term);
      entry?.scrollIntoView({ block: 'center' });
      entry?.focus({ preventScroll: true });
    }
  }, [term]);
  const entries = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter(
      (entry) =>
        (!level || (entry.level ?? levelOf.get(entry.guide)) === level) &&
        (!needle ||
          (entry.term + ' ' + (entry.name ?? '') + ' ' + entry.definition[lang]).toLowerCase().includes(needle))
    )
      .slice()
      .sort((a, b) => a.term.localeCompare(b.term, lang));
  }, [lang, query, level]);
  const count = entries.length;
  const groups = useMemo(() => {
    const map = new Map<string, typeof entries>();
    for (const entry of entries) {
      const first = entry.term
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .charAt(0)
        .toUpperCase();
      const letter = /[A-Z]/.test(first) ? first : '#';
      map.set(letter, [...(map.get(letter) ?? []), entry]);
    }
    return map;
  }, [entries]);
  const jump = (letter: string) => {
    const heading = document.getElementById('gl-letter-' + letter);
    heading?.scrollIntoView({ block: 'start' });
    heading?.focus({ preventScroll: true });
  };
  return (
    <>
      <header className="intro">
        <h1>{it ? 'Glossario' : 'Glossary'}</h1>
        <p className="lead">
          {it
            ? 'Minacce digitali, tecniche di inganno e strumenti di analisi in ordine alfabetico: cosa significano, come si distinguono e cosa non dimostrano.'
            : 'Digital threats, deception techniques and analysis tools in alphabetical order: what they mean, how they differ and what they do not prove.'}
        </p>
      </header>
      <section className="card">
        <label htmlFor={inputId}>{it ? 'Cerca un termine' : 'Search a term'}</label>
        <div className={'ds-search' + (query ? ' gl-search--clearable' : '')}>
          <SearchIcon aria-hidden="true" />
          <input
            id={inputId}
            ref={inputRef}
            type="text"
            className="ds-input"
            value={query}
            placeholder={it ? 'Es. phishing, SPF, smishing' : 'E.g. phishing, SPF, smishing'}
            maxLength={80}
            autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button
              type="button"
              className="gl-search-clear"
              aria-label={it ? 'Cancella la ricerca' : 'Clear the search'}
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
            >
              <CloseIcon aria-hidden="true" />
            </button>
          )}
        </div>
        <div role="group" aria-label={it ? 'Livello' : 'Level'} className="gl-filters">
          <button
            type="button"
            className="ds-btn ds-btn--sm"
            aria-pressed={level === null}
            onClick={() => setLevel(null)}
          >
            {it ? 'Tutti' : 'All'}
          </button>
          {LEVELS.map((l) => (
            <button
              key={l}
              type="button"
              className="ds-btn ds-btn--sm"
              aria-pressed={level === l}
              onClick={() => setLevel(l)}
            >
              {levelName[l][lang]}
            </button>
          ))}
        </div>
        <div className="gl-status">
          <p role="status">
            {it
              ? `${count} di ${GLOSSARY_TERMS.length} ${GLOSSARY_TERMS.length === 1 ? 'termine' : 'termini'}`
              : `${count} of ${GLOSSARY_TERMS.length} ${GLOSSARY_TERMS.length === 1 ? 'term' : 'terms'}`}
          </p>
          {hasFilters && (
            <button
              type="button"
              className="ds-btn ds-btn--sm"
              onClick={() => {
                setQuery('');
                setLevel(null);
                inputRef.current?.focus();
              }}
            >
              {it ? 'Azzera filtri' : 'Reset filters'}
            </button>
          )}
        </div>
        {!query.trim() && level === null && !term && (
          <details className="gl-compare">
            <summary>{t('compare-concepts')}</summary>
            <p>{t('compare-hint')}</p>
            <div className="gl-compare-grid">
              {['spf', 'dkim', 'dmarc'].map((id) => {
                const entry = termIndex.get(id);
                return (
                  entry && (
                    <div key={id} className="gl-compare-card">
                      <a href={'#glossary/' + id}>
                        <strong>{entry.term}</strong>
                      </a>
                      <p>{entry.definition[lang]}</p>
                    </div>
                  )
                );
              })}
            </div>
          </details>
        )}
        {count > 0 && (
          <nav className="gl-alpha" aria-label={it ? 'Vai alla lettera' : 'Jump to letter'}>
            {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((letter) =>
              groups.has(letter) ? (
                <button key={letter} type="button" className="ds-btn ds-btn--sm" onClick={() => jump(letter)}>
                  {letter}
                </button>
              ) : (
                <span key={letter} className="gl-alpha-off" aria-hidden="true">
                  {letter}
                </span>
              )
            )}
          </nav>
        )}
        {count === 0 ? (
          <p>{it ? 'Nessun termine corrisponde alla ricerca.' : 'No term matches the search.'}</p>
        ) : (
          [...groups].map(([letter, items]) => (
            <section key={letter} aria-labelledby={'gl-letter-' + letter}>
              <h2 id={'gl-letter-' + letter} tabIndex={-1} className="gl-letter">
                {letter}
              </h2>
              <dl className="glossary-list">
                {items.map((entry) => (
                  <div
                    key={entry.id}
                    id={'term-' + entry.id}
                    tabIndex={-1}
                    aria-current={term === entry.id ? 'true' : undefined}
                  >
                    <dt>
                      <strong>
                        <Highlight text={entry.term} query={query} />
                      </strong>
                      {entry.name ? (
                        <span>
                          {' '}
                          — <Highlight text={entry.name} query={query} />
                        </span>
                      ) : null}{' '}
                      <small>({levelName[entry.level ?? levelOf.get(entry.guide) ?? 'base'][lang]})</small>
                      {isDeepDive(entry.guide) ? (
                        <>
                          {' '}
                          <span className="ds-badge" data-kind="violet">
                            {DEEP_DIVE_LABEL[lang]}
                          </span>
                        </>
                      ) : null}
                    </dt>
                    <dd>
                      {entry.plain ? (
                        <>
                          <span className="gl-plain">
                            <Highlight text={entry.plain[lang]} query={query} />
                          </span>{' '}
                          <span className="gl-extra">
                            <em>{it ? 'In termini tecnici' : 'In technical terms'}:</em>{' '}
                            <Highlight text={entry.definition[lang]} query={query} />
                          </span>
                          {entry.example ? (
                            <span className="gl-extra">
                              <em>{it ? 'Un esempio' : 'An example'}:</em> {entry.example[lang]}
                            </span>
                          ) : null}
                        </>
                      ) : (
                        <>
                          <Highlight text={entry.definition[lang]} query={query} />{' '}
                        </>
                      )}
                      {entry.differs ? (
                        <span className="gl-extra">
                          <em>{it ? 'Da non confondere' : 'Do not confuse'}:</em> {entry.differs[lang]}
                        </span>
                      ) : null}
                      {entry.related?.length ? (
                        <span className="gl-extra">
                          <em>{it ? 'Vedi anche' : 'See also'}:</em>{' '}
                          {entry.related.map((id, i) => (
                            <span key={id}>
                              {i > 0 ? ', ' : ''}
                              <a href={'#glossary/' + id}>{termIndex.get(id)?.term ?? id}</a>
                            </span>
                          ))}
                        </span>
                      ) : null}
                      <span className="gl-extra">
                        <a href={'#guide/' + entry.guide}>
                          {it ? 'Guida' : 'Guide'}: {titles.get(entry.guide)?.[lang] ?? entry.guide}
                        </a>
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))
        )}
        {count > 0 && (
          <p className="gl-footer">
            {GLOSSARY_TERMS.length} {it ? 'termini' : 'terms'} · IT/EN
          </p>
        )}
      </section>
    </>
  );
}
