import type { Language } from '../types';
import { PRACTICE_INFO } from '../content/practice';
import { recurringPatterns } from '../sim/patterns';
import { useStore } from '../store';
import { simText } from '../i18n/simText';
import { PATTERNS_TEXT } from '../i18n/ui/patterns';

/** Recurring slips worked out from the local outcome counters (AN-10): counts and plain advice, no verdicts. */
export function Patterns({ lang }: { lang: Language }) {
  const t = simText(PATTERNS_TEXT, lang);
  const practice = useStore((s) => s.practice);
  const rows = recurringPatterns(practice);
  if (rows.length === 0) return null;
  return (
    <section className="card" aria-labelledby="overview-patterns">
      <h2 id="overview-patterns">{t('title')}</h2>
      <p>{t('lead')}</p>
      <ul className="patterns-list">
        {rows.map((r) => (
          <li key={r.cls}>
            <strong>
              {t(`${r.cls}-title`)} · {r.count} {t('times')}
            </strong>
            <br />
            {t(`${r.cls}-body`)}
            <br />
            <small>
              {t('where')}:{' '}
              {r.sims.map((id, i) => (
                <span key={id}>
                  {i > 0 ? ', ' : ''}
                  <a href={PRACTICE_INFO[id].href}>{PRACTICE_INFO[id].title[lang]}</a>
                </span>
              ))}
            </small>
          </li>
        ))}
      </ul>
    </section>
  );
}
