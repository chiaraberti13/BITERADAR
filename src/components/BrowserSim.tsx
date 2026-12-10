import { useReducer, useState } from 'react';
import type { Language } from '../types';
import { BR003, browserAd, browserDecisionText, browserInspect, type Confidence, type Hypothesis } from '../sim/br003';
import { canClose, decisionOfBrowser, initialBrowser, reduceBrowser, reviewBrowser } from '../sim/browser';
import { SimAbout } from './SimAbout';
import { SimNav } from './SimNav';
import { startVariant } from '../sim/variant';
import { NextSteps } from './NextSteps';
import { Continuation } from './Continuation';
import { useRecordPractice } from './useRecordPractice';
import { GlossaryLinks, TermHelp } from './SimParts';
import './BrowserSim.css';

const hypotheses: Hypothesis[] = ['suspicious', 'legitimate', 'insufficient'];
const confidences: Confidence[] = ['low', 'medium', 'high'];

export default function BrowserSim({ lang }: { lang: Language }) {
  const x = (it: string, en: string) => (lang === 'it' ? it : en);
  const [s, dispatch] = useReducer(reduceBrowser, undefined, () => initialBrowser('citizen', startVariant('br-003')));
  const [typed, setTyped] = useState('');
  const [draft, setDraft] = useState<{ h: Hypothesis; c: Confidence }>({ h: 'suspicious', c: 'medium' });
  const analyst = s.mode === 'analyst';
  const locked = !!s.ending;
  const decision = decisionOfBrowser(s);
  const picked = decision ? browserDecisionText(s.variant, decision) : null;
  const ad = browserAd(s.variant);
  const inspect = browserInspect(s.variant);
  useRecordPractice('br-003', picked?.tone, decision, s.variant);
  const review = reviewBrowser(s);
  const onPortal = s.view === 'fake' || s.view === 'official';
  const host =
    s.view === 'fake'
      ? BR003.fakeHost
      : s.view === 'official'
        ? BR003.officialHost
        : s.view === 'serp'
          ? 'search.example'
          : '—';
  const outcome = {
    appropriate: x('Decisione appropriata', 'Appropriate decision'),
    incomplete: x('Decisione prudente, ma incompleta', 'Prudent, but incomplete'),
    risky: x('Decisione potenzialmente rischiosa', 'Potentially risky decision')
  };
  return (
    <section className="mailmock phonesim" aria-labelledby="bw-title">
      <p className="mm-ribbon" aria-hidden="true">
        {x('Simulazione', 'Simulation')} · {BR003.id}
      </p>
      <h1 id="bw-title">{x('Browser virtuale · annuncio e portale', 'Virtual browser · ad and portal')}</h1>
      <p>
        {x(
          'Un browser finto con siti e brand inventati: nessuna pagina viene caricata davvero e nessun dato viene inviato.',
          'A fake browser with invented sites and brands: no page is really loaded and no data is sent.'
        )}
      </p>
      <TermHelp lang={lang} ids={['phishing', 'lookalike-domain']} />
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
          ? BR003.analystNote[lang]
          : x(
              'Nella scena: scegli come raggiungere e usare il portale della tua banca.',
              'In the scene: choose how to reach and use your bank’s portal.'
            )}
      </p>

      <div className="bw ds-theme-day" role="group" aria-label={x('Browser simulato', 'Simulated browser')}>
        <div className="bw-bar">
          <button
            type="button"
            className="ds-btn ds-btn--sm"
            disabled={locked || s.view === 'serp'}
            onClick={() => dispatch({ type: 'back' })}
            aria-label={x('Indietro ai risultati', 'Back to results')}
          >
            ←
          </button>
          <form
            className="bw-url"
            onSubmit={(e) => {
              e.preventDefault();
              dispatch({ type: 'browse', url: typed });
            }}
          >
            <span aria-hidden="true">🔒</span>
            <label className="mm-sr" htmlFor="bw-addr">
              {x('Indirizzo', 'Address')}
            </label>
            <input
              id="bw-addr"
              type="text"
              value={typed}
              disabled={locked}
              autoComplete="off"
              spellCheck={false}
              placeholder={host}
              onChange={(e) => setTyped(e.target.value)}
            />
            <button type="submit" className="ds-btn ds-btn--sm" disabled={locked}>
              {x('Vai', 'Go')}
            </button>
          </form>
          <button
            type="button"
            className="ds-btn ds-btn--sm"
            aria-expanded={s.infoOpen}
            disabled={locked || !onPortal}
            onClick={() => dispatch({ type: 'page-info' })}
          >
            {x('Info pagina', 'Page info')}
          </button>
          <button
            type="button"
            className="ds-btn ds-btn--sm"
            aria-expanded={s.pwmOpen}
            disabled={locked || !onPortal}
            onClick={() => dispatch({ type: 'password-manager' })}
          >
            {x('Password', 'Passwords')}
          </button>
          {analyst && (
            <button
              type="button"
              className="ds-btn ds-btn--sm"
              disabled={locked || !onPortal}
              onClick={() => dispatch({ type: 'lookup' })}
            >
              {x('Età dominio', 'Domain age')}
            </button>
          )}
        </div>
        <div className="bw-marks" role="group" aria-label={x('Segnalibri', 'Bookmarks')}>
          <button
            type="button"
            className="ds-btn ds-btn--sm"
            disabled={locked}
            onClick={() => dispatch({ type: 'open-bookmark' })}
          >
            ★ {BR003.bank}
          </button>
        </div>
        {s.infoOpen && (
          <p className="bw-pop" role="status">
            {s.view === 'fake' ? BR003.cert.fake[lang] : BR003.cert.official[lang]}
          </p>
        )}
        {s.pwmOpen && (
          <p className="bw-pop" role="status">
            {s.view === 'fake' ? BR003.pwm.nomatch[lang] : BR003.pwm.match[lang]}
          </p>
        )}
        {s.lookedUp && (
          <p className="bw-pop" role="status">
            {s.view === 'fake' ? BR003.age.fake[lang] : BR003.age.official[lang]}
          </p>
        )}

        <div className="bw-page">
          {s.view === 'serp' && (
            <>
              <p>
                {x('Risultati per', 'Results for')}: <q>{BR003.query}</q>
              </p>
              <div className="bw-result">
                <span className="bw-sponsor">{x('Sponsorizzato', 'Sponsored')}</span>
                <br />
                <button
                  type="button"
                  className="soc-row-sel"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'open-ad' })}
                >
                  {ad.title[lang]}
                </button>
                <small>{ad.shownUrl}</small>
                <small>{ad.snippet[lang]}</small>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'ad-info' })}
                >
                  {x('Perché vedo questo annuncio', 'Why am I seeing this ad')}
                </button>
                {s.evidence.includes('ad') && <p role="status">{ad.info[lang]}</p>}
              </div>
              <div className="bw-result">
                <button
                  type="button"
                  className="soc-row-sel"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'open-organic' })}
                >
                  {BR003.organic.title[lang]}
                </button>
                <small>{BR003.organic.shownUrl}</small>
                <small>{BR003.organic.snippet[lang]}</small>
              </div>
              <p>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!canClose(s)}
                  onClick={() => dispatch({ type: 'report' })}
                >
                  {x('Segnala annuncio', 'Report ad')}
                </button>{' '}
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!canClose(s)}
                  onClick={() => dispatch({ type: 'leave' })}
                >
                  {x('Chiudi la scheda', 'Close the tab')}
                </button>
              </p>
            </>
          )}
          {onPortal && (
            <>
              <h2>
                {BR003.bank} — {x('Accedi', 'Sign in')}
              </h2>
              <p className="soc-note">
                {x(
                  'Campi dimostrativi: nessun dato reale va inserito e nulla viene inviato.',
                  'Demonstration fields: enter no real data; nothing is sent.'
                )}
              </p>
              <div className="bw-form">
                <label>
                  {x('Utente', 'User')}
                  <input
                    type="text"
                    value={s.view === 'official' && s.pwmOpen ? 'cliente.demo' : ''}
                    readOnly
                    placeholder="—"
                  />
                </label>
                <label>
                  {x('Password', 'Password')}
                  <input
                    type="password"
                    value={s.view === 'official' && s.pwmOpen ? 'dimostrativa' : ''}
                    readOnly
                    placeholder="—"
                  />
                </label>
                <button
                  type="button"
                  className="ds-btn ds-btn-primary"
                  disabled={s.view === 'official' && !canClose(s)}
                  onClick={() => dispatch({ type: 'login' })}
                >
                  {x('Accedi', 'Sign in')}
                </button>
                {s.view === 'fake' && (
                  <button
                    type="button"
                    className="ds-btn ds-btn--sm"
                    disabled={!canClose(s)}
                    onClick={() => dispatch({ type: 'leave' })}
                  >
                    {x('Chiudi la scheda', 'Close the tab')}
                  </button>
                )}
              </div>
            </>
          )}
          {s.view === 'notfound' && <p>{x('Pagina non trovata (simulata).', 'Page not found (simulated).')}</p>}
        </div>
      </div>

      {analyst && (
        <div className="card">
          <h2>{x('Taccuino delle evidenze', 'Evidence notebook')}</h2>
          {s.evidence.length === 0 ? (
            <p>
              {x(
                'Usa gli strumenti del browser per raccogliere osservazioni.',
                'Use the browser tools to collect observations.'
              )}
            </p>
          ) : (
            <ul>
              {s.evidence.map((e) => (
                <li key={e}>
                  <strong>{inspect[e].title[lang]}:</strong> {inspect[e].observation[lang]}{' '}
                  <small>
                    ({x('cosa non si può dedurre', 'what cannot be inferred')}: {inspect[e].limit[lang]})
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
          <Continuation id="br-003" decision={decision} variant={s.variant} lang={lang} />
          <NextSteps id="br-003" tone={picked.tone} variant={s.variant} lang={lang} />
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
            {x('Concetti associati', 'Related concepts')}: {BR003.concepts[lang]}.
          </small>
          <GlossaryLinks lang={lang} ids={['phishing', 'lookalike-domain', 'out-of-band']} />
          <p>
            <button type="button" className="ds-btn" onClick={() => dispatch({ type: 'retry' })}>
              {x('Ripeti simulazione', 'Repeat simulation')}
            </button>
          </p>
        </div>
      )}
      <SimAbout lang={lang} tools={BR003.tools[lang]} />
      <SimNav current="br-003" lang={lang} />
    </section>
  );
}
