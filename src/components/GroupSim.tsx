import { useReducer } from 'react';
import type { Language } from '../types';
import { BR011, groupDecisionText, groupInspect, groupScene } from '../sim/br011';
import {
  canCloseGroup,
  decisionOfGroup,
  initialGroup,
  reduceGroup,
  reviewGroup,
  type GroupAction,
  type GroupView
} from '../sim/group';
import { AnalystNotebook, OutcomeCard, PerspectiveSwitch, TermHelp } from './SimParts';
import { SimAbout } from './SimAbout';
import { SimNav } from './SimNav';
import { startVariant } from '../sim/variant';
import { useRecordPractice } from './useRecordPractice';
import './BrowserSim.css';
import { simText } from '../i18n/simText';
import { GROUP_SIM_TEXT } from '../i18n/sim/groupSim';

export default function GroupSim({ lang }: { lang: Language }) {
  const t = simText(GROUP_SIM_TEXT, lang);
  const [s, dispatch] = useReducer(reduceGroup, undefined, () => initialGroup('citizen', startVariant('br-011')));
  const analyst = s.mode === 'analyst';
  const locked = !!s.ending;
  const closable = canCloseGroup(s);
  const decision = decisionOfGroup(s);
  const scene = groupScene(s.variant);
  useRecordPractice('br-011', decision ? groupDecisionText(s.variant, decision).tone : undefined, decision, s.variant);
  const views: { id: GroupView; label: string }[] = [
    { id: 'chat', label: t('group') },
    { id: 'member', label: t('giulias-card') },
    { id: 'contacts', label: t('contacts') }
  ];
  const btn = (label: string, type: GroupAction['type'], disabled = locked) => (
    <button
      type="button"
      className="ds-btn ds-btn--sm"
      disabled={disabled}
      onClick={() => dispatch({ type } as GroupAction)}
    >
      {label}
    </button>
  );
  return (
    <section className="mailmock phonesim" aria-labelledby="gr-title">
      <p className="mm-ribbon" aria-hidden="true">
        {t('simulation')} · {BR011.id}
      </p>
      <h1 id="gr-title">{t('a-message-in-the-parents-group')}</h1>
      <p>{t('a-fake-scene-with-invented-people')}</p>
      <TermHelp lang={lang} ids={['account-takeover', 'otp']} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>{analyst ? BR011.analystNote[lang] : t('in-the-scene-in-the-parents')}</p>

      <div className="bw ds-theme-day" role="group" aria-label={t('simulated-scene')}>
        <div className="bw-bar" role="group" aria-label={t('sections')}>
          <strong>{BR011.group[lang]}</strong>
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
          {s.view === 'chat' && (
            <>
              <div className="chat-head">
                <span className="bw-avatar chat-avatar" aria-hidden="true">
                  ◍
                </span>
                <p className="soc-note">{t('group-conversation')}</p>
              </div>
              <div role="log" className="chat-log" aria-label={t('group-conversation')}>
                <p className="chat-bubble chat-in">{scene.messages.group[lang]}</p>
                <p className="chat-bubble chat-in">{scene.messages.others[lang]}</p>
              </div>
              <p className="chat-replies">
                {btn(t('open-the-link-preview'), 'preview')}
                {btn(t('see-who-wrote-the-code'), 'read-others')}
              </p>
              {s.previewed && (
                <div role="dialog" aria-label={t('link-preview')} className="bw-pop">
                  <p>{scene.link[lang]}</p>
                  {btn(t('open-the-link'), 'open-link', false)} {btn(t('close'), 'close-preview', false)}
                </div>
              )}
              {s.evidence.includes('others') && <p role="status">{scene.others[lang]}</p>}
              <p>
                {btn(t('alert-the-admin-and-the-group'), 'alert', !closable)}{' '}
                {btn(t('leave-the-group'), 'leave', !closable)}
              </p>
            </>
          )}
          {s.view === 'member' && (
            <>
              <h2>{t('giulias-card')}</h2>
              <p>
                {btn(t('examine-the-message'), 'read-member')}{' '}
                {analyst && btn(t('time-and-device'), 'activity', locked || !s.evidence.includes('member'))}
              </p>
              {s.evidence.includes('member') && <p role="status">{scene.member[lang]}</p>}
              {s.evidence.includes('age') && <p role="status">{scene.age[lang]}</p>}
            </>
          )}
          {s.view === 'contacts' && (
            <>
              <h2>{t('contacts')}</h2>
              <p>{btn(t('call-giulia-saved-number'), 'call-saved')}</p>
              {s.evidence.includes('callback') && <p role="status">{scene.callback[lang]}</p>}
            </>
          )}
        </div>
      </div>

      {(analyst || s.evidence.length > 0) && (
        <AnalystNotebook
          key={s.mode}
          analyst={analyst}
          lang={lang}
          evidence={s.evidence}
          inspect={groupInspect(s.variant)}
          hypothesis={s.hypothesis}
          confidence={s.confidence}
          ended={locked}
          onHypothesis={(hypothesis, confidence) => dispatch({ type: 'hypothesize', hypothesis, confidence })}
        />
      )}
      {decision && (
        <OutcomeCard
          lang={lang}
          simId="br-011"
          variant={s.variant}
          decision={groupDecisionText(s.variant, decision)}
          concepts={BR011.concepts}
          terms={['account-takeover', 'otp', 'social-engineering', 'mfa']}
          review={reviewGroup(s)}
          independentLabel={{
            yes: [
              'Hai verificato chiamando Giulia sul numero salvato.',
              'You verified by calling Giulia on her saved number.'
            ],
            no: [
              'Manca la telefonata a Giulia sul numero salvato.',
              'The call to Giulia on her saved number is missing.'
            ]
          }}
          onRetry={() => dispatch({ type: 'retry' })}
        />
      )}
      <SimAbout lang={lang} tools={BR011.tools[lang]} />
      <SimNav current="br-011" lang={lang} />
    </section>
  );
}
