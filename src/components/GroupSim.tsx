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

export default function GroupSim({ lang }: { lang: Language }) {
  const x = (it: string, en: string) => (lang === 'it' ? it : en);
  const [s, dispatch] = useReducer(reduceGroup, undefined, () => initialGroup('citizen', startVariant('br-011')));
  const analyst = s.mode === 'analyst';
  const locked = !!s.ending;
  const closable = canCloseGroup(s);
  const decision = decisionOfGroup(s);
  const scene = groupScene(s.variant);
  useRecordPractice('br-011', decision ? groupDecisionText(s.variant, decision).tone : undefined, decision, s.variant);
  const views: { id: GroupView; label: string }[] = [
    { id: 'chat', label: x('Gruppo', 'Group') },
    { id: 'member', label: x('Scheda di Giulia', 'Giulia’s card') },
    { id: 'contacts', label: x('Rubrica', 'Contacts') }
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
        {x('Simulazione', 'Simulation')} · {BR011.id}
      </p>
      <h1 id="gr-title">{x('Un messaggio nel gruppo dei genitori', 'A message in the parents’ group')}</h1>
      <p>
        {x(
          'Una scena finta con persone e domini inventati: nessun messaggio parte e nessun collegamento si apre.',
          'A fake scene with invented people and domains: no message is sent and no link opens.'
        )}
      </p>
      <TermHelp lang={lang} ids={['account-takeover', 'otp']} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>
        {analyst
          ? BR011.analystNote[lang]
          : x(
              'Nella scena: nel gruppo dei genitori una persona che conosci chiede un voto e un codice.',
              'In the scene: in the parents’ group someone you know asks for a vote and a code.'
            )}
      </p>

      <div className="bw ds-theme-day" role="group" aria-label={x('Scena simulata', 'Simulated scene')}>
        <div className="bw-bar" role="group" aria-label={x('Sezioni', 'Sections')}>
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
              <div role="log" className="chat-log" aria-label={x('Conversazione di gruppo', 'Group conversation')}>
                <p className="chat-bubble chat-in">{scene.messages.group[lang]}</p>
                <p className="chat-bubble chat-in">{scene.messages.others[lang]}</p>
              </div>
              <p className="chat-replies">
                {btn(x('Apri l’anteprima del collegamento', 'Open the link preview'), 'preview')}
                {btn(x('Controlla chi ha scritto il codice', 'See who wrote the code'), 'read-others')}
              </p>
              {s.previewed && (
                <div role="dialog" aria-label={x('Anteprima del collegamento', 'Link preview')} className="bw-pop">
                  <p>{scene.link[lang]}</p>
                  {btn(x('Apri il collegamento', 'Open the link'), 'open-link', false)}{' '}
                  {btn(x('Chiudi', 'Close'), 'close-preview', false)}
                </div>
              )}
              {s.evidence.includes('others') && <p role="status">{scene.others[lang]}</p>}
              <p>
                {btn(x('Avvisa l’amministratore e il gruppo', 'Alert the admin and the group'), 'alert', !closable)}{' '}
                {btn(x('Esci dal gruppo', 'Leave the group'), 'leave', !closable)}
              </p>
            </>
          )}
          {s.view === 'member' && (
            <>
              <h2>{x('Scheda di Giulia', 'Giulia’s card')}</h2>
              <p>
                {btn(x('Esamina il messaggio', 'Examine the message'), 'read-member')}{' '}
                {analyst &&
                  btn(
                    x('Orario e dispositivo', 'Time and device'),
                    'activity',
                    locked || !s.evidence.includes('member')
                  )}
              </p>
              {s.evidence.includes('member') && <p role="status">{scene.member[lang]}</p>}
              {s.evidence.includes('age') && <p role="status">{scene.age[lang]}</p>}
            </>
          )}
          {s.view === 'contacts' && (
            <>
              <h2>{x('Rubrica', 'Contacts')}</h2>
              <p>{btn(x('Chiama Giulia (numero salvato)', 'Call Giulia (saved number)'), 'call-saved')}</p>
              {s.evidence.includes('callback') && <p role="status">{scene.callback[lang]}</p>}
            </>
          )}
        </div>
      </div>

      {analyst && (
        <AnalystNotebook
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
