import { useReducer } from 'react';
import type { Language } from '../types';
import { BR007 } from '../sim/br007';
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
import { SimNav } from './SimNav';
import { useRecordPractice } from './useRecordPractice';
import './BrowserSim.css';

export default function EmailQrSim({ lang }: { lang: Language }) {
  const x = (it: string, en: string) => (lang === 'it' ? it : en);
  const [s, dispatch] = useReducer(reduceEmailQr, undefined, () => initialEmailQr());
  const analyst = s.mode === 'analyst';
  const locked = !!s.ending;
  const closable = canCloseEmailQr(s);
  const decision = decisionOfEmailQr(s);
  useRecordPractice('br-007', decision ? BR007.decisions[decision].tone : undefined, decision);
  const views: { id: EmailQrView; label: string }[] = [
    { id: 'mail', label: x('Posta', 'Mail') },
    { id: 'phone', label: x('Telefono aziendale', 'Work phone') },
    { id: 'intranet', label: x('Intranet IT', 'IT intranet') }
  ];
  return (
    <section className="mailmock phonesim" aria-labelledby="eqr-title">
      <p className="mm-ribbon" aria-hidden="true">
        {x('Simulazione', 'Simulation')}
      </p>
      <h1 id="eqr-title">
        {x('QR in un’email · quishing', 'QR in an email · quishing')} · {BR007.id}
      </h1>
      <p>
        {x(
          'Una scena finta con azienda, mittenti e domini inventati: nessun codice viene letto davvero e nessun collegamento si apre. Strumenti imitati: ',
          'A fake scene with an invented company, senders and domains: no code is really read and no link opens. Tools imitated: '
        )}
        {BR007.tools[lang]}
      </p>
      <SimNav current="br-007" lang={lang} />
      <TermHelp lang={lang} ids={['quishing', 'display-name']} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>
        {analyst
          ? BR007.analystNote[lang]
          : x(
              'Modalità cittadino: sei un dipendente, è mattina e hai un’email dell’IT con un codice QR e una scadenza oggi.',
              'Citizen mode: you are an employee, it is morning and you have an email from IT with a QR code and a deadline today.'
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
              <h2>{BR007.subject[lang]}</h2>
              <p>
                <strong>{BR007.senderName}</strong> <small>({x('mittente', 'sender')})</small>
              </p>
              <p>{BR007.body[lang]}</p>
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
              {s.evidence.includes('sender') && <p role="status">{BR007.sender[lang]}</p>}
              {s.evidence.includes('qr') && <p role="status">{BR007.qr[lang]}</p>}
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
                  <p>{BR007.preview[lang]}</p>
                  {analyst && (
                    <p>
                      <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'lookup' })}>
                        {x('Età dominio', 'Domain age')}
                      </button>
                      {s.evidence.includes('age') && <span role="status"> {BR007.age[lang]}</span>}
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
              {s.evidence.includes('intranet') && <p role="status">{BR007.intranet[lang]}</p>}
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
          inspect={BR007.inspect}
          hypothesis={s.hypothesis}
          confidence={s.confidence}
          ended={locked}
          onHypothesis={(hypothesis, confidence) => dispatch({ type: 'hypothesize', hypothesis, confidence })}
        />
      )}
      {decision && (
        <OutcomeCard
          lang={lang}
          decision={BR007.decisions[decision]}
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
    </section>
  );
}
