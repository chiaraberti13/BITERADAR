import type { Language } from '../types';
import { SECTION_HASH } from '../navigation';
import { Autonomy } from './Autonomy';
import { Patterns } from './Patterns';
import { useStore } from '../store';
import { HelpNow } from './HelpNow';
import { Paths } from './Paths';
import { Skills } from './Skills';
import { NextUp } from './NextUp';
import { BookIcon, CompassIcon, SearchIcon, ArrowRightIcon, SmartphoneIcon } from './icons';
import { simText } from '../i18n/simText';
import { OVERVIEW_TEXT } from '../i18n/ui/overview';

export function Overview({ lang }: { lang: Language }) {
  const t = simText(OVERVIEW_TEXT, lang);
  // A first visit shows the doors and the paths only; the progress panels appear once something was tried.
  const started = useStore((st) => Object.keys(st.practice).length + Object.keys(st.assessment).length > 0);
  const doors = [
    { href: '#hub', icon: <SmartphoneIcon className="door-icon" />, k: 'door-learn' as const },
    { href: '#guide/message-scam-field-guide', icon: <BookIcon className="door-icon" />, k: 'door-suspect' as const },
    { href: '#analyzer', icon: <SearchIcon className="door-icon" />, k: 'door-tech' as const }
  ];
  const cards = [
    { section: 'guide', k: 'card-guide' },
    { section: 'tools', k: 'card-tools' },
    { section: 'simulations', k: 'card-sim' },
    { section: 'glossary', k: 'card-glossary' },
    { section: 'assessment', k: 'card-assessment' }
  ] as const;
  return (
    <>
      <header className="hero">
        <div className="hero-copy">
          <p className="eyebrow">{t('eyebrow')}</p>
          <h1>{t('h1')}</h1>
          <p className="lead">{t('lead')}</p>
          <div className="actions">
            <a className="ds-btn ds-btn-primary" href="#sim/br-001">
              {t('cta-try')} <ArrowRightIcon className="icon" />
            </a>
            <a className="ds-btn" href="#guide/what-is-phishing">
              {t('cta-read')}
            </a>
          </div>
        </div>
        <figure className="hero-sample" aria-label={t('sample-label')}>
          <figcaption>{t('sample-label')}</figcaption>
          <div className="hero-sms">
            <strong>{t('sample-sender')}</strong>
            <span>{t('sample-text')}</span>
          </div>
          <p className="hero-question">{t('sample-question')}</p>
          <ul className="hero-asks">
            {(['who', 'what', 'hurry'] as const).map((question) => (
              <li key={question}>
                <details>
                  <summary>{t(`ask-${question}`)}</summary>
                  <p>{t(`answer-${question}`)}</p>
                </details>
              </li>
            ))}
          </ul>
          <p className="hero-note">{t('sample-note')}</p>
        </figure>
      </header>
      <section className="card start-path" aria-labelledby="overview-start">
        <div className="start-head">
          <div>
            <p className="eyebrow">{t('start-eyebrow')}</p>
            <h2 id="overview-start">{t('start-title')}</h2>
            <p>{t('start-lead')}</p>
          </div>
          <a className="ds-btn ds-btn-primary" href={SECTION_HASH.guide}>
            {t('start-cta')}
          </a>
        </div>
        <ol className="start-steps">
          {(
            [
              { n: 1, name: t('start-1-name'), body: t('start-1-body'), cta: t('start-1-cta'), href: '#hub' },
              { n: 2, name: t('start-2-name'), body: t('start-2-body'), cta: t('start-2-cta'), href: '#guide/message-scam-field-guide' },
              { n: 3, name: t('start-3-name'), body: t('start-3-body'), cta: t('start-3-cta'), href: SECTION_HASH.assessment }
            ]
          ).map((step) => (
            <li key={step.n} className="start-step">
              <span className="start-step-k">
                {t('start-word')} {step.n} · {step.name}
              </span>
              <span className="start-step-b">{step.body}</span>
              <a className="start-step-link" href={step.href}>
                {step.cta} <ArrowRightIcon className="icon" />
              </a>
            </li>
          ))}
        </ol>
        <p className="start-note">{t('start-note')}</p>
      </section>
      <section aria-labelledby="overview-doors" className="doors-section">
        <h2 id="overview-doors">{t('doors-title')}</h2>
        <ul className="door-list">
          {doors.map((d) => (
            <li key={d.k}>
              <a className="door" href={d.href}>
                {d.icon}
                <span className="door-title">{t(`${d.k}-title`)}</span>
                <span className="door-body">{t(`${d.k}-body`)}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <HelpNow lang={lang} />
      <Paths lang={lang} />
      {started && (
        <>
          <Autonomy lang={lang} />
          <Patterns lang={lang} />
          <NextUp lang={lang} />
          <Skills lang={lang} />
        </>
      )}
      <section aria-labelledby="overview-explore">
        <div className="ds-section-head">
          <h2 id="overview-explore" className="section-title">
            <CompassIcon className="icon" /> {t('explore-title')}
          </h2>
          <a className="explore-search" href="#search">
            {t('search-link')}
          </a>
        </div>
        <ol className="guide-list explore-list">
          {cards.map((card) => (
            <li key={card.section}>
              <a className="card guide-card" href={SECTION_HASH[card.section]}>
                <span className="guide-card-title">{t(`${card.k}-title`)}</span>
                <span className="guide-goal">{t(`${card.k}-body`)}</span>
              </a>
            </li>
          ))}
        </ol>
      </section>
      <p>
        {t('groups-lead')}
        <a href="#groups">{t('groups-link')}</a>
      </p>
    </>
  );
}
