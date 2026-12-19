import { useReducer } from 'react';
import type { Language } from '../types';
import { BR007, emailQrDecisionText, emailQrInspect, emailQrScene } from '../sim/br007';
import {
  canCloseEmailQr,
  decisionOfEmailQr,
  initialEmailQr,
  reduceEmailQr,
  reviewEmailQr,
  type EmailQrView
} from '../sim/emailqr';
import { AnalystNotebook, OutcomeCard, PerspectiveSwitch, TermHelp } from './SimParts';
import { QrArt } from './QrArt';
import { SimAbout } from './SimAbout';
import { SimNav } from './SimNav';
import { startVariant } from '../sim/variant';
import { useRecordPractice } from './useRecordPractice';
import './BrowserSim.css';
import { simText } from '../i18n/simText';
import { EMAIL_QR_SIM_TEXT } from '../i18n/sim/emailQrSim';

export default function EmailQrSim({ lang }: { lang: Language }) {
  const t = simText(EMAIL_QR_SIM_TEXT, lang);
  const [s, dispatch] = useReducer(reduceEmailQr, undefined, () => initialEmailQr('citizen', startVariant('br-007')));
  const analyst = s.mode === 'analyst';
  const locked = !!s.ending;
  const closable = canCloseEmailQr(s);
  const decision = decisionOfEmailQr(s);
  const scene = emailQrScene(s.variant);
  useRecordPractice(
    'br-007',
    decision ? emailQrDecisionText(s.variant, decision).tone : undefined,
    decision,
    s.variant
  );
  const views: { id: EmailQrView; label: string }[] = [
    { id: 'mail', label: t('mail') },
    { id: 'phone', label: t('work-phone') },
    { id: 'intranet', label: t('it-intranet') }
  ];
  return (
    <section className="mailmock phonesim" aria-labelledby="eqr-title">
      <p className="mm-ribbon" aria-hidden="true">
        {t('simulation')} · {BR007.id}
      </p>
      <h1 id="eqr-title">{t('an-email-with-a-qr-code')}</h1>
      <p>{t('a-fake-scene-with-an-invented')}</p>
      <TermHelp lang={lang} ids={['quishing', 'display-name']} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>{analyst ? BR007.analystNote[lang] : t('in-the-scene-you-are-an')}</p>

      <div className="bw ds-theme-day" role="group" aria-label={t('simulated-scene')}>
        <div className="bw-bar" role="group" aria-label={t('tools')}>
          <strong>{BR007.company}</strong>
          {views.map((v) => (
            <button
              key={v.id}
              type="button"
              className="ds-btn ds-btn--sm"
              aria-pressed={s.view === v.id}
              disabled={locked}
              onClick={() => dispatch({ type: 'go', view: v.id })}
            >
              {v.label}
            </button>
          ))}
        </div>
        <div className="bw-page">
          {s.view === 'mail' && (
            <>
              <h2>{scene.subject[lang]}</h2>
              <p>
                <strong>{scene.senderName}</strong> <small>({t('sender')})</small>
              </p>
              <p>{scene.body[lang]}</p>
              <figure className="eqr-figure">
                <QrArt className="mm-qr" />
                <figcaption>
                  <small>{BR007.qrCaption[lang]}</small>
                </figcaption>
              </figure>
              <p>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'inspect-sender' })}
                >
                  {t('sender-details')}
                </button>{' '}
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'inspect-qr' })}
                >
                  {t('examine-the-code')}
                </button>
              </p>
              {s.evidence.includes('sender') && <p role="status">{scene.sender[lang]}</p>}
              {s.evidence.includes('qr') && <p role="status">{scene.qr[lang]}</p>}
              <p>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!closable}
                  onClick={() => dispatch({ type: 'report' })}
                >
                  {t('report-phishing')}
                </button>{' '}
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!closable}
                  onClick={() => dispatch({ type: 'delete' })}
                >
                  {t('delete-the-email')}
                </button>
              </p>
            </>
          )}
          {s.view === 'phone' && (
            <>
              <h2>{t('phone-qr-reader')}</h2>
              {!s.scanned && (
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'scan' })}
                >
                  {t('point-at-the-code-on-the')}
                </button>
              )}
              {s.scanned && (
                <div role="dialog" aria-label={t('address-preview')} className="bw-pop">
                  <p>{scene.preview[lang]}</p>
                  {analyst && (
                    <p>
                      <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'lookup' })}>
                        {t('domain-age')}
                      </button>
                      {s.evidence.includes('age') && <span role="status"> {scene.age[lang]}</span>}
                    </p>
                  )}
                  <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'open-link' })}>
                    {t('open-the-link')}
                  </button>{' '}
                  <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'cancel' })}>
                    {t('cancel')}
                  </button>
                </div>
              )}
            </>
          )}
          {s.view === 'intranet' && (
            <>
              <h2>
                {t('it-intranet')} <small>({BR007.officialHost})</small>
              </h2>
              <p>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'read-notice' })}
                >
                  {t('read-the-it-notices')}
                </button>
              </p>
              {s.evidence.includes('intranet') && <p role="status">{scene.intranet[lang]}</p>}
              <button
                type="button"
                className="ds-btn ds-btn-primary"
                disabled={!closable}
                onClick={() => dispatch({ type: 'open-official' })}
              >
                {t('check-the-verification-on-the-official')}
              </button>
            </>
          )}
        </div>
      </div>

      {(analyst || s.evidence.length > 0) && (
        <AnalystNotebook
          key={s.mode}
          analyst={analyst}
          lang={lang}
          evidence={s.evidence}
          inspect={emailQrInspect(s.variant)}
          hypothesis={s.hypothesis}
          confidence={s.confidence}
          ended={locked}
          onHypothesis={(hypothesis, confidence) => dispatch({ type: 'hypothesize', hypothesis, confidence })}
        />
      )}
      {decision && (
        <OutcomeCard
          lang={lang}
          simId="br-007"
          variant={s.variant}
          decision={emailQrDecisionText(s.variant, decision)}
          concepts={BR007.concepts}
          terms={['quishing', 'phishing', 'lookalike-domain', 'spf']}
          review={reviewEmailQr(s)}
          independentLabel={{
            yes: [
              'Hai confrontato il messaggio con la regola ufficiale dell’IT.',
              'You compared the message with the official IT rule.'
            ],
            no: [
              'Manca il confronto con la regola ufficiale dell’IT.',
              'The comparison with the official IT rule is missing.'
            ]
          }}
          onRetry={() => dispatch({ type: 'retry' })}
        />
      )}
      <SimAbout lang={lang} tools={BR007.tools[lang]} />
      <SimNav current="br-007" lang={lang} />
    </section>
  );
}
