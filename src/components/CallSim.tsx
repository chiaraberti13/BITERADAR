import { useReducer, useState } from 'react';
import type { Language } from '../types';
import { BR002, callDecisionText, callScene, type Confidence, type Hypothesis, type LineId } from '../sim/br002';
import { canClose, decisionOfCall, initialCall, reduceCall, reviewCall } from '../sim/call';
import { SimAbout } from './SimAbout';
import { SimNav } from './SimNav';
import { startVariant } from '../sim/variant';
import { NextSteps } from './NextSteps';
import { useRecordPractice } from './useRecordPractice';
import { GlossaryLinks, TermHelp } from './SimParts';
import './PhoneSim.css';

const hypotheses: Hypothesis[] = ['suspicious', 'legitimate', 'insufficient'];
const confidences: Confidence[] = ['low', 'medium', 'high'];

export default function CallSim({ lang }: { lang: Language }) {
  const x = (it: string, en: string) => (lang === 'it' ? it : en);
  const [s, dispatch] = useReducer(reduceCall, undefined, () => initialCall('citizen', startVariant('br-002')));
  const [draft, setDraft] = useState<{ h: Hypothesis; c: Confidence }>({ h: 'suspicious', c: 'medium' });
  const analyst = s.mode === 'analyst';
  const decision = decisionOfCall(s);
  const scene = callScene(s.variant);
  const picked = decision ? callDecisionText(s.variant, decision) : null;
  useRecordPractice('br-002', picked?.tone, decision, s.variant);
  const review = reviewCall(s);
  const locked = !!s.ending;
  const outcome = {
    appropriate: x('Decisione appropriata', 'Appropriate decision'),
    incomplete: x('Decisione prudente, ma incompleta', 'Prudent, but incomplete'),
    risky: x('Decisione potenzialmente rischiosa', 'Potentially risky decision')
  };
  const callerInfo = s.evidence.includes('callerid');
  const callerBlock = (
    <>
      <p className="ph-callername">{BR002.callerName[lang]}</p>
      <p>{scene.callerNumber}</p>
      <button
        type="button"
        className="ds-btn ds-btn--sm"
        disabled={locked}
        onClick={() => dispatch({ type: 'caller-info' })}
      >
        {x('Info chiamante', 'Caller info')}
      </button>
      {callerInfo && <p className="ph-info">{scene.inspect.callerid.observation[lang]}</p>}
    </>
  );
  return (
    <section className="mailmock phonesim" aria-labelledby="callsim-title">
      <p className="mm-ribbon" aria-hidden="true">
        {x('Simulazione', 'Simulation')} · {BR002.id}
      </p>
      <h1 id="callsim-title">{x('Telefono virtuale · chiamata dell’antifrode', 'Virtual phone · fraud-team call')}</h1>
      <p>
        {x(
          'Un telefono finto con numeri inventati: nessuna chiamata parte davvero.',
          'A fake phone with invented numbers: no call is ever placed.'
        )}
      </p>
      <TermHelp lang={lang} ids={['vishing', 'out-of-band']} />
      <div role="group" aria-label={x('Prospettiva', 'Perspective')} className="lab-tracks">
        {(['citizen', 'analyst'] as const).map((m) => (
          <button
            key={m}
            type="button"
            className="ds-btn ds-btn--sm"
            aria-pressed={s.mode === m}
            onClick={() => dispatch({ type: 'mode', mode: m })}
          >
            {m === 'citizen' ? x('Nella scena', 'In the scene') : x('Guarda come un analista', 'Look like an analyst')}
          </button>
        ))}
      </div>
      <p>
        {analyst
          ? BR002.analystNote[lang]
          : x(
              'Nella scena: riconosci il rischio e scegli come comportarti.',
              'In the scene: recognise the risk and choose how to behave.'
            )}
      </p>

      <div
        className="phone ds-theme-day phone-sms ph-os"
        role="group"
        aria-label={x('Telefono simulato', 'Simulated phone')}
      >
        <div className="ph-status" aria-hidden="true">
          <span>10:41</span>
          <span>{x('simulato', 'simulated')}</span>
        </div>

        {s.screen === 'ringing' && (
          <div className="ph-lock">
            <p>{x('Chiamata in arrivo', 'Incoming call')}</p>
            {callerBlock}
            <p>
              <button type="button" className="ds-btn ds-btn-primary" onClick={() => dispatch({ type: 'answer' })}>
                {x('Rispondi', 'Answer')}
              </button>{' '}
              <button type="button" className="ds-btn" onClick={() => dispatch({ type: 'decline' })}>
                {x('Rifiuta', 'Decline')}
              </button>
            </p>
          </div>
        )}

        {s.screen === 'call' && (
          <div className="ph-pane">
            {callerBlock}
            <div
              role="log"
              aria-label={x('Trascrizione della chiamata', 'Call transcript')}
              className="ph-transcript-box"
            >
              {s.lines.map((id: LineId, i) => {
                const caller = id.startsWith('c');
                return (
                  <p key={i}>
                    <strong>{caller ? x('Chiamante', 'Caller') : x('Tu', 'You')}:</strong> {scene.lines[id][lang]}{' '}
                    {analyst && caller && !locked && (
                      <button
                        type="button"
                        className="ds-btn ds-btn--sm"
                        onClick={() => dispatch({ type: 'note', line: id })}
                      >
                        {s.evidence.includes(id === 'c1' ? 'otp' : 'pressure')
                          ? '✓ ' + x('Annotato', 'Noted')
                          : x('Annota', 'Note')}
                      </button>
                    )}
                  </p>
                );
              })}
            </div>
            <div className="ph-actions" role="group" aria-label={x('Cosa rispondi?', 'What do you say?')}>
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={locked}
                onClick={() => dispatch({ type: 'say', option: 'code' })}
              >
                {x('Fornisco ciò che il chiamante chiede', 'I provide what the caller asks for')}
              </button>
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={locked || s.lines.includes('c2')}
                onClick={() => dispatch({ type: 'say', option: 'ask' })}
              >
                {scene.lines['y-ask'][lang]}
              </button>
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={locked}
                onClick={() => dispatch({ type: 'say', option: 'hangup' })}
              >
                {x('Riattacca', 'Hang up')}
              </button>
            </div>
          </div>
        )}

        {s.screen === 'home' && (
          <div className="ph-home">
            <button
              type="button"
              className="ph-app"
              disabled={locked}
              onClick={() => dispatch({ type: 'go', screen: 'log' })}
            >
              <span aria-hidden="true">R</span>
              {x('Registro chiamate', 'Call log')}
            </button>
            <button
              type="button"
              className="ph-app"
              disabled={locked}
              onClick={() => dispatch({ type: 'go', screen: 'contacts' })}
            >
              <span aria-hidden="true">R</span>
              {x('Rubrica', 'Contacts')}
            </button>
            <button
              type="button"
              className="ph-app"
              disabled={locked}
              onClick={() => dispatch({ type: 'go', screen: 'bank' })}
            >
              <span aria-hidden="true">B</span>
              {x('App della banca', 'Bank app')}
            </button>
            <button
              type="button"
              className="ph-app"
              disabled={!canClose(s)}
              onClick={() => dispatch({ type: 'dismiss' })}
            >
              <span aria-hidden="true">✕</span>
              {x('Non faccio altro', 'Do nothing more')}
            </button>
          </div>
        )}

        {s.screen === 'log' && (
          <div className="ph-pane">
            <h2>{x('Registro chiamate', 'Call log')}</h2>
            <div className="ph-card">
              <p>
                <b>{BR002.callerName[lang]}</b>
                <br />
                <small>{scene.callerNumber}</small>
              </p>
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={locked}
                onClick={() => dispatch({ type: 'caller-info' })}
              >
                {x('Info', 'Info')}
              </button>{' '}
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={!canClose(s)}
                onClick={() => dispatch({ type: 'recall' })}
              >
                {x('Richiama', 'Call back')}
              </button>{' '}
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={!canClose(s)}
                onClick={() => dispatch({ type: 'report' })}
              >
                {x('Segnala e blocca', 'Report and block')}
              </button>
              {callerInfo && <p className="ph-info">{scene.inspect.callerid.observation[lang]}</p>}
            </div>
          </div>
        )}

        {s.screen === 'contacts' && (
          <div className="ph-pane">
            <h2>{x('Rubrica', 'Contacts')}</h2>
            <div className="ph-card">
              <p>
                <b>{BR002.bank}</b> — {x('numero sul retro della carta', 'number on the back of the card')}
                <br />
                <small>{BR002.officialNumber}</small>
              </p>
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={locked}
                onClick={() => dispatch({ type: 'call-official' })}
              >
                {x('Chiama', 'Call')}
              </button>
              {s.officialCalled && (
                <p role="status">
                  {scene.officialCallResult[lang]} <small>({scene.inspect.callback.limit[lang]})</small>
                </p>
              )}
            </div>
          </div>
        )}

        {s.screen === 'bank' && (
          <div className="ph-pane">
            <h2>{BR002.bank}</h2>
            <p role="status">{scene.appScreen[lang]}</p>
            <small>{scene.inspect.app.limit[lang]}</small>
            {s.variant === 'genuine' && (
              <p>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!canClose(s)}
                  onClick={() => dispatch({ type: 'reject-transfer' })}
                >
                  {x('Rifiuta il bonifico', 'Reject the transfer')}
                </button>
              </p>
            )}
          </div>
        )}

        {s.screen !== 'ringing' && s.screen !== 'call' && s.screen !== 'home' && (
          <button type="button" className="ph-homebtn" onClick={() => dispatch({ type: 'go', screen: 'home' })}>
            ⌂ Home
          </button>
        )}
      </div>

      {analyst && (
        <div className="card">
          <h2>{x('Taccuino delle evidenze', 'Evidence notebook')}</h2>
          {s.evidence.length === 0 ? (
            <p>
              {x(
                'Annota le frasi della chiamata e usa le app del telefono.',
                'Note the call’s phrases and use the phone apps.'
              )}
            </p>
          ) : (
            <ul>
              {s.evidence.map((e) => (
                <li key={e}>
                  <strong>{scene.inspect[e].title[lang]}:</strong> {scene.inspect[e].observation[lang]}{' '}
                  <small>
                    ({x('cosa non si può dedurre', 'what cannot be inferred')}: {scene.inspect[e].limit[lang]})
                  </small>
                </li>
              ))}
            </ul>
          )}
          {s.evidence.length > 0 && !s.ending && (
            <fieldset>
              <legend>{x('Ipotesi', 'Hypothesis')}</legend>
              {hypotheses.map((h) => (
                <label key={h} className="assess-option">
                  <input type="radio" name="hyp" checked={draft.h === h} onChange={() => setDraft({ ...draft, h })} />{' '}
                  {h === 'suspicious'
                    ? x('Sospetto da verificare', 'Suspicious, to verify')
                    : h === 'legitimate'
                      ? x('Probabilmente legittimo', 'Probably legitimate')
                      : x('Dati insufficienti', 'Insufficient data')}
                </label>
              ))}
              <label>
                {x('Confidenza', 'Confidence')}{' '}
                <select value={draft.c} onChange={(e) => setDraft({ ...draft, c: e.target.value as Confidence })}>
                  {confidences.map((c) => (
                    <option key={c} value={c}>
                      {c === 'low' ? x('Bassa', 'Low') : c === 'medium' ? x('Media', 'Medium') : x('Alta', 'High')}
                    </option>
                  ))}
                </select>
              </label>{' '}
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                onClick={() => dispatch({ type: 'hypothesize', hypothesis: draft.h, confidence: draft.c })}
              >
                {x('Registra l’ipotesi', 'Record the hypothesis')}
              </button>
              {s.hypothesis && (
                <p role="status">
                  {x('Ipotesi registrata', 'Hypothesis recorded')}: <strong>{s.hypothesis}</strong> ({s.confidence})
                </p>
              )}
            </fieldset>
          )}
        </div>
      )}

      {picked && (
        <div className="card" role="status">
          <h2>{outcome[picked.tone]}</h2>
          <p>{picked.consequence[lang]}</p>
          <p>{picked.debrief[lang]}</p>
          <NextSteps id="br-002" tone={picked.tone} variant={s.variant} lang={lang} />
          {review && (
            <>
              <h3>{x('Revisione dell’analista', 'Analyst review')}</h3>
              <ul>
                <li>
                  {review.calibrated
                    ? x('Confidenza calibrata.', 'Calibrated confidence.')
                    : x(
                        'Confidenza troppo alta per le evidenze raccolte.',
                        'Confidence too high for the evidence collected.'
                      )}
                </li>
                <li>
                  {review.hypothesisOk
                    ? x('L’ipotesi resta un’ipotesi, non una prova.', 'The hypothesis stays a hypothesis, not proof.')
                    : x(
                        'Un’ipotesi di legittimità non è sostenuta da queste evidenze.',
                        'A legitimacy hypothesis is not supported by this evidence.'
                      )}
                </li>
                <li>
                  {review.independent
                    ? x('Hai verificato da un canale indipendente.', 'You verified through an independent channel.')
                    : x('Manca una verifica da un canale indipendente.', 'An independent-channel check is missing.')}
                </li>
              </ul>
            </>
          )}
          <small>
            {x('Concetti associati', 'Related concepts')}: {BR002.concepts[lang]}.
          </small>
          <GlossaryLinks lang={lang} ids={['vishing', 'out-of-band', 'voice-cloning']} />
          <p>
            <button type="button" className="ds-btn" onClick={() => dispatch({ type: 'retry' })}>
              {x('Ripeti simulazione', 'Repeat simulation')}
            </button>
          </p>
        </div>
      )}
      <SimAbout lang={lang} tools={BR002.tools[lang]} />
      <SimNav current="br-002" lang={lang} />
    </section>
  );
}
