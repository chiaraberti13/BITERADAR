import { useReducer } from 'react';
import type { Language } from '../types';
import { BR009, supportDecisionText, supportInspect, supportScene } from '../sim/br009';
import {
  canCloseSupport,
  decisionOfSupport,
  initialSupport,
  reduceSupport,
  reviewSupport,
  type SupportAction,
  type SupportView
} from '../sim/support';
import { AnalystNotebook, OutcomeCard, PerspectiveSwitch, TermHelp } from './SimParts';
import { SimAbout } from './SimAbout';
import { SimNav } from './SimNav';
import { startVariant } from '../sim/variant';
import { useRecordPractice } from './useRecordPractice';
import './BrowserSim.css';

export default function SupportSim({ lang }: { lang: Language }) {
  const x = (it: string, en: string) => (lang === 'it' ? it : en);
  const [s, dispatch] = useReducer(reduceSupport, undefined, () => initialSupport('citizen', startVariant('br-009')));
  const analyst = s.mode === 'analyst';
  const locked = !!s.ending;
  const closable = canCloseSupport(s);
  const decision = decisionOfSupport(s);
  const scene = supportScene(s.variant);
  useRecordPractice(
    'br-009',
    decision ? supportDecisionText(s.variant, decision).tone : undefined,
    decision,
    s.variant
  );
  const views: { id: SupportView; label: string }[] = [
    { id: 'feed', label: x('Rete sociale', 'Social network') },
    { id: 'dm', label: x('Messaggi privati', 'Direct messages') },
    { id: 'site', label: x('Sito ufficiale della banca', 'Bank’s official site') }
  ];
  const btn = (label: string, type: SupportAction['type'], disabled = locked) => (
    <button
      type="button"
      className="ds-btn ds-btn--sm"
      disabled={disabled}
      onClick={() => dispatch({ type } as SupportAction)}
    >
      {label}
    </button>
  );
  return (
    <section className="mailmock phonesim" aria-labelledby="sp-title">
      <p className="mm-ribbon" aria-hidden="true">
        {x('Simulazione', 'Simulation')} · {BR009.id}
      </p>
      <h1 id="sp-title">{x('Supporto della banca sui social', 'Bank support on social media')}</h1>
      <p>
        {x(
          'Una scena finta con banca, account e sito inventati: nessun messaggio parte e nessun pagamento avviene.',
          'A fake scene with an invented bank, accounts and site: no message is sent and no payment happens.'
        )}
      </p>
      <TermHelp lang={lang} ids={['impersonation', 'otp']} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>
        {analyst
          ? BR009.analystNote[lang]
          : x(
              'Nella scena: hai un problema con l’app della banca e lo hai scritto pubblicamente; qualcuno ti ha già risposto.',
              'In the scene: you have a problem with the bank app and posted about it publicly; someone has already replied.'
            )}
      </p>

      <div className="bw ds-theme-day" role="group" aria-label={x('Scena simulata', 'Simulated scene')}>
        <div className="bw-bar" role="group" aria-label={x('Strumenti', 'Tools')}>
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
          {s.view === 'feed' && (
            <>
              <div role="log" className="chat-log" aria-label={x('Post e risposte', 'Post and replies')}>
                <p className="chat-bubble chat-out">{BR009.post[lang]}</p>
                <p className="chat-bubble chat-in">{scene.reply[lang]}</p>
              </div>
              <p>
                {btn(x('Scheda dell’account che risponde', 'Replying account card'), 'inspect-account')}{' '}
                {analyst && btn(x('Età dell’account', 'Account age'), 'age')}
              </p>
              {s.evidence.includes('account') && <p role="status">{scene.account[lang]}</p>}
              {s.evidence.includes('age') && <p role="status">{scene.age[lang]}</p>}
              <p>
                {btn(x('Segnala l’account', 'Report the account'), 'report', !closable)}{' '}
                {btn(x('Ignora la risposta', 'Ignore the reply'), 'ignore', !closable)}
              </p>
            </>
          )}
          {s.view === 'dm' && (
            <>
              <div role="log" className="chat-log" aria-label={x('Messaggi privati', 'Direct messages')}>
                <p className="chat-bubble chat-in">{scene.dmChat[lang]}</p>
              </div>
              <p>
                {btn(x('Esamina la richiesta', 'Examine the request'), 'read-dm')}{' '}
                {btn(x('Segui le istruzioni del messaggio', 'Follow the message’s instructions'), 'follow')}
              </p>
              {s.evidence.includes('dm') && <p role="status">{supportInspect(s.variant).dm.observation[lang]}</p>}
            </>
          )}
          {s.view === 'site' && (
            <>
              <h2>
                {BR009.bank} <small>({BR009.officialHost})</small>
              </h2>
              <p>{btn(x('Apri la pagina «Contatti»', 'Open the “Contact us” page'), 'read-official')}</p>
              {s.evidence.includes('official') && <p role="status">{BR009.official[lang]}</p>}
            </>
          )}
        </div>
      </div>

      {analyst && (
        <AnalystNotebook
          lang={lang}
          evidence={s.evidence}
          inspect={supportInspect(s.variant)}
          hypothesis={s.hypothesis}
          confidence={s.confidence}
          ended={locked}
          onHypothesis={(hypothesis, confidence) => dispatch({ type: 'hypothesize', hypothesis, confidence })}
        />
      )}
      {decision && (
        <OutcomeCard
          lang={lang}
          simId="br-009"
          variant={s.variant}
          decision={supportDecisionText(s.variant, decision)}
          concepts={BR009.concepts}
          terms={['impersonation', 'social-engineering', 'otp', 'account-takeover']}
          review={reviewSupport(s)}
          independentLabel={{
            yes: [
              'Hai confrontato l’account con la pagina ufficiale della banca.',
              'You compared the account with the bank’s official page.'
            ],
            no: [
              'Manca il confronto con la pagina ufficiale della banca.',
              'The comparison with the bank’s official page is missing.'
            ]
          }}
          onRetry={() => dispatch({ type: 'retry' })}
        />
      )}
      <SimAbout lang={lang} tools={BR009.tools[lang]} />
      <SimNav current="br-009" lang={lang} />
    </section>
  );
}
