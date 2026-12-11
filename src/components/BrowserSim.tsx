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
import { simText } from '../i18n/simText';
import { BROWSER_SIM_TEXT } from '../i18n/sim/browserSim';

const hypotheses: Hypothesis[] = ['suspicious', 'legitimate', 'insufficient'];
const confidences: Confidence[] = ['low', 'medium', 'high'];

export default function BrowserSim({ lang }: { lang: Language }) {
  const t = simText(BROWSER_SIM_TEXT, lang);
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
    appropriate: t('appropriate-decision'),
    incomplete: t('prudent-but-incomplete'),
    risky: t('potentially-risky-decision')
  };
  return (
    <section className="mailmock phonesim" aria-labelledby="bw-title">
      <p className="mm-ribbon" aria-hidden="true">
        {t('simulation')} · {BR003.id}
      </p>
      <h1 id="bw-title">{t('virtual-browser-ad-and-portal')}</h1>
      <p>{t('a-fake-browser-with-invented-sites')}</p>
      <TermHelp lang={lang} ids={['phishing', 'lookalike-domain']} />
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
      <p>{analyst ? BR003.analystNote[lang] : t('in-the-scene-choose-how-to')}</p>

      <div className="bw ds-theme-day" role="group" aria-label={t('simulated-browser')}>
        <div className="bw-tabs" aria-hidden="true">
          <span className="bw-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="bw-tab">{s.view === 'serp' ? BR003.query : BR003.bank}</span>
        </div>
        <div className="bw-bar">
          <button
            type="button"
            className="ds-btn ds-btn--sm"
            disabled={locked || s.view === 'serp'}
            onClick={() => dispatch({ type: 'back' })}
            aria-label={t('back-to-results')}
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
              {t('address')}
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
              {t('go')}
            </button>
          </form>
          <button
            type="button"
            className="ds-btn ds-btn--sm"
            aria-expanded={s.infoOpen}
            disabled={locked || !onPortal}
            onClick={() => dispatch({ type: 'page-info' })}
          >
            {t('page-info')}
          </button>
          <button
            type="button"
            className="ds-btn ds-btn--sm"
            aria-expanded={s.pwmOpen}
            disabled={locked || !onPortal}
            onClick={() => dispatch({ type: 'password-manager' })}
          >
            {t('passwords')}
          </button>
          {analyst && (
            <button
              type="button"
              className="ds-btn ds-btn--sm"
              disabled={locked || !onPortal}
              onClick={() => dispatch({ type: 'lookup' })}
            >
              {t('domain-age')}
            </button>
          )}
        </div>
        <div className="bw-marks" role="group" aria-label={t('bookmarks')}>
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
                {t('results-for')}: <q>{BR003.query}</q>
              </p>
              <div className="bw-result">
                <small className="bw-url-line">
                  <span className="bw-sponsor">{t('sponsored')}</span> {ad.shownUrl}
                </small>
                <button
                  type="button"
                  className="soc-row-sel bw-link"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'open-ad' })}
                >
                  {ad.title[lang]}
                </button>
                <small>{ad.snippet[lang]}</small>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm bw-why"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'ad-info' })}
                >
                  ⋮ {t('why-am-i-seeing-this-ad')}
                </button>
                {s.evidence.includes('ad') && <p role="status">{ad.info[lang]}</p>}
              </div>
              <div className="bw-result">
                <small className="bw-url-line">{BR003.organic.shownUrl}</small>
                <button
                  type="button"
                  className="soc-row-sel bw-link"
                  disabled={locked}
                  onClick={() => dispatch({ type: 'open-organic' })}
                >
                  {BR003.organic.title[lang]}
                </button>
                <small>{BR003.organic.snippet[lang]}</small>
              </div>
              <p>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!canClose(s)}
                  onClick={() => dispatch({ type: 'report' })}
                >
                  {t('report-ad')}
                </button>{' '}
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!canClose(s)}
                  onClick={() => dispatch({ type: 'leave' })}
                >
                  {t('close-the-tab')}
                </button>
              </p>
            </>
          )}
          {onPortal && (
            <>
              <h2>
                {BR003.bank} — {t('sign-in')}
              </h2>
              <p className="soc-note">{t('demonstration-fields-enter-no-real-data')}</p>
              <div className="bw-form">
                <label>
                  {t('user')}
                  <input
                    type="text"
                    value={s.view === 'official' && s.pwmOpen ? 'cliente.demo' : ''}
                    readOnly
                    placeholder="—"
                  />
                </label>
                <label>
                  {t('password')}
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
                  {t('sign-in')}
                </button>
                {s.view === 'fake' && (
                  <button
                    type="button"
                    className="ds-btn ds-btn--sm"
                    disabled={!canClose(s)}
                    onClick={() => dispatch({ type: 'leave' })}
                  >
                    {t('close-the-tab')}
                  </button>
                )}
              </div>
            </>
          )}
          {s.view === 'notfound' && <p>{t('page-not-found-simulated')}</p>}
        </div>
      </div>

      {analyst && (
        <div className="card">
          <h2>{t('evidence-notebook')}</h2>
          {s.evidence.length === 0 ? (
            <p>{t('use-the-browser-tools-to-collect')}</p>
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
          <Continuation id="br-003" decision={decision} variant={s.variant} lang={lang} />
          <NextSteps id="br-003" tone={picked.tone} variant={s.variant} lang={lang} />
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
                    ? t('you-verified-through-an-independent-channel')
                    : t('an-independent-channel-check-is-missing')}
                </li>
              </ul>
            </>
          )}
          <small>
            {t('related-concepts')}: {BR003.concepts[lang]}.
          </small>
          <GlossaryLinks lang={lang} ids={['phishing', 'lookalike-domain', 'out-of-band']} />
          <p>
            <button type="button" className="ds-btn" onClick={() => dispatch({ type: 'retry' })}>
              {t('repeat-simulation')}
            </button>
          </p>
        </div>
      )}
      <SimAbout lang={lang} tools={BR003.tools[lang]} />
      <SimNav current="br-003" lang={lang} />
    </section>
  );
}
