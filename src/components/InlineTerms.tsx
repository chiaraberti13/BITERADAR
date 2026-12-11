import { useId, useState } from 'react';
import type { Language } from '../types';
import { GLOSSARY_TERMS } from '../content/glossaryTerms';
import { splitTerms } from '../content/inlineTerms';
import { simText } from '../i18n/simText';
import { INLINE_TERMS_TEXT } from '../i18n/ui/inlineTerms';

/**
 * Scene text with the known technical words made explainable on the spot (AN-30). Each word is a real button
 * (keyboard and screen reader friendly) that opens a short note under the text; Escape closes it. The note
 * says what the word is; it never says what to decide.
 */
export function InlineTerms({ lang, text }: { lang: Language; text: string }) {
  const t = simText(INLINE_TERMS_TEXT, lang);
  const base = useId();
  const [open, setOpen] = useState<string | null>(null);
  const pieces = splitTerms(text, lang);
  if (pieces.every((p) => !p.id)) return <>{text}</>;
  const entry = open ? GLOSSARY_TERMS.find((g) => g.id === open) : undefined;
  return (
    <>
      {pieces.map((p, i) =>
        p.id ? (
          <button
            key={i}
            type="button"
            className="inline-term"
            aria-expanded={open === p.id}
            aria-controls={`${base}-${p.id}`}
            onClick={() => setOpen(open === p.id ? null : p.id!)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpen(null);
            }}
          >
            {p.text}
          </button>
        ) : (
          <span key={i}>{p.text}</span>
        )
      )}
      {entry && (
        <span className="inline-term-note" id={`${base}-${entry.id}`} role="note">
          <strong>{entry.term}</strong>: {(entry.plain ?? entry.definition)[lang]}{' '}
          <a href={'#glossary/' + entry.id}>{t('open-in-the-glossary')}</a>{' '}
          <button type="button" className="inline-term-close" onClick={() => setOpen(null)}>
            {t('close-explanation')}
          </button>
        </span>
      )}
    </>
  );
}
