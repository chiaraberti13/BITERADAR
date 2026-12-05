import type { Language } from '../types';
import { GLOSSARY_TERMS } from '../content/glossaryTerms';

const core = GLOSSARY_TERMS.filter((entry) => entry.core);

export function Glossary({ lang }: { lang: Language }) {
  return (
    <div className="glossary" aria-label={lang === 'it' ? 'Glossario' : 'Glossary'}>
      {core.map((entry) => (
        <span className="term" key={entry.id}>
          <button aria-describedby={'meaning-' + entry.term} type="button">
            {entry.term}
          </button>
          <span role="tooltip" id={'meaning-' + entry.term}>
            <strong>{entry.name}</strong>
            <br />
            {entry.definition[lang]}
          </span>
        </span>
      ))}
    </div>
  );
}
