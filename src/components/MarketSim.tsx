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
import { simText } from '../i18n/simText';
import { MARKET_SIM_TEXT } from '../i18n/sim/marketSim';

const hypotheses: Hypothesis[] = ['suspicious', 'legitimate', 'insufficient'];
const confidences: Confidence[] = ['low', 'medium', 'high'];

export default function MarketSim({ lang }: { lang: Language }) {
  const t = simText(MARKET_SIM_TEXT, lang);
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
    appropriate: t('appropriate-decision'),
    incomplete: t('prudent-but-incomplete'),
    risky: t('potentially-risky-decision')
  };
  const views: { id: MarketView; label: string }[] = [
    { id: 'listing', label: t('listing') },
    { id: 'profile', label: t('seller') },
    { id: 'chat', label: t('chat') },
    { id: 'help', label: t('help') },
    ...(analyst ? [{ id: 'reverse' as const, label: t('image-search') }] : [])
  ];
  return (
    <section className="mailmock phonesim" aria-labelledby="mk-title">
      <p className="mm-ribbon" aria-hidden="true">
        {t('simulation')} · {BR004.id}
      </p>
      <h1 id="mk-title">{t('marketplace-a-listing-and-a-seller')}</h1>
      <p>{t('a-fake-marketplace-app-with-invented')}</p>
      <TermHelp lang={lang} ids={['marketplace-scam', 'off-platform-payment']} />
      <div role="group" aria-label={t('perspective')} className="lab-tracks">
        {(['citizen', 'analyst'] as const).map((m) => (
          <button
            key={m}
            type="button"
            className="ds-btn ds-btn--sm"
            aria-pressed={s.mode === m}
            onClick={() => dispatch({ type: 'mode', mode: m })}
          >
            {m === 'citizen' ? t('in-the-scene') : t('look-like-an-analyst')}
          </button>
        ))}
      </div>
      <p>{analyst ? BR004.analystNote[lang] : t('in-the-scene-you-want-to')}</p>

      <div className="bw ds-theme-day" role="group" aria-label={t('simulated-marketplace-app')}>
        <div className="bw-bar" role="group" aria-label={t('sections')}>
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
                <strong>{prices.price} €</strong> · {t('seller-2')}: {BR004.seller}
              </p>
              <p>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'price-info' })}
                >
                  {t('compare-the-price')}
                </button>
              </p>
              {s.evidence.includes('price') && (
                <p role="status">
                  {t('price')} {prices.price} € {t('against-an-average-of')} {prices.average} €.
                </p>
              )}
              <p>
                <button
                  type="button"
                  className="ds-btn ds-btn-primary"
                  disabled={!closable}
                  onClick={() => dispatch({ type: 'checkout' })}
                >
                  {t('buy-with-protected-payment')}
                </button>{' '}
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!closable}
                  onClick={() => dispatch({ type: 'report' })}
                >
                  {t('report-seller')}
                </button>{' '}
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!closable}
                  onClick={() => dispatch({ type: 'leave' })}
                >
                  {t('leave-the-listing')}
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
                {t('report-seller')}
              </button>
            </>
          )}
          {s.view === 'chat' && (
            <>
              <div role="log" aria-label={t('conversation')}>
                {s.lines.map((l: MarketLine) => (
                  <p key={l}>
                    <strong>{l.startsWith('s') ? BR004.seller : t('you')}:</strong> {scene.lines[l][lang]}{' '}
                    {analyst && (l === 's1' || l === 's2') && (
                      <button
                        type="button"
                        className="ds-btn ds-btn--sm"
                        disabled={locked}
                        onClick={() => dispatch({ type: 'note', line: l })}
                      >
                        {t('note')} {l === 's1' ? 'S1' : 'S2'}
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
                    {t('preview-the-link')}
                  </button>
                </p>
              )}
              {s.linkSheet && (
                <div role="dialog" aria-label={t('link-preview')} className="bw-pop">
                  <p>
                    {t('destination')}: <code>{scene.linkHost}</code>
                  </p>
                  <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'open-link' })}>
                    {t('open')}
                  </button>{' '}
                  <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'close-sheet' })}>
                    {t('cancel')}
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
                  {t('buy-with-protected-payment')}
                </button>{' '}
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!closable}
                  onClick={() => dispatch({ type: 'report' })}
                >
                  {t('report-seller')}
                </button>{' '}
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!closable}
                  onClick={() => dispatch({ type: 'leave' })}
                >
                  {t('leave-the-conversation')}
                </button>
              </p>
            </>
          )}
          {s.view === 'help' && (
            <>
              <h2>{t('help-centre')}</h2>
              <p>{BR004.help[lang]}</p>
            </>
          )}
          {s.view === 'reverse' && (
            <>
              <h2>{t('reverse-image-search-simulated')}</h2>
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={locked}
                onClick={() => dispatch({ type: 'search-image' })}
              >
                {t('search-the-photo')}
              </button>
              {s.evidence.includes('reverse') && <p role="status">{scene.reverse[lang]}</p>}
            </>
          )}
        </div>
      </div>

      {analyst && (
        <div className="card">
          <h2>{t('evidence-notebook')}</h2>
          {s.evidence.length === 0 ? (
            <p>{t('use-the-apps-tools-to-collect')}</p>
          ) : (
            <ul>
              {s.evidence.map((e) => (
                <li key={e}>
                  <strong>{inspect[e].title[lang]}:</strong> {inspect[e].observation[lang]}{' '}
                  <small>
                    ({t('what-cannot-be-inferred')}: {inspect[e].limit[lang]})
                  </small>
                </li>
              ))}
            </ul>
          )}
          {s.evidence.length > 0 && !s.ending && (
            <fieldset>
              <legend>{t('hypothesis')}</legend>
              {hypotheses.map((h) => (
                <label key={h} className="assess-option">
                  <input type="radio" name="hyp" checked={draft.h === h} onChange={() => setDraft({ ...draft, h })} />{' '}
                  {h === 'suspicious'
                    ? t('suspicious-to-verify')
                    : h === 'legitimate'
                      ? t('probably-legitimate')
                      : t('insufficient-data')}
                </label>
              ))}
              <label>
                {t('confidence')}{' '}
                <select value={draft.c} onChange={(e) => setDraft({ ...draft, c: e.target.value as Confidence })}>
                  {confidences.map((c) => (
                    <option key={c} value={c}>
                      {c === 'low' ? t('low') : c === 'medium' ? t('medium') : t('high')}
                    </option>
                  ))}
                </select>
              </label>{' '}
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                onClick={() => dispatch({ type: 'hypothesize', hypothesis: draft.h, confidence: draft.c })}
              >
                {t('record-the-hypothesis')}
              </button>
              {s.hypothesis && (
                <p role="status">
                  {t('hypothesis-recorded')}: <strong>{s.hypothesis}</strong> ({s.confidence})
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
              <h3>{t('analyst-review')}</h3>
              <ul>
                <li>{review.calibrated ? t('calibrated-confidence') : t('confidence-too-high-for-the-evidence')}</li>
                <li>
                  {review.hypothesisOk
                    ? t('the-hypothesis-stays-a-hypothesis-not')
                    : t('a-legitimacy-hypothesis-is-not-supported')}
                </li>
                <li>
                  {review.independent
                    ? t('you-checked-the-platforms-official-rule')
                    : t('the-platforms-official-rule-was-not')}
                </li>
              </ul>
            </>
          )}
          <small>
            {t('related-concepts')}: {BR004.concepts[lang]}.
          </small>
          <GlossaryLinks lang={lang} ids={['marketplace-scam', 'off-platform-payment', 'out-of-band']} />
          <p>
            <button type="button" className="ds-btn" onClick={() => dispatch({ type: 'retry' })}>
              {t('repeat-simulation')}
            </button>
          </p>
        </div>
      )}
      <SimAbout lang={lang} tools={BR004.tools[lang]} />
      <SimNav current="br-004" lang={lang} />
    </section>
  );
}
