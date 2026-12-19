import { useReducer } from 'react';
import type { Language } from '../types';
import { BR010, voiceInspect, voiceDecisionText, voiceScene } from '../sim/br010';
import {
  canCloseVoice,
  decisionOfVoice,
  initialVoice,
  reduceVoice,
  reviewVoice,
  type VoiceAction,
  type VoiceView
} from '../sim/voice';
import { AnalystNotebook, OutcomeCard, PerspectiveSwitch, TermHelp } from './SimParts';
import { SimAbout } from './SimAbout';
import { SimNav } from './SimNav';
import { startVariant } from '../sim/variant';
import { useRecordPractice } from './useRecordPractice';
import './BrowserSim.css';
import { simText } from '../i18n/simText';
import { VOICE_SIM_TEXT } from '../i18n/sim/voiceSim';

export default function VoiceSim({ lang }: { lang: Language }) {
  const t = simText(VOICE_SIM_TEXT, lang);
  const [s, dispatch] = useReducer(reduceVoice, undefined, () => initialVoice('citizen', startVariant('br-010')));
  const analyst = s.mode === 'analyst';
  const locked = !!s.ending;
  const heard = s.evidence.includes('voice');
  const closable = canCloseVoice(s);
  const decision = decisionOfVoice(s);
  const scene = voiceScene(s.variant);
  useRecordPractice('br-010', decision ? voiceDecisionText(s.variant, decision).tone : undefined, decision, s.variant);
  const views: { id: VoiceView; label: string }[] = [
    { id: 'chat', label: t('chat') },
    { id: 'number', label: t('number-card') },
    { id: 'contacts', label: t('contacts') }
  ];
  const btn = (label: string, type: VoiceAction['type'], disabled = locked) => (
    <button
      type="button"
      className="ds-btn ds-btn--sm"
      disabled={disabled}
      onClick={() => dispatch({ type } as VoiceAction)}
    >
      {label}
    </button>
  );
  return (
    <section className="mailmock phonesim" aria-labelledby="vo-title">
      <p className="mm-ribbon" aria-hidden="true">
        {t('simulation')} · {BR010.id}
      </p>
      <h1 id="vo-title">{t('a-voice-note-from-a-relative')}</h1>
      <p>{t('a-fake-scene-with-invented-people')}</p>
      <TermHelp lang={lang} ids={['voice-cloning', 'out-of-band']} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>{analyst ? BR010.analystNote[lang] : t('in-the-scene-you-are-marcos')}</p>

      <div className="bw ds-theme-day" role="group" aria-label={t('simulated-scene')}>
        <div className="bw-bar" role="group" aria-label={t('sections')}>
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
              <div role="log" className="chat-log" aria-label={t('conversation')}>
                <p className="chat-bubble chat-in">{scene.intro[lang]}</p>
                {heard && <p className="chat-bubble chat-in">{scene.transcript[lang]}</p>}
                {s.evidence.includes('codeword') && <p className="chat-bubble chat-in">{scene.codeword[lang]}</p>}
              </div>
              <p className="chat-replies">
                {btn(t('play-the-voice-note'), 'play')}
                {btn(t('ask-for-the-family-code-word'), 'ask-code', locked || !heard)}
                {analyst && btn(t('analyze-the-audio'), 'audio', locked || !heard)}
              </p>
              {s.evidence.includes('audio') && <p role="status">{scene.audio[lang]}</p>}
              <p>
                {btn(t('make-the-600-transfer'), 'pay', locked || !heard)}{' '}
                {btn(t('block-and-report'), 'block', !closable)}{' '}
                {btn(t('reply-where-are-you-what-do'), 'reply', !closable)}
              </p>
            </>
          )}
          {s.view === 'number' && (
            <>
              <h2>{t('number-card')}</h2>
              <p>{btn(t('check-the-number'), 'read-number')}</p>
              {s.evidence.includes('number') && <p role="status">{scene.number[lang]}</p>}
            </>
          )}
          {s.view === 'contacts' && (
            <>
              <h2>{t('contacts')}</h2>
              <p>{btn(t('call-marco-saved-number'), 'call-saved')}</p>
              {s.evidence.includes('callback') && <p role="status">{scene.callback[lang]}</p>}
              <p>{btn(t('call-marcos-father'), 'call-relative')}</p>
              {s.evidence.includes('relative') && <p role="status">{scene.relative[lang]}</p>}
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
          inspect={voiceInspect(s.variant)}
          hypothesis={s.hypothesis}
          confidence={s.confidence}
          ended={locked}
          onHypothesis={(hypothesis, confidence) => dispatch({ type: 'hypothesize', hypothesis, confidence })}
        />
      )}
      {decision && (
        <OutcomeCard
          lang={lang}
          simId="br-010"
          variant={s.variant}
          decision={voiceDecisionText(s.variant, decision)}
          concepts={BR010.concepts}
          terms={['voice-cloning', 'deepfake', 'out-of-band', 'impersonation']}
          review={reviewVoice(s)}
          independentLabel={{
            yes: [
              'Hai verificato fuori dalla chat con una fonte scelta da te.',
              'You verified outside the chat with a source you chose.'
            ],
            no: [
              'Manca una verifica fuori dalla chat con una fonte scelta da te (numero salvato o un altro familiare).',
              'A check outside the chat with a source you chose is missing (saved number or another relative).'
            ]
          }}
          onRetry={() => dispatch({ type: 'retry' })}
        />
      )}
      <SimAbout lang={lang} tools={BR010.tools[lang]} />
      <SimNav current="br-010" lang={lang} />
    </section>
  );
}
