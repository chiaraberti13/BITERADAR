import { useReducer } from 'react';
import type { Language } from '../types';
import { BR005, chatDecisionText, chatInspect, chatScene, type ChatLine } from '../sim/br005';
import { canClose, decisionOfChat, initialChat, reduceChat, reviewChat, type ChatView } from '../sim/chatapp';
import { AnalystNotebook, OutcomeCard, PerspectiveSwitch, TermHelp } from './SimParts';
import { SimAbout } from './SimAbout';
import { SimNav } from './SimNav';
import { startVariant } from '../sim/variant';
import { useRecordPractice } from './useRecordPractice';
import './BrowserSim.css';

export default function ChatSim({ lang }: { lang: Language }) {
  const x = (it: string, en: string) => (lang === 'it' ? it : en);
  const [s, dispatch] = useReducer(reduceChat, undefined, () => initialChat('citizen', startVariant('br-005')));
  const analyst = s.mode === 'analyst';
  const locked = !!s.ending;
  const closable = canClose(s);
  const asked = s.lines.includes('m2') || s.lines.includes('m3');
  const decision = decisionOfChat(s);
  const scene = chatScene(s.variant);
  useRecordPractice('br-005', decision ? chatDecisionText(s.variant, decision).tone : undefined, decision, s.variant);
  const views: { id: ChatView; label: string }[] = [
    { id: 'chat', label: x('Chat', 'Chat') },
    { id: 'info', label: x('Scheda contatto', 'Contact card') },
    { id: 'contacts', label: x('Rubrica', 'Contacts') }
  ];
  return (
    <section className="mailmock phonesim" aria-labelledby="ch-title">
      <p className="mm-ribbon" aria-hidden="true">
        {x('Simulazione', 'Simulation')} · {BR005.id}
      </p>
      <h1 id="ch-title">{x('App di messaggistica · un numero nuovo', 'Messaging app · a new number')}</h1>
      <p>
        {x(
          'Un’app di chat finta con numeri e nomi inventati: nessun messaggio, chiamata o bonifico è reale.',
          'A fake chat app with invented numbers and names: no message, call or transfer is real.'
        )}
      </p>
      <TermHelp lang={lang} ids={['impersonation', 'out-of-band']} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>
        {analyst
          ? BR005.analystNote[lang]
          : x(
              'Nella scena: ricevi un messaggio da un numero nuovo che si presenta come tua madre.',
              'In the scene: you receive a message from a new number presenting itself as your mother.'
            )}
      </p>

      <div
        className="bw ds-theme-day"
        role="group"
        aria-label={x('App di messaggistica simulata', 'Simulated messaging app')}
      >
        <div className="bw-bar" role="group" aria-label={x('Sezioni', 'Sections')}>
          <strong>{BR005.app}</strong>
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
              <p className="soc-note">
                {x('Conversazione con', 'Conversation with')} <code>{BR005.newNumber}</code>
              </p>
              <div role="log" className="chat-log" aria-label={x('Conversazione', 'Conversation')}>
                {s.lines.map((l: ChatLine) => (
                  <p key={l} className={l.startsWith('m') ? 'chat-bubble chat-in' : 'chat-bubble chat-out'}>
                    <strong>{l.startsWith('m') ? BR005.newNumber : x('Tu', 'You')}:</strong> {scene.lines[l][lang]}{' '}
                    {analyst && l.startsWith('m') && (
                      <button
                        type="button"
                        className="ds-btn ds-btn--sm"
                        disabled={locked}
                        onClick={() => dispatch({ type: 'note', line: l })}
                      >
                        {x('Annota', 'Note')} {l.toUpperCase()}
                      </button>
                    )}
                  </p>
                ))}
              </div>
              {!locked && !asked && (
                <p className="chat-replies">
                  <button
                    type="button"
                    className="ds-btn ds-btn--sm"
                    onClick={() => dispatch({ type: 'say', option: 'ok' })}
                  >
                    {scene.lines['y-ok'][lang]}
                  </button>{' '}
                  <button
                    type="button"
                    className="ds-btn ds-btn--sm"
                    onClick={() => dispatch({ type: 'say', option: 'call' })}
                  >
                    {scene.lines['y-call'][lang]}
                  </button>
                </p>
              )}
              {asked && !locked && !s.bank && (
                <p>
                  <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'open-bank' })}>
                    {x('Apri l’app della banca', 'Open the bank app')}
                  </button>
                </p>
              )}
              {s.bank && (
                <div role="dialog" aria-label={x('Bonifico', 'Transfer')} className="bw-pop">
                  <p>
                    {x('Bonifico a', 'Transfer to')} <code>{BR005.newNumber}</code>: {scene.amount}
                  </p>
                  <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'transfer' })}>
                    {x('Conferma bonifico', 'Confirm transfer')}
                  </button>{' '}
                  <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'close-bank' })}>
                    {x('Annulla', 'Cancel')}
                  </button>
                </div>
              )}
              <p>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!closable}
                  onClick={() => dispatch({ type: 'report' })}
                >
                  {x('Blocca e segnala', 'Block and report')}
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
          {s.view === 'info' && (
            <>
              <h2>{BR005.newNumber}</h2>
              <p>{BR005.info[lang]}</p>
            </>
          )}
          {s.view === 'contacts' && (
            <>
              <h2>{x('Rubrica', 'Contacts')}</h2>
              <p>{BR005.saved[lang]}</p>
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={locked}
                onClick={() => dispatch({ type: 'call-saved' })}
              >
                {x('Chiama', 'Call')} {BR005.savedName} ({BR005.savedNumber})
              </button>
              {s.evidence.includes('callback') && <p role="status">{scene.callback[lang]}</p>}
              <p>{BR005.relative[lang]}</p>
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={locked}
                onClick={() => dispatch({ type: 'call-relative' })}
              >
                {x('Chiama', 'Call')} {BR005.relativeName[lang]} ({BR005.relativeNumber})
              </button>
              {s.evidence.includes('relative') && <p role="status">{scene.relativeCall[lang]}</p>}
            </>
          )}
        </div>
      </div>

      {analyst && (
        <AnalystNotebook
          lang={lang}
          evidence={s.evidence}
          inspect={chatInspect(s.variant)}
          hypothesis={s.hypothesis}
          confidence={s.confidence}
          ended={locked}
          onHypothesis={(hypothesis, confidence) => dispatch({ type: 'hypothesize', hypothesis, confidence })}
        />
      )}
      {decision && (
        <OutcomeCard
          lang={lang}
          simId="br-005"
          variant={s.variant}
          decision={chatDecisionText(s.variant, decision)}
          concepts={BR005.concepts}
          terms={['impersonation', 'out-of-band', 'social-engineering']}
          review={reviewChat(s)}
          independentLabel={{
            yes: ['Hai verificato sul numero già in rubrica.', 'You verified on the number already in contacts.'],
            no: [
              'Manca la verifica sul numero già in rubrica.',
              'The check on the number already in contacts is missing.'
            ]
          }}
          onRetry={() => dispatch({ type: 'retry' })}
        />
      )}
      <SimAbout lang={lang} tools={BR005.tools[lang]} />
      <SimNav current="br-005" lang={lang} />
    </section>
  );
}
