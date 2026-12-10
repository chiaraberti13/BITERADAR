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

export default function EmailQrSim({ lang }: { lang: Language }) {
  const x = (it: string, en: string) => (lang === 'it' ? it : en);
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
    { id: 'mail', label: x('Posta', 'Mail') },
    { id: 'phone', label: x('Telefono aziendale', 'Work phone') },
    { id: 'intranet', label: x('Intranet IT', 'IT intranet') }
  ];
  return (
    <section className="mailmock phonesim" aria-labelledby="eqr-title">
      <p className="mm-ribbon" aria-hidden="true">
        {x('Simulazione', 'Simulation')} · {BR007.id}
      </p>
      <h1 id="eqr-title">{x('Un’email con un codice QR', 'An email with a QR code')}</h1>
      <p>
        {x(
          'Una scena finta con azienda, mittenti e domini inventati: nessun codice viene letto davvero e nessun collegamento si apre.',
          'A fake scene with an invented company, senders and domains: no code is really read and no link opens.'
        )}
      </p>
      <TermHelp lang={lang} ids={['quishing', 'display-name']} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>
        {analyst
          ? BR007.analystNote[lang]
          : x(
              'Nella scena: sei un dipendente, è mattina e hai un’email che sembra dell’IT, con un codice QR.',
              'In the scene: you are an employee, it is morning and you have an email that looks like it is from IT, with a QR code.'
            )}
      </p>

      <div className="bw ds-theme-day" role="group" aria-label={x('Scena simulata', 'Simulated scene')}>
        <div className="bw-bar" role="group" aria-label={x('Strumenti', 'Tools')}>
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
                <strong>{scene.senderName}</strong> <small>({x('mittente', 'sender')})</small>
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
                  {x('Dettagli del mittente', 'Sender details')}
                </button>{' '}
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'inspect-qr' })}
                >
                  {x('Esamina il codice', 'Examine the code')}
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
                  {x('Segnala phishing', 'Report phishing')}
                </button>{' '}
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!closable}
                  onClick={() => dispatch({ type: 'delete' })}
                >
                  {x('Elimina l’email', 'Delete the email')}
                </button>
              </p>
            </>
          )}
          {s.view === 'phone' && (
            <>
              <h2>{x('Lettore QR del telefono', 'Phone QR reader')}</h2>
              {!s.scanned && (
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'scan' })}
                >
                  {x('Inquadra il codice dello schermo', 'Point at the code on the screen')}
                </button>
              )}
              {s.scanned && (
                <div role="dialog" aria-label={x('Anteprima dell’indirizzo', 'Address preview')} className="bw-pop">
                  <p>{scene.preview[lang]}</p>
                  {analyst && (
                    <p>
                      <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'lookup' })}>
                        {x('Età dominio', 'Domain age')}
                      </button>
                      {s.evidence.includes('age') && <span role="status"> {scene.age[lang]}</span>}
                    </p>
                  )}
                  <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'open-link' })}>
                    {x('Apri il collegamento', 'Open the link')}
                  </button>{' '}
                  <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'cancel' })}>
                    {x('Annulla', 'Cancel')}
                  </button>
                </div>
              )}
            </>
          )}
          {s.view === 'intranet' && (
            <>
              <h2>
                {x('Intranet IT', 'IT intranet')} <small>({BR007.officialHost})</small>
              </h2>
              <p>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'read-notice' })}
                >
                  {x('Leggi gli avvisi dell’IT', 'Read the IT notices')}
                </button>
              </p>
              {s.evidence.includes('intranet') && <p role="status">{scene.intranet[lang]}</p>}
              <button
                type="button"
                className="ds-btn ds-btn-primary"
                disabled={!closable}
                onClick={() => dispatch({ type: 'open-official' })}
              >
                {x('Controlla la verifica dal portale ufficiale', 'Check the verification on the official portal')}
              </button>
            </>
          )}
        </div>
      </div>

      {analyst && (
        <AnalystNotebook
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
