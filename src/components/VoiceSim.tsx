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

export default function VoiceSim({ lang }: { lang: Language }) {
  const x = (it: string, en: string) => (lang === 'it' ? it : en);
  const [s, dispatch] = useReducer(reduceVoice, undefined, () => initialVoice('citizen', startVariant('br-010')));
  const analyst = s.mode === 'analyst';
  const locked = !!s.ending;
  const heard = s.evidence.includes('voice');
  const closable = canCloseVoice(s);
  const decision = decisionOfVoice(s);
  const scene = voiceScene(s.variant);
  useRecordPractice('br-010', decision ? voiceDecisionText(s.variant, decision).tone : undefined, decision, s.variant);
  const views: { id: VoiceView; label: string }[] = [
    { id: 'chat', label: x('Chat', 'Chat') },
    { id: 'number', label: x('Scheda del numero', 'Number card') },
    { id: 'contacts', label: x('Rubrica', 'Contacts') }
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
        {x('Simulazione', 'Simulation')} · {BR010.id}
      </p>
      <h1 id="vo-title">{x('Una nota vocale da un familiare', 'A voice note from a relative')}</h1>
      <p>
        {x(
          'Una scena finta con persone e numeri inventati: nessun audio viene riprodotto, nessun messaggio parte e nessun pagamento avviene.',
          'A fake scene with invented people and numbers: no audio is played, no message is sent and no payment happens.'
        )}
      </p>
      <TermHelp lang={lang} ids={['voice-cloning', 'out-of-band']} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>
        {analyst
          ? BR010.analystNote[lang]
          : x(
              'Nella scena: sei la nonna di Marco e ricevi una nota vocale con la sua voce da un numero che non conosci.',
              'In the scene: you are Marco’s grandmother and you receive a voice note in his voice from a number you do not know.'
            )}
      </p>

      <div className="bw ds-theme-day" role="group" aria-label={x('Scena simulata', 'Simulated scene')}>
        <div className="bw-bar" role="group" aria-label={x('Sezioni', 'Sections')}>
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
              <div role="log" className="chat-log" aria-label={x('Conversazione', 'Conversation')}>
                <p className="chat-bubble chat-in">{scene.intro[lang]}</p>
                {heard && <p className="chat-bubble chat-in">{scene.transcript[lang]}</p>}
                {s.evidence.includes('codeword') && <p className="chat-bubble chat-in">{scene.codeword[lang]}</p>}
              </div>
              <p className="chat-replies">
                {btn(x('Ascolta la nota vocale', 'Play the voice note'), 'play')}
                {btn(
                  x('Chiedi la parola d’ordine di famiglia', 'Ask for the family code word'),
                  'ask-code',
                  locked || !heard
                )}
                {analyst && btn(x('Analizza l’audio', 'Analyze the audio'), 'audio', locked || !heard)}
              </p>
              {s.evidence.includes('audio') && <p role="status">{scene.audio[lang]}</p>}
              <p>
                {btn(x('Fai il bonifico da 600 €', 'Make the €600 transfer'), 'pay', locked || !heard)}{' '}
                {btn(x('Blocca e segnala', 'Block and report'), 'block', !closable)}{' '}
                {btn(
                  x('Rispondi «Dove sei? Cosa serve?»', 'Reply “Where are you? What do you need?”'),
                  'reply',
                  !closable
                )}
              </p>
            </>
          )}
          {s.view === 'number' && (
            <>
              <h2>{x('Scheda del numero', 'Number card')}</h2>
              <p>{btn(x('Controlla il numero', 'Check the number'), 'read-number')}</p>
              {s.evidence.includes('number') && <p role="status">{scene.number[lang]}</p>}
            </>
          )}
          {s.view === 'contacts' && (
            <>
              <h2>{x('Rubrica', 'Contacts')}</h2>
              <p>{btn(x('Chiama Marco (numero salvato)', 'Call Marco (saved number)'), 'call-saved')}</p>
              {s.evidence.includes('callback') && <p role="status">{scene.callback[lang]}</p>}
              <p>{btn(x('Chiama il padre di Marco', 'Call Marco’s father'), 'call-relative')}</p>
              {s.evidence.includes('relative') && <p role="status">{scene.relative[lang]}</p>}
            </>
          )}
        </div>
      </div>

      {analyst && (
        <AnalystNotebook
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
