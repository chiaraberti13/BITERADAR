import { useReducer } from 'react';
import type { Language } from '../types';
import { BR006, qrDecisionText, qrInspect, qrScene } from '../sim/br006';
import { canClose, decisionOfQr, initialQr, reduceQr, reviewQr, type QrView } from '../sim/qrsim';
import { AnalystNotebook, OutcomeCard, PerspectiveSwitch, TermHelp } from './SimParts';
import { SimAbout } from './SimAbout';
import { SimNav } from './SimNav';
import { startVariant } from '../sim/variant';
import { useRecordPractice } from './useRecordPractice';
import './BrowserSim.css';

export default function QrSim({ lang }: { lang: Language }) {
  const x = (it: string, en: string) => (lang === 'it' ? it : en);
  const [s, dispatch] = useReducer(reduceQr, undefined, () => initialQr('citizen', startVariant('br-006')));
  const analyst = s.mode === 'analyst';
  const locked = !!s.ending;
  const closable = canClose(s);
  const decision = decisionOfQr(s);
  const scene = qrScene(s.variant);
  useRecordPractice('br-006', decision ? qrDecisionText(s.variant, decision).tone : undefined, decision, s.variant);
  const views: { id: QrView; label: string }[] = [
    { id: 'meter', label: x('Parcometro', 'Parking meter') },
    { id: 'scanner', label: x('Lettore QR', 'QR reader') },
    { id: 'official', label: x('App ufficiale', 'Official app') }
  ];
  return (
    <section className="mailmock phonesim" aria-labelledby="qr-title">
      <p className="mm-ribbon" aria-hidden="true">
        {x('Simulazione', 'Simulation')} · {BR006.id}
      </p>
      <h1 id="qr-title">{x('Un codice QR sul parcometro', 'A QR code on the parking meter')}</h1>
      <p>
        {x(
          'Una scena finta con città, app e domini inventati: nessun codice viene letto davvero e nessun collegamento si apre.',
          'A fake scene with an invented city, app and domains: no code is really read and no link opens.'
        )}
      </p>
      <TermHelp lang={lang} ids={['quishing', 'lookalike-domain']} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>
        {analyst
          ? BR006.analystNote[lang]
          : x(
              'Nella scena: devi pagare la sosta e sul parcometro c’è un QR.',
              'In the scene: you must pay for parking and there is a QR on the meter.'
            )}
      </p>

      <div className="bw ds-theme-day" role="group" aria-label={x('Scena simulata', 'Simulated scene')}>
        <div className="bw-bar" role="group" aria-label={x('Strumenti', 'Tools')}>
          <strong>{BR006.city}</strong>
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
          {s.view === 'meter' && (
            <>
              <h2>{x('Parcometro', 'Parking meter')}</h2>
              <p>
                {x(
                  'Sul parcometro: «Paga qui con il telefono» e un codice QR.',
                  'On the meter: “Pay here with your phone” and a QR code.'
                )}
              </p>
              <p>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'touch-sticker' })}
                >
                  {x('Tocca il QR', 'Touch the QR')}
                </button>{' '}
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'read-sign' })}
                >
                  {x('Leggi il cartello', 'Read the sign')}
                </button>
              </p>
              {s.evidence.includes('sticker') && <p role="status">{scene.sticker[lang]}</p>}
              {s.evidence.includes('sign') && <p role="status">{scene.sign[lang]}</p>}
            </>
          )}
          {s.view === 'scanner' && (
            <>
              <h2>{x('Lettore QR della fotocamera', 'Camera QR reader')}</h2>
              {!s.scanned && (
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'scan' })}
                >
                  {x('Inquadra il QR del parcometro', 'Point at the meter’s QR')}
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
          {s.view === 'official' && (
            <>
              <h2>
                {BR006.app} <small>({BR006.officialHost})</small>
              </h2>
              <p>
                {x(
                  'L’app ufficiale del Comune, già installata sul telefono.',
                  'The city’s official app, already installed on the phone.'
                )}
              </p>
              <button
                type="button"
                className="ds-btn ds-btn-primary"
                disabled={!closable}
                onClick={() => dispatch({ type: 'pay-official' })}
              >
                {x('Paga la sosta', 'Pay for parking')}
              </button>
            </>
          )}
          <p>
            <button
              type="button"
              className="ds-btn ds-btn--sm"
              disabled={!closable}
              onClick={() => dispatch({ type: 'report' })}
            >
              {x('Segnala al Comune', 'Report to the city')}
            </button>{' '}
            <button
              type="button"
              className="ds-btn ds-btn--sm"
              disabled={!closable}
              onClick={() => dispatch({ type: 'leave' })}
            >
              {x('Lascia perdere il QR', 'Leave the QR alone')}
            </button>
          </p>
        </div>
      </div>

      {analyst && (
        <AnalystNotebook
          lang={lang}
          evidence={s.evidence}
          inspect={qrInspect(s.variant)}
          hypothesis={s.hypothesis}
          confidence={s.confidence}
          ended={locked}
          onHypothesis={(hypothesis, confidence) => dispatch({ type: 'hypothesize', hypothesis, confidence })}
        />
      )}
      {decision && (
        <OutcomeCard
          lang={lang}
          simId="br-006"
          variant={s.variant}
          decision={qrDecisionText(s.variant, decision)}
          concepts={BR006.concepts}
          terms={['quishing', 'phishing', 'lookalike-domain']}
          review={reviewQr(s)}
          independentLabel={{
            yes: [
              'Hai confrontato il QR con la regola ufficiale del Comune.',
              'You compared the QR with the city’s official rule.'
            ],
            no: [
              'Manca il confronto con la regola ufficiale del Comune.',
              'The comparison with the city’s official rule is missing.'
            ]
          }}
          onRetry={() => dispatch({ type: 'retry' })}
        />
      )}
      <SimAbout lang={lang} tools={BR006.tools[lang]} />
      <SimNav current="br-006" lang={lang} />
    </section>
  );
}
