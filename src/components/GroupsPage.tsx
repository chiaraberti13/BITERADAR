import type { Language } from '../types';
import { GUIDE_TITLES } from '../content/guideTitles';
import { PRACTICE_INFO, type PracticeId } from '../content/practice';
import { simText } from '../i18n/simText';
import { GROUPS_TEXT } from '../i18n/ui/groupsPage';

interface Plan {
  id: 'family' | 'school' | 'office';
  minutes: number;
  scenes: PracticeId[];
  guides: string[];
  /** Closing check of a role path, when one fits the audience. */
  path?: string;
}

const PLANS: Plan[] = [
  {
    id: 'family',
    minutes: 30,
    scenes: ['br-005', 'br-010', 'br-001'],
    guides: ['protecting-family-and-colleagues', 'whatsapp-and-messaging-app-scams'],
    path: 'family'
  },
  {
    id: 'school',
    minutes: 45,
    scenes: ['br-005', 'br-008', 'br-011'],
    guides: ['blackmail-money-mules-and-identity-theft', 'social-media-and-marketplace-scams']
  },
  {
    id: 'office',
    minutes: 45,
    scenes: ['br-012', 'br-016', 'br-007'],
    guides: ['delivery-bank-and-authority-messages', 'incident-reporting'],
    path: 'work'
  }
];

/** "For schools, families and small businesses" (AN-03): ready sessions that use what the app already offers. */
export function GroupsPage({ lang }: { lang: Language }) {
  const t = simText(GROUPS_TEXT, lang);
  return (
    <section className="groups-page" aria-labelledby="groups-title">
      <h1 id="groups-title">{t('title')}</h1>
      <p>{t('lead')}</p>

      <h2>{t('how-title')}</h2>
      <ul>
        <li>{t('how-1')}</li>
        <li>{t('how-2')}</li>
        <li>{t('how-3')}</li>
        <li>{t('how-4')}</li>
      </ul>

      <h2>{t('plans-title')}</h2>
      {PLANS.map((p) => (
        <section key={p.id} className="card groups-plan" aria-labelledby={`plan-${p.id}`}>
          <h3 id={`plan-${p.id}`}>
            {t(`${p.id}-name`)} · {p.minutes} {t('plan-minutes')}
          </h3>
          <p>{t(`${p.id}-who`)}</p>
          <p>{t(`${p.id}-talk`)}</p>
          <h4>{t('plan-scenes')}</h4>
          <ol>
            {p.scenes.map((s) => (
              <li key={s}>
                <a href={PRACTICE_INFO[s].href}>{PRACTICE_INFO[s].title[lang]}</a>
              </li>
            ))}
          </ol>
          <h4>{t('plan-guides')}</h4>
          <ul>
            {p.guides.map((g) => (
              <li key={g}>
                <a href={`#guide/${g}`}>{GUIDE_TITLES[g]![lang]}</a>
              </li>
            ))}
            {p.path && (
              <li>
                <a href={`#assessment/path-${p.path}`}>{t('plan-check')}</a>
              </li>
            )}
          </ul>
          <p>
            <strong>{t('plan-rule')}:</strong> {t(`${p.id}-rule`)}
          </p>
        </section>
      ))}

      <h2>{t('material-title')}</h2>
      <ul>
        <li>
          <a href="#card">{t('material-card')}</a>
        </li>
        <li>
          <a href={`${import.meta.env.BASE_URL}awareness-kit.md`} download>
            {t('material-kit')}
          </a>
        </li>
        <li>
          <a href="#guide/i-clicked-what-now">{t('material-help')}</a>
        </li>
        <li>
          <a href="#overview">{t('material-paths')}</a>
        </li>
      </ul>
      <p>
        <small>{t('limits')}</small>
      </p>
    </section>
  );
}
