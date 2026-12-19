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
import { simText } from '../i18n/simText';
import { CHAT_SIM_TEXT } from '../i18n/sim/chatSim';

export default function ChatSim({ lang }: { lang: Language }) {
  const t = simText(CHAT_SIM_TEXT, lang);
  const [s, dispatch] = useReducer(reduceChat, undefined, () => initialChat('citizen', startVariant('br-005')));
  const analyst = s.mode === 'analyst';
  const locked = !!s.ending;
  const closable = canClose(s);
  const asked = s.lines.includes('m2') || s.lines.includes('m3');
  const decision = decisionOfChat(s);
  const scene = chatScene(s.variant);
  useRecordPractice('br-005', decision ? chatDecisionText(s.variant, decision).tone : undefined, decision, s.variant);
  const views: { id: ChatView; label: string }[] = [
    { id: 'chat', label: t('chat') },
    { id: 'info', label: t('contact-card') },
    { id: 'contacts', label: t('contacts') }
  ];
  return (
    <section className="mailmock phonesim" aria-labelledby="ch-title">
      <p className="mm-ribbon" aria-hidden="true">
        {t('simulation')} · {BR005.id}
      </p>
      <h1 id="ch-title">{t('messaging-app-a-new-number')}</h1>
      <p>{t('a-fake-chat-app-with-invented')}</p>
      <TermHelp lang={lang} ids={['impersonation', 'out-of-band']} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>{analyst ? BR005.analystNote[lang] : t('in-the-scene-you-receive-a')}</p>

      <div className="bw ds-theme-day" role="group" aria-label={t('simulated-messaging-app')}>
        <div className="bw-bar" role="group" aria-label={t('sections')}>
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
              <div className="chat-head">
                <span className="bw-avatar chat-avatar" aria-hidden="true">
                  ?
                </span>
                <p className="soc-note">
                  {t('conversation-with')} <code>{BR005.newNumber}</code>
                </p>
              </div>
              <div role="log" className="chat-log" aria-label={t('conversation')}>
                {s.lines.map((l: ChatLine) => (
                  <p key={l} className={l.startsWith('m') ? 'chat-bubble chat-in' : 'chat-bubble chat-out'}>
                    <strong>{l.startsWith('m') ? BR005.newNumber : t('you')}:</strong> {scene.lines[l][lang]}{' '}
                    {analyst && l.startsWith('m') && (
                      <button
                        type="button"
                        className="ds-btn ds-btn--sm"
                        disabled={locked}
                        onClick={() => dispatch({ type: 'note', line: l })}
                      >
                        {t('note')} {l.toUpperCase()}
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
                    {t('open-the-bank-app')}
                  </button>
                </p>
              )}
              {s.bank && (
                <div role="dialog" aria-label={t('transfer')} className="bw-pop">
                  <p>
                    {t('transfer-to')} <code>{BR005.newNumber}</code>: {scene.amount}
                  </p>
                  <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'transfer' })}>
                    {t('confirm-transfer')}
                  </button>{' '}
                  <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'close-bank' })}>
                    {t('cancel')}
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
                  {t('block-and-report')}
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
          {s.view === 'info' && (
            <>
              <h2>{BR005.newNumber}</h2>
              <p>{BR005.info[lang]}</p>
            </>
          )}
          {s.view === 'contacts' && (
            <>
              <h2>{t('contacts')}</h2>
              <p>{BR005.saved[lang]}</p>
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={locked}
                onClick={() => dispatch({ type: 'call-saved' })}
              >
                {t('call')} {BR005.savedName} ({BR005.savedNumber})
              </button>
              {s.evidence.includes('callback') && <p role="status">{scene.callback[lang]}</p>}
              <p>{BR005.relative[lang]}</p>
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={locked}
                onClick={() => dispatch({ type: 'call-relative' })}
              >
                {t('call')} {BR005.relativeName[lang]} ({BR005.relativeNumber})
              </button>
              {s.evidence.includes('relative') && <p role="status">{scene.relativeCall[lang]}</p>}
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
