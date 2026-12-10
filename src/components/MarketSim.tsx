import { useReducer, useState } from 'react';
import type { Language } from '../types';
import {
  BR004,
  marketDecisionText,
  marketInspect,
  marketScene,
  type Confidence,
  type Hypothesis,
  type MarketLine
} from '../sim/br004';
import {
  canClose,
  decisionOfMarket,
  initialMarket,
  pricesOf,
  reduceMarket,
  reviewMarket,
  type MarketView
} from '../sim/market';
import { SimAbout } from './SimAbout';
import { SimNav } from './SimNav';
import { startVariant } from '../sim/variant';
import { NextSteps } from './NextSteps';
import { useRecordPractice } from './useRecordPractice';
import { GlossaryLinks, TermHelp } from './SimParts';
import './BrowserSim.css';

const hypotheses: Hypothesis[] = ['suspicious', 'legitimate', 'insufficient'];
const confidences: Confidence[] = ['low', 'medium', 'high'];

export default function MarketSim({ lang }: { lang: Language }) {
  const x = (it: string, en: string) => (lang === 'it' ? it : en);
  const [s, dispatch] = useReducer(reduceMarket, undefined, () => initialMarket('citizen', startVariant('br-004')));
  const [draft, setDraft] = useState<{ h: Hypothesis; c: Confidence }>({ h: 'suspicious', c: 'medium' });
  const analyst = s.mode === 'analyst';
  const locked = !!s.ending;
  const closable = canClose(s);
  const decision = decisionOfMarket(s);
  const scene = marketScene(s.variant);
  const inspect = marketInspect(s.variant);
  const prices = pricesOf(s.variant);
  const picked = decision ? marketDecisionText(s.variant, decision) : null;
  useRecordPractice('br-004', picked?.tone, decision, s.variant);
  const review = reviewMarket(s);
  const outcome = {
    appropriate: x('Decisione appropriata', 'Appropriate decision'),
    incomplete: x('Decisione prudente, ma incompleta', 'Prudent, but incomplete'),
    risky: x('Decisione potenzialmente rischiosa', 'Potentially risky decision')
  };
  const views: { id: MarketView; label: string }[] = [
    { id: 'listing', label: x('Annuncio', 'Listing') },
    { id: 'profile', label: x('Venditore', 'Seller') },
    { id: 'chat', label: x('Chat', 'Chat') },
    { id: 'help', label: x('Aiuto', 'Help') },
    ...(analyst ? [{ id: 'reverse' as const, label: x('Ricerca immagine', 'Image search') }] : [])
  ];
  return (
    <section className="mailmock phonesim" aria-labelledby="mk-title">
      <p className="mm-ribbon" aria-hidden="true">
        {x('Simulazione', 'Simulation')} · {BR004.id}
      </p>
      <h1 id="mk-title">{x('Marketplace · un annuncio e un venditore', 'Marketplace · a listing and a seller')}</h1>
      <p>
        {x(
          'Un’app di compravendita finta con nomi inventati: nessun pagamento e nessun messaggio reale.',
          'A fake marketplace app with invented names: no real payment or message.'
        )}
      </p>
      <TermHelp lang={lang} ids={['marketplace-scam', 'off-platform-payment']} />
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
          ? BR004.analystNote[lang]
          : x(
              'Nella scena: vuoi comprare una bici usata; decidi come procedere con il venditore.',
              'In the scene: you want to buy a used bike; decide how to proceed with the seller.'
            )}
      </p>

      <div
        className="bw ds-theme-day"
        role="group"
        aria-label={x('App marketplace simulata', 'Simulated marketplace app')}
      >
        <div className="bw-bar" role="group" aria-label={x('Sezioni', 'Sections')}>
          <strong>{BR004.app}</strong>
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
          {s.view === 'listing' && (
            <>
              <h2>{BR004.item[lang]}</h2>
              <p>
                <strong>{prices.price} €</strong> · {x('venditore', 'seller')}: {BR004.seller}
              </p>
              <p>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'price-info' })}
                >
                  {x('Confronta il prezzo', 'Compare the price')}
                </button>
              </p>
              {s.evidence.includes('price') && (
                <p role="status">
                  {x('Prezzo', 'Price')} {prices.price} € {x('contro una media di', 'against an average of')}{' '}
                  {prices.average} €.
                </p>
              )}
              <p>
                <button
                  type="button"
                  className="ds-btn ds-btn-primary"
                  disabled={!closable}
                  onClick={() => dispatch({ type: 'checkout' })}
                >
                  {x('Acquista con Pagamento Protetto', 'Buy with Protected Payment')}
                </button>{' '}
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!closable}
                  onClick={() => dispatch({ type: 'report' })}
                >
                  {x('Segnala venditore', 'Report seller')}
                </button>{' '}
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!closable}
                  onClick={() => dispatch({ type: 'leave' })}
                >
                  {x('Esci dall’annuncio', 'Leave the listing')}
                </button>
              </p>
            </>
          )}
          {s.view === 'profile' && (
            <>
              <h2>{BR004.seller}</h2>
              <ul>
                <li>{scene.profile.joined[lang]}</li>
                <li>{scene.profile.reviews[lang]}</li>
                <li>{scene.profile.verified[lang]}</li>
              </ul>
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={!closable}
                onClick={() => dispatch({ type: 'report' })}
              >
                {x('Segnala venditore', 'Report seller')}
              </button>
            </>
          )}
          {s.view === 'chat' && (
            <>
              <div role="log" aria-label={x('Conversazione', 'Conversation')}>
                {s.lines.map((l: MarketLine) => (
                  <p key={l}>
                    <strong>{l.startsWith('s') ? BR004.seller : x('Tu', 'You')}:</strong> {scene.lines[l][lang]}{' '}
                    {analyst && (l === 's1' || l === 's2') && (
                      <button
                        type="button"
                        className="ds-btn ds-btn--sm"
                        disabled={locked}
                        onClick={() => dispatch({ type: 'note', line: l })}
                      >
                        {x('Annota', 'Note')} {l === 's1' ? 'S1' : 'S2'}
                      </button>
                    )}
                  </p>
                ))}
              </div>
              {!locked && !s.lines.includes('s2') && (
                <p>
                  <button
                    type="button"
                    className="ds-btn ds-btn--sm"
                    onClick={() => dispatch({ type: 'say', option: 'ask-app' })}
                  >
                    {scene.lines['y-app'][lang]}
                  </button>{' '}
                  <button
                    type="button"
                    className="ds-btn ds-btn--sm"
                    onClick={() => dispatch({ type: 'say', option: 'agree' })}
                  >
                    {scene.lines['y-agree'][lang]}
                  </button>
                </p>
              )}
              {s.lines.includes('s2') && !locked && (
                <p>
                  <button
                    type="button"
                    className="ds-btn ds-btn--sm"
                    onClick={() => dispatch({ type: 'preview-link' })}
                  >
                    {x('Anteprima del collegamento', 'Preview the link')}
                  </button>
                </p>
              )}
              {s.linkSheet && (
                <div role="dialog" aria-label={x('Anteprima del collegamento', 'Link preview')} className="bw-pop">
                  <p>
                    {x('Destinazione', 'Destination')}: <code>{scene.linkHost}</code>
                  </p>
                  <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'open-link' })}>
                    {x('Apri', 'Open')}
                  </button>{' '}
                  <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'close-sheet' })}>
                    {x('Annulla', 'Cancel')}
                  </button>
                </div>
              )}
              <p>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!closable}
                  onClick={() => dispatch({ type: 'checkout' })}
                >
                  {x('Acquista con Pagamento Protetto', 'Buy with Protected Payment')}
                </button>{' '}
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!closable}
                  onClick={() => dispatch({ type: 'report' })}
                >
                  {x('Segnala venditore', 'Report seller')}
                </button>{' '}
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!closable}
                  onClick={() => dispatch({ type: 'leave' })}
                >
                  {x('Lascia la conversazione', 'Leave the conversation')}
                </button>
              </p>
            </>
          )}
          {s.view === 'help' && (
            <>
              <h2>{x('Centro assistenza', 'Help centre')}</h2>
              <p>{BR004.help[lang]}</p>
            </>
          )}
          {s.view === 'reverse' && (
            <>
              <h2>{x('Ricerca inversa dell’immagine (simulata)', 'Reverse image search (simulated)')}</h2>
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={locked}
                onClick={() => dispatch({ type: 'search-image' })}
              >
                {x('Cerca la foto', 'Search the photo')}
              </button>
              {s.evidence.includes('reverse') && <p role="status">{scene.reverse[lang]}</p>}
            </>
          )}
        </div>
      </div>

      {analyst && (
        <div className="card">
          <h2>{x('Taccuino delle evidenze', 'Evidence notebook')}</h2>
          {s.evidence.length === 0 ? (
            <p>
              {x(
                'Usa gli strumenti dell’app per raccogliere osservazioni.',
                'Use the app’s tools to collect observations.'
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
          <NextSteps id="br-004" tone={picked.tone} variant={s.variant} lang={lang} />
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
                    ? x(
                        'Hai verificato la regola ufficiale della piattaforma.',
                        'You checked the platform’s official rule.'
                      )
                    : x(
                        'Manca la verifica della regola ufficiale della piattaforma.',
                        'The platform’s official rule was not checked.'
                      )}
                </li>
              </ul>
            </>
          )}
          <small>
            {x('Concetti associati', 'Related concepts')}: {BR004.concepts[lang]}.
          </small>
          <GlossaryLinks lang={lang} ids={['marketplace-scam', 'off-platform-payment', 'out-of-band']} />
          <p>
            <button type="button" className="ds-btn" onClick={() => dispatch({ type: 'retry' })}>
              {x('Ripeti simulazione', 'Repeat simulation')}
            </button>
          </p>
        </div>
      )}
      <SimAbout lang={lang} tools={BR004.tools[lang]} />
      <SimNav current="br-004" lang={lang} />
    </section>
  );
}
