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
import { simText } from '../i18n/simText';
import { CALL_SIM_TEXT } from '../i18n/sim/callSim';

const hypotheses: Hypothesis[] = ['suspicious', 'legitimate', 'insufficient'];
const confidences: Confidence[] = ['low', 'medium', 'high'];

export default function CallSim({ lang }: { lang: Language }) {
  const t = simText(CALL_SIM_TEXT, lang);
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
    appropriate: t('appropriate-decision'),
    incomplete: t('prudent-but-incomplete'),
    risky: t('potentially-risky-decision')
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
        {t('caller-info')}
      </button>
      {callerInfo && <p className="ph-info">{scene.inspect.callerid.observation[lang]}</p>}
    </>
  );
  return (
    <section className="mailmock phonesim" aria-labelledby="callsim-title">
      <p className="mm-ribbon" aria-hidden="true">
        {t('simulation')} · {BR002.id}
      </p>
      <h1 id="callsim-title">{t('virtual-phone-fraud-team-call')}</h1>
      <p>{t('a-fake-phone-with-invented-numbers')}</p>
      <TermHelp lang={lang} ids={['vishing', 'out-of-band']} />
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
      <p>{analyst ? BR002.analystNote[lang] : t('in-the-scene-recognise-the-risk')}</p>

      <div className="phone ds-theme-day phone-sms ph-os" role="group" aria-label={t('simulated-phone')}>
        <div className="ph-status" aria-hidden="true">
          <span>10:41</span>
          <span>{t('simulated')}</span>
        </div>

        {s.screen === 'ringing' && (
          <div className="ph-lock">
            <p>{t('incoming-call')}</p>
            {callerBlock}
            <p>
              <button type="button" className="ds-btn ds-btn-primary" onClick={() => dispatch({ type: 'answer' })}>
                {t('answer')}
              </button>{' '}
              <button type="button" className="ds-btn" onClick={() => dispatch({ type: 'decline' })}>
                {t('decline')}
              </button>
            </p>
          </div>
        )}

        {s.screen === 'call' && (
          <div className="ph-pane">
            {callerBlock}
            <div role="log" aria-label={t('call-transcript')} className="ph-transcript-box">
              {s.lines.map((id: LineId, i) => {
                const caller = id.startsWith('c');
                return (
                  <p key={i}>
                    <strong>{caller ? t('caller') : t('you')}:</strong> {scene.lines[id][lang]}{' '}
                    {analyst && caller && !locked && (
                      <button
                        type="button"
                        className="ds-btn ds-btn--sm"
                        onClick={() => dispatch({ type: 'note', line: id })}
                      >
                        {s.evidence.includes(id === 'c1' ? 'otp' : 'pressure') ? '✓ ' + t('noted') : t('note')}
                      </button>
                    )}
                  </p>
                );
              })}
            </div>
            <div className="ph-actions" role="group" aria-label={t('what-do-you-say')}>
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={locked}
                onClick={() => dispatch({ type: 'say', option: 'code' })}
              >
                {t('i-provide-what-the-caller-asks')}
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
                {t('hang-up')}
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
              {t('call-log')}
            </button>
            <button
              type="button"
              className="ph-app"
              disabled={locked}
              onClick={() => dispatch({ type: 'go', screen: 'contacts' })}
            >
              <span aria-hidden="true">R</span>
              {t('contacts')}
            </button>
            <button
              type="button"
              className="ph-app"
              disabled={locked}
              onClick={() => dispatch({ type: 'go', screen: 'bank' })}
            >
              <span aria-hidden="true">B</span>
              {t('bank-app')}
            </button>
            <button
              type="button"
              className="ph-app"
              disabled={!canClose(s)}
              onClick={() => dispatch({ type: 'dismiss' })}
            >
              <span aria-hidden="true">✕</span>
              {t('do-nothing-more')}
            </button>
          </div>
        )}

        {s.screen === 'log' && (
          <div className="ph-pane">
            <h2>{t('call-log')}</h2>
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
                {t('info')}
              </button>{' '}
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={!canClose(s)}
                onClick={() => dispatch({ type: 'recall' })}
              >
                {t('call-back')}
              </button>{' '}
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={!canClose(s)}
                onClick={() => dispatch({ type: 'report' })}
              >
                {t('report-and-block')}
              </button>
              {callerInfo && <p className="ph-info">{scene.inspect.callerid.observation[lang]}</p>}
            </div>
          </div>
        )}

        {s.screen === 'contacts' && (
          <div className="ph-pane">
            <h2>{t('contacts')}</h2>
            <div className="ph-card">
              <p>
                <b>{BR002.bank}</b> — {t('number-on-the-back-of-the')}
                <br />
                <small>{BR002.officialNumber}</small>
              </p>
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={locked}
                onClick={() => dispatch({ type: 'call-official' })}
              >
                {t('call')}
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
                  {t('reject-the-transfer')}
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
          <h2>{t('evidence-notebook')}</h2>
          {s.evidence.length === 0 ? (
            <p>{t('note-the-calls-phrases-and-use')}</p>
          ) : (
            <ul>
              {s.evidence.map((e) => (
                <li key={e}>
                  <strong>{scene.inspect[e].title[lang]}:</strong> {scene.inspect[e].observation[lang]}{' '}
                  <small>
                    ({t('what-cannot-be-inferred')}: {scene.inspect[e].limit[lang]})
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
          <NextSteps id="br-002" tone={picked.tone} variant={s.variant} lang={lang} />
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
            {t('related-concepts')}: {BR002.concepts[lang]}.
          </small>
          <GlossaryLinks lang={lang} ids={['vishing', 'out-of-band', 'voice-cloning']} />
          <p>
            <button type="button" className="ds-btn" onClick={() => dispatch({ type: 'retry' })}>
              {t('repeat-simulation')}
            </button>
          </p>
        </div>
      )}
      <SimAbout lang={lang} tools={BR002.tools[lang]} />
      <SimNav current="br-002" lang={lang} />
    </section>
  );
}
