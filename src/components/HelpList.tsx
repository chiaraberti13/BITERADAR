import type { HelpItem } from '../content/onboarding';
import type { Language } from '../types';

export function HelpList({ items, lang, label }: { items: HelpItem[]; lang: Language; label: string }) {
  return (
    <dl className="help-list" aria-label={label}>
      {items.map((item) => {
        const term = typeof item.term === 'string' ? item.term : item.term[lang];
        return (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{item.def[lang]}</dd>
          </div>
        );
      })}
    </dl>
  );
}
