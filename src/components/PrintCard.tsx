import { useState } from 'react';
import type { Language } from '../types';
import { EXERCISES } from '../assessment/catalog';
import { PRACTICE_IDS } from '../content/practice';
import { useStore } from '../store';
import { simText } from '../i18n/simText';
import { PRINT_CARD_TEXT } from '../i18n/ui/printCard';

const PRINT_CARD_QUESTIONS = ['q1', 'q2', 'q3', 'q4', 'q5'] as const;

/**
 * One-page sheet "five questions before you click" (AN-04), laid out to print or save as PDF. The optional
 * personal summary only contains counts worked out from the local progress; nothing is sent anywhere.
 */
export function PrintCard({ lang }: { lang: Language }) {
  const t = simText(PRINT_CARD_TEXT, lang);
  const practice = useStore((s) => s.practice);
  const assessment = useStore((s) => s.assessment);
  const [withSummary, setWithSummary] = useState(false);
  const tried = PRACTICE_IDS.filter((id) => practice[id]);
  const alone = tried.filter((id) => practice[id]?.first === 'appropriate').length;
  const answered = EXERCISES.filter((e) => assessment[e.id]).length;
  return (
    <section className="print-card" aria-labelledby="print-card-title">
      <h1 id="print-card-title">{t('title')}</h1>
      <p>{t('lead')}</p>
      <ol className="print-card-list">
        {PRINT_CARD_QUESTIONS.map((q) => (
          <li key={q}>
            <h2>{t(`${q}-title`)}</h2>
            <p>{t(`${q}-body`)}</p>
          </li>
        ))}
      </ol>
      <p className="print-card-caution">
        <strong>{t('caution')}</strong>
      </p>
      <aside className="print-card-help">
        <h2>{t('already-clicked')}</h2>
        <p>{t('already-clicked-body')}</p>
      </aside>
      {withSummary && (
        <section className="print-card-summary" aria-labelledby="print-card-summary-title">
          <h2 id="print-card-summary-title">{t('summary-title')}</h2>
          {tried.length === 0 && answered === 0 ? (
            <p>{t('summary-empty')}</p>
          ) : (
            <ul>
              <li>
                {t('summary-scenes')}: {tried.length} / {PRACTICE_IDS.length}
              </li>
              <li>
                {t('summary-alone')}: {alone}
              </li>
              <li>
                {t('summary-answers')}: {answered} / {EXERCISES.length}
              </li>
            </ul>
          )}
          <p>
            <small>{t('summary-note')}</small>
          </p>
        </section>
      )}
      <p className="print-card-site">
        <small>{t('site')}</small>
      </p>
      <div className="print-card-actions">
        <label>
          <input type="checkbox" checked={withSummary} onChange={(e) => setWithSummary(e.target.checked)} />{' '}
          {t('include-summary')}
        </label>
        <p>
          <button type="button" className="ds-btn ds-btn-primary" onClick={() => window.print()}>
            {t('print')}
          </button>
        </p>
        <p>
          <small>{t('print-hint')}</small>
        </p>
      </div>
    </section>
  );
}
