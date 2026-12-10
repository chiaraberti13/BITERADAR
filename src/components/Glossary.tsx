import type { Language } from '../types';
import { simText } from '../i18n/simText';
import { SHELL_TEXT } from '../i18n/ui/shell';
import { GLOSSARY_TERMS } from '../content/glossaryTerms';

const core = GLOSSARY_TERMS.filter((entry) => entry.core);

export function Glossary({ lang }: { lang: Language }) {
  return (
    <div className="glossary" aria-label={simText(SHELL_TEXT, lang)('glossary')}>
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
