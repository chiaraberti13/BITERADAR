import { useReducer } from 'react';
import type { Language } from '../types';
import { BR008, romanceDecisionText, romanceInspect, romanceLines, romanceScene } from '../sim/br008';
import {
  canCloseRomance,
  decisionOfRomance,
  initialRomance,
  proposed,
  reduceRomance,
  reviewRomance,
  type RomanceView
} from '../sim/romance';
import { AnalystNotebook, OutcomeCard, PerspectiveSwitch, TermHelp } from './SimParts';
import { SimAbout } from './SimAbout';
import { SimNav } from './SimNav';
import { startVariant } from '../sim/variant';
import { useRecordPractice } from './useRecordPractice';
import './BrowserSim.css';

export default function RomanceSim({ lang }: { lang: Language }) {
  const x = (it: string, en: string) => (lang === 'it' ? it : en);
  const [s, dispatch] = useReducer(reduceRomance, undefined, () => initialRomance('citizen', startVariant('br-008')));
  const analyst = s.mode === 'analyst';
  const locked = !!s.ending;
  const closable = canCloseRomance(s);
  const decision = decisionOfRomance(s);
  const scene = romanceScene(s.variant);
  const lines = romanceLines(s.variant);
  const genuine = s.variant === 'genuine';
  useRecordPractice(
    'br-008',
    decision ? romanceDecisionText(s.variant, decision).tone : undefined,
    decision,
    s.variant
  );
  const views: { id: RomanceView; label: string }[] = [
    { id: 'chat', label: x('Chat', 'Chat') },
    { id: 'profile', label: x('Profilo di Elena', 'Elena’s profile') },
    { id: 'platform', label: x('Piattaforma', 'Platform') },
    { id: 'register', label: x('Registro autorizzati', 'Authorized register') },
    { id: 'friend', label: x('Scrivi a tua sorella', 'Message your sister') }
  ];
  const btn = (label: string, type: Parameters<typeof dispatch>[0]['type'], disabled = locked) => (
    <button
      type="button"
      className="ds-btn ds-btn--sm"
      disabled={disabled}
      onClick={() => dispatch({ type } as Parameters<typeof dispatch>[0])}
    >
      {label}
    </button>
  );
  return (
    <section className="mailmock phonesim" aria-labelledby="rm-title">
      <p className="mm-ribbon" aria-hidden="true">
        {x('Simulazione', 'Simulation')} · {BR008.id}
      </p>
      <h1 id="rm-title">{x('Una conoscenza online e una proposta', 'An online acquaintance and an offer')}</h1>
      <p>
        {x(
          'Una scena finta con persone, piattaforma e registro inventati: nessun messaggio parte e nessun pagamento avviene.',
          'A fake scene with invented people, platform and register: no message is sent and no payment happens.'
        )}
      </p>
      <TermHelp lang={lang} ids={['romance-scam', 'investment-scam']} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>
        {analyst
          ? BR008.analystNote[lang]
          : x(
              'Nella scena: scrivi da giorni con una persona conosciuta online e senti di fidarti. Fai passare i giorni e osserva cosa cambia.',
              'In the scene: you have been writing for days with someone you met online and you feel you trust them. Let the days pass and watch what changes.'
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
              disabled={locked || (v.id === 'platform' && !proposed(s))}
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
                {s.lines.map((l) => (
                  <p key={l} className="chat-bubble chat-in">
                    {lines[l][lang]}
                  </p>
                ))}
              </div>
              <p className="chat-replies">
                {btn(x('Passa al giorno dopo', 'Go to the next day'), 'next-day', locked || s.lines.length >= 4)}
                {btn(
                  x('Proponi una videochiamata', 'Propose a video call'),
                  'video',
                  locked || !s.lines.includes('d2')
                )}
                {btn(
                  x('Continua a conoscerla, con prudenza', 'Keep getting to know her, carefully'),
                  'continue',
                  !closable
                )}
                {btn(x('Blocca e segnala', 'Block and report'), 'stop', !closable)}
                {btn(
                  x('«Ci devo pensare», continuo a scrivere', '“I need to think”, keep chatting'),
                  'pause',
                  !closable
                )}
              </p>
              {s.evidence.includes('video') && <p role="status">{scene.video[lang]}</p>}
            </>
          )}
          {s.view === 'profile' && (
            <>
              <h2>{x('Profilo di Elena', 'Elena’s profile')}</h2>
              <p>
                {genuine
                  ? x(
                      'Foto di una donna sorridente tra gli scaffali di una biblioteca. Iscritta all’app d’incontri.',
                      'Photo of a smiling woman among library shelves. Member of the dating app.'
                    )
                  : x(
                      'Foto di una donna sorridente su un ponte di nave. Iscritta all’app d’incontri.',
                      'Photo of a smiling woman on a ship deck. Member of the dating app.'
                    )}
              </p>
              <p>
                {btn(x('Cerca l’immagine altrove', 'Search the image elsewhere'), 'photo')}{' '}
                {analyst && btn(x('Età del profilo', 'Profile age'), 'age')}
              </p>
              {s.evidence.includes('photo') && <p role="status">{scene.photo[lang]}</p>}
              {s.evidence.includes('age') && <p role="status">{scene.age[lang]}</p>}
            </>
          )}
          {s.view === 'platform' && (
            <>
              {genuine ? (
                <p>
                  {x(
                    'Nella conversazione nessuna piattaforma è stata nominata: non c’è nulla da aprire.',
                    'No platform has been named in the conversation: there is nothing to open.'
                  )}
                </p>
              ) : (
                <>
                  <h2>
                    {BR008.platform} <small>({BR008.platformHost})</small>
                  </h2>
                  <p>{BR008.platformPage[lang]}</p>
                  {btn(x('Deposita 250 €', 'Deposit €250'), 'deposit')}
                </>
              )}
            </>
          )}
          {s.view === 'register' && (
            <>
              <h2>
                {x('Registro pubblico degli intermediari autorizzati', 'Public register of authorized intermediaries')}
              </h2>
              <p>
                {btn(
                  x('Cerca la piattaforma nominata', 'Search the named platform'),
                  'registry',
                  locked || !proposed(s) || genuine
                )}
              </p>
              {(!proposed(s) || genuine) && (
                <p>
                  <small>
                    {x(
                      'Per ora non c’è nulla da cercare: nessuna piattaforma è stata nominata.',
                      'Nothing to search yet: no platform has been named.'
                    )}
                  </small>
                </p>
              )}
              {s.evidence.includes('registry') && <p role="status">{BR008.registry[lang]}</p>}
            </>
          )}
          {s.view === 'friend' && (
            <>
              <h2>{x('Messaggio a tua sorella', 'Message to your sister')}</h2>
              <p>
                {btn(
                  x('Raccontale cosa ti hanno proposto', 'Tell her what you were offered'),
                  'ask-friend',
                  locked || !proposed(s)
                )}
              </p>
              {s.evidence.includes('friend') && <p role="status">{scene.friend[lang]}</p>}
            </>
          )}
        </div>
      </div>

      {analyst && (
        <AnalystNotebook
          lang={lang}
          evidence={s.evidence}
          inspect={romanceInspect(s.variant)}
          hypothesis={s.hypothesis}
          confidence={s.confidence}
          ended={locked}
          onHypothesis={(hypothesis, confidence) => dispatch({ type: 'hypothesize', hypothesis, confidence })}
        />
      )}
      {decision && (
        <OutcomeCard
          lang={lang}
          simId="br-008"
          variant={s.variant}
          decision={romanceDecisionText(s.variant, decision)}
          concepts={BR008.concepts}
          terms={['romance-scam', 'investment-scam', 'social-engineering', 'impersonation']}
          review={reviewRomance(s)}
          independentLabel={{
            yes: [
              'Hai verificato con una fonte indipendente da Elena.',
              'You verified with a source independent of Elena.'
            ],
            no: [
              'Manca una verifica indipendente da Elena (foto o registro).',
              'An independent check outside Elena is missing (photo or register).'
            ]
          }}
          onRetry={() => dispatch({ type: 'retry' })}
        />
      )}
      <SimAbout lang={lang} tools={BR008.tools[lang]} />
      <SimNav current="br-008" lang={lang} />
    </section>
  );
}
