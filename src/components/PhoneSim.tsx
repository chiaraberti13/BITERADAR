import { useReducer, useState } from 'react';
import type { Language } from '../types';
import {
  BR001,
  BR001_GENUINE,
  phoneDecisionText,
  phoneInspect,
  phoneScene,
  type Confidence,
  type Hypothesis,
  type Inspectable
} from '../sim/br001';
import { canEnd, decisionOf, initialSim, reduceSim, reviewAnalyst, type Screen } from '../sim/engine';
import { SimAbout } from './SimAbout';
import { SimNav } from './SimNav';
import { startVariant } from '../sim/variant';
import { NextSteps } from './NextSteps';
import { Continuation } from './Continuation';
import { useRecordPractice } from './useRecordPractice';
import { GlossaryLinks, TermHelp } from './SimParts';
import './PhoneSim.css';

const hypotheses: Hypothesis[] = ['suspicious', 'legitimate', 'insufficient'];
const confidences: Confidence[] = ['low', 'medium', 'high'];

export default function PhoneSim({ lang }: { lang: Language }) {
  const x = (it: string, en: string) => (lang === 'it' ? it : en);
  const [s, dispatch] = useReducer(reduceSim, undefined, () => initialSim('citizen', startVariant('br-001')));
  const [reply, setReply] = useState('');
  const [url, setUrl] = useState('');
  const [code, setCode] = useState('');
  const [scanUrl, setScanUrl] = useState('');
  const [draft, setDraft] = useState<{ h: Hypothesis; c: Confidence }>({ h: 'suspicious', c: 'medium' });
  const analyst = s.mode === 'analyst';
  const decision = decisionOf(s);
  const scene = phoneScene(s.variant);
  const inspect = phoneInspect(s.variant);
  const picked = decision ? phoneDecisionText(s.variant, decision) : null;
  useRecordPractice('br-001', picked?.tone, decision, s.variant);
  const review = reviewAnalyst(s);
  const outcome = {
    appropriate: x('Decisione appropriata', 'Appropriate decision'),
    incomplete: x('Decisione prudente, ma incompleta', 'Prudent, but incomplete'),
    risky: x('Decisione potenzialmente rischiosa', 'Potentially risky decision')
  };
  const go = (screen: Screen) => dispatch({ type: 'go', screen });
  const locked = !!s.ending;
  const apps: { id: Screen; label: string }[] = [
    { id: 'messages', label: x('Messaggi', 'Messages') },
    { id: 'mail', label: x('Posta', 'Mail') },
    { id: 'browser', label: 'Browser' },
    ...(analyst ? [{ id: 'scanner' as Screen, label: x('URL scanner', 'URL scanner') }] : [])
  ];
  const notebookNote = (e: Inspectable) => inspect[e];

  return (
    <section className="mailmock phonesim" aria-labelledby="phonesim-title">
      <p className="mm-ribbon" aria-hidden="true">
        {x('Simulazione', 'Simulation')} · {BR001.id}
      </p>
      <h1 id="phonesim-title">{x('Telefono virtuale · SMS di consegna', 'Virtual phone · delivery SMS')}</h1>
      <p>
        {x(
          'Un telefono finto con dati inventati: usa le sue app come faresti davvero. Nulla viene aperto, inviato o salvato.',
          'A fake phone with invented data: use its apps as you really would. Nothing is opened, sent or saved.'
        )}
      </p>
      <TermHelp lang={lang} ids={['smishing', 'url-shortener']} />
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
          ? BR001.analystNote[lang]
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
          <span>{BR001.time}</span>
          <span>{x('simulato', 'simulated')}</span>
        </div>

        {s.screen === 'lock' && (
          <div className="ph-lock">
            <p className="ph-clock" aria-hidden="true">
              {BR001.time}
            </p>
            <button type="button" className="ph-notif" onClick={() => go('messages')}>
              <small>SMS · {BR001.time}</small>
              <b>{scene.contact[lang]}</b>
              <span>{scene.message[lang]}</span>
              <span className="mm-sr"> — {x('tocca per aprire Messaggi', 'tap to open Messages')}</span>
            </button>
          </div>
        )}

        {s.screen === 'home' && (
          <div className="ph-home">
            {apps.map((a) => (
              <button key={a.id} type="button" className="ph-app" disabled={locked} onClick={() => go(a.id)}>
                <span aria-hidden="true">{a.label.slice(0, 1)}</span>
                {a.label}
              </button>
            ))}
          </div>
        )}

        {s.screen === 'messages' && (
          <>
            <div className="ph-head">
              <span className="ph-avatar" aria-hidden="true">
                S
              </span>
              <button
                type="button"
                className="ph-who"
                aria-expanded={s.senderOpen}
                disabled={locked}
                onClick={() => dispatch({ type: 'sender' })}
              >
                <b>{scene.contact[lang]}</b>
                <small>{BR001.contactSub[lang]}</small>
                <span className="mm-sr"> — {x('info contatto', 'contact info')}</span>
              </button>
            </div>
            {s.senderOpen && (
              <div className="ph-info">
                <p>
                  <strong>{inspect.sender.title[lang]}</strong>
                </p>
                <p>{inspect.sender.observation[lang]}</p>
              </div>
            )}
            <div className="ph-body">
              <p className="ph-day">
                {x('Oggi', 'Today')}, {BR001.time}
              </p>
              <div className="ph-msg ph-them">
                <span>{scene.message[lang]} </span>
                <button
                  type="button"
                  className="ph-link"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'preview-link' })}
                >
                  {BR001.linkLabel[lang]}
                </button>
              </div>
            </div>
            <div className="ph-compose">
              <label className="mm-sr" htmlFor="ph-reply">
                {x('Messaggio SMS', 'SMS message')}
              </label>
              <input
                id="ph-reply"
                type="text"
                value={reply}
                disabled={locked}
                placeholder={x('Messaggio SMS', 'SMS message')}
                onChange={(e) => setReply(e.target.value)}
              />
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={!reply.trim() || !canEnd(s)}
                onClick={() => {
                  dispatch({ type: 'reply' });
                  setReply('');
                }}
              >
                {x('Invia', 'Send')}
              </button>
            </div>
            <div className="ph-actions">
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={!canEnd(s)}
                onClick={() => dispatch({ type: 'report' })}
              >
                {x('Segnala come spam e blocca', 'Report as spam and block')}
              </button>
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={!canEnd(s)}
                onClick={() => dispatch({ type: 'delete' })}
              >
                {x('Elimina conversazione', 'Delete conversation')}
              </button>
            </div>
            {s.linkSheet && (
              <div className="ph-sheet" role="dialog" aria-label={x('Anteprima del collegamento', 'Link preview')}>
                <p>
                  <strong>{x('Aprire questo collegamento?', 'Open this link?')}</strong>
                </p>
                <p>
                  {x('Destinazione', 'Destination')}: <code>{scene.linkHost.replace(/\./g, '[.]')}</code>
                </p>
                <p className="soc-note">{inspect.link.observation[lang]}</p>
                <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'open-link' })}>
                  {x('Apri', 'Open')}
                </button>{' '}
                <button
                  type="button"
                  className="ds-btn ds-btn--sm ds-btn-primary"
                  onClick={() => dispatch({ type: 'close-sheet' })}
                >
                  {x('Annulla', 'Cancel')}
                </button>
              </div>
            )}
          </>
        )}

        {s.screen === 'mail' && (
          <div className="ph-pane">
            <h2>{x('Posta in arrivo', 'Inbox')}</h2>
            <div className="ph-card">
              <p>
                <b>{BR001.order.subject[lang]}</b>
                <br />
                <small>{BR001.order.from}</small>
              </p>
              {s.evidence.includes('order') ? (
                <p>{BR001.order.body[lang]}</p>
              ) : (
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'read-order' })}
                >
                  {x('Apri messaggio', 'Open message')}
                </button>
              )}
            </div>
          </div>
        )}

        {s.screen === 'browser' && (
          <div className="ph-pane">
            <form
              className="ph-urlbar"
              onSubmit={(e) => {
                e.preventDefault();
                dispatch({ type: 'browse', url });
              }}
            >
              <label className="mm-sr" htmlFor="ph-url">
                {x('Indirizzo', 'Address')}
              </label>
              <input
                id="ph-url"
                type="text"
                value={url}
                disabled={locked}
                autoComplete="off"
                spellCheck={false}
                placeholder={x('Scrivi un indirizzo', 'Type an address')}
                onChange={(e) => setUrl(e.target.value)}
              />
              <button type="submit" className="ds-btn ds-btn--sm" disabled={locked}>
                {x('Vai', 'Go')}
              </button>
            </form>
            {s.page === 'blank' && (
              <p className="soc-note">
                {x(
                  'Nessuna pagina aperta. Digita un indirizzo: i collegamenti non si aprono da soli.',
                  'No page open. Type an address: links do not open by themselves.'
                )}
              </p>
            )}
            {s.page === 'notfound' && <p>{x('Pagina non trovata (simulata).', 'Page not found (simulated).')}</p>}
            {s.page === 'fake' && <p role="alert">{BR001.fakePage[lang]}</p>}
            {s.variant === 'genuine' && s.ending === 'open' && <p role="status">{BR001_GENUINE.openedPage[lang]}</p>}
            {(s.page === 'tracking-form' || s.page === 'tracking-none') && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  dispatch({ type: 'track', code });
                }}
              >
                <h2>{BR001.courier.name}</h2>
                <label htmlFor="ph-code">{x('Codice di tracciamento', 'Tracking code')}</label>{' '}
                <input
                  id="ph-code"
                  type="text"
                  value={code}
                  autoComplete="off"
                  onChange={(e) => setCode(e.target.value)}
                />{' '}
                <button type="submit" className="ds-btn ds-btn--sm">
                  {x('Cerca', 'Search')}
                </button>
                {s.page === 'tracking-none' && <p role="status">{BR001.tracking.none[lang]}</p>}
              </form>
            )}
            {s.page === 'tracking-result' && (
              <div role="status">
                <h2>{BR001.courier.name}</h2>
                <p>{BR001.tracking.result[lang]}</p>
                <small>{BR001.tracking.limit[lang]}</small>
              </div>
            )}
          </div>
        )}

        {s.screen === 'scanner' && (
          <div className="ph-pane">
            <h2>{x('URL scanner (simulato)', 'URL scanner (simulated)')}</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                dispatch({ type: 'scan', url: scanUrl });
              }}
            >
              <label className="mm-sr" htmlFor="ph-scan">
                URL
              </label>
              <input
                id="ph-scan"
                type="text"
                value={scanUrl}
                disabled={locked}
                autoComplete="off"
                spellCheck={false}
                placeholder="dominio.example"
                onChange={(e) => setScanUrl(e.target.value)}
              />{' '}
              <button type="submit" className="ds-btn ds-btn--sm" disabled={locked}>
                {x('Analizza', 'Scan')}
              </button>
            </form>
            {s.scanned ? (
              <div role="status">
                <p>
                  {s.variant === 'genuine' ? BR001_GENUINE.scannerRegistered[lang] : BR001.scanner.registered[lang]}
                </p>
                <small>{BR001.scanner.limit[lang]}</small>
              </div>
            ) : (
              <p className="soc-note">
                {x(
                  'Incolla il dominio del collegamento: nessuna richiesta parte, i dati sono sintetici.',
                  'Paste the link’s domain: no request is sent, data is synthetic.'
                )}
              </p>
            )}
          </div>
        )}

        {s.screen !== 'lock' && (
          <button type="button" className="ph-homebtn" onClick={() => go('home')} aria-label={x('Home', 'Home')}>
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
                'Usa le app del telefono per raccogliere osservazioni.',
                'Use the phone apps to collect observations.'
              )}
            </p>
          ) : (
            <ul>
              {s.evidence.map((e) => (
                <li key={e}>
                  <strong>{notebookNote(e).title[lang]}:</strong> {notebookNote(e).observation[lang]}{' '}
                  <small>
                    ({x('cosa non si può dedurre', 'what cannot be inferred')}: {notebookNote(e).limit[lang]})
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
          <Continuation id="br-001" decision={decision} variant={s.variant} lang={lang} />
          <NextSteps id="br-001" tone={picked.tone} variant={s.variant} lang={lang} />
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
            {x('Concetti associati', 'Related concepts')}: {BR001.concepts[lang]}.
          </small>
          <GlossaryLinks lang={lang} ids={['smishing', 'phishing', 'url-shortener']} />
          <p>
            <button type="button" className="ds-btn" onClick={() => dispatch({ type: 'retry' })}>
              {x('Ripeti simulazione', 'Repeat simulation')}
            </button>
          </p>
        </div>
      )}
      <SimAbout lang={lang} tools={BR001.tools[lang]} />
      <SimNav current="br-001" lang={lang} />
    </section>
  );
}
