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
import { simText } from '../i18n/simText';
import { ROMANCE_SIM_TEXT } from '../i18n/sim/romanceSim';

export default function RomanceSim({ lang }: { lang: Language }) {
  const t = simText(ROMANCE_SIM_TEXT, lang);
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
    { id: 'chat', label: t('chat') },
    { id: 'profile', label: t('elenas-profile') },
    { id: 'platform', label: t('platform') },
    { id: 'register', label: t('authorized-register') },
    { id: 'friend', label: t('message-your-sister') }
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
        {t('simulation')} · {BR008.id}
      </p>
      <h1 id="rm-title">{t('an-online-acquaintance-and-an-offer')}</h1>
      <p>{t('a-fake-scene-with-invented-people')}</p>
      <TermHelp lang={lang} ids={['romance-scam', 'investment-scam']} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>{analyst ? BR008.analystNote[lang] : t('in-the-scene-you-have-been')}</p>

      <div className="bw ds-theme-day" role="group" aria-label={t('simulated-scene')}>
        <div className="bw-bar" role="group" aria-label={t('tools')}>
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
              <div role="log" className="chat-log" aria-label={t('conversation')}>
                {s.lines.map((l) => (
                  <p key={l} className="chat-bubble chat-in">
                    {lines[l][lang]}
                  </p>
                ))}
              </div>
              <p className="chat-replies">
                {btn(t('go-to-the-next-day'), 'next-day', locked || s.lines.length >= 4)}
                {btn(t('propose-a-video-call'), 'video', locked || !s.lines.includes('d2'))}
                {btn(t('keep-getting-to-know-her-carefully'), 'continue', !closable)}
                {btn(t('block-and-report'), 'stop', !closable)}
                {btn(t('i-need-to-think-keep-chatting'), 'pause', !closable)}
              </p>
              {s.evidence.includes('video') && <p role="status">{scene.video[lang]}</p>}
            </>
          )}
          {s.view === 'profile' && (
            <>
              <h2>{t('elenas-profile')}</h2>
              <p>{genuine ? t('photo-of-a-smiling-woman-among') : t('photo-of-a-smiling-woman-on')}</p>
              <p>
                {btn(t('search-the-image-elsewhere'), 'photo')} {analyst && btn(t('profile-age'), 'age')}
              </p>
              {s.evidence.includes('photo') && <p role="status">{scene.photo[lang]}</p>}
              {s.evidence.includes('age') && <p role="status">{scene.age[lang]}</p>}
            </>
          )}
          {s.view === 'platform' && (
            <>
              {genuine ? (
                <p>{t('no-platform-has-been-named-in')}</p>
              ) : (
                <>
                  <h2>
                    {BR008.platform} <small>({BR008.platformHost})</small>
                  </h2>
                  <p>{BR008.platformPage[lang]}</p>
                  {btn(t('deposit-250'), 'deposit')}
                </>
              )}
            </>
          )}
          {s.view === 'register' && (
            <>
              <h2>{t('public-register-of-authorized-intermediaries')}</h2>
              <p>{btn(t('search-the-named-platform'), 'registry', locked || !proposed(s) || genuine)}</p>
              {(!proposed(s) || genuine) && (
                <p>
                  <small>{t('nothing-to-search-yet-no-platform')}</small>
                </p>
              )}
              {s.evidence.includes('registry') && <p role="status">{BR008.registry[lang]}</p>}
            </>
          )}
          {s.view === 'friend' && (
            <>
              <h2>{t('message-to-your-sister')}</h2>
              <p>{btn(t('tell-her-what-you-were-offered'), 'ask-friend', locked || !proposed(s))}</p>
              {s.evidence.includes('friend') && <p role="status">{scene.friend[lang]}</p>}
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
