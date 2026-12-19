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
import { simText } from '../i18n/simText';
import { SUPPORT_SIM_TEXT } from '../i18n/sim/supportSim';

export default function SupportSim({ lang }: { lang: Language }) {
  const t = simText(SUPPORT_SIM_TEXT, lang);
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
    { id: 'feed', label: t('social-network') },
    { id: 'dm', label: t('direct-messages') },
    { id: 'site', label: t('banks-official-site') }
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
        {t('simulation')} · {BR009.id}
      </p>
      <h1 id="sp-title">{t('bank-support-on-social-media')}</h1>
      <p>{t('a-fake-scene-with-an-invented')}</p>
      <TermHelp lang={lang} ids={['impersonation', 'otp']} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>{analyst ? BR009.analystNote[lang] : t('in-the-scene-you-have-a')}</p>

      <div className="bw ds-theme-day" role="group" aria-label={t('simulated-scene')}>
        <div className="bw-bar" role="group" aria-label={t('tools')}>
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
              <div role="log" className="chat-log" aria-label={t('post-and-replies')}>
                <p className="chat-bubble chat-out">{BR009.post[lang]}</p>
                <p className="chat-bubble chat-in">{scene.reply[lang]}</p>
              </div>
              <p>
                {btn(t('replying-account-card'), 'inspect-account')} {analyst && btn(t('account-age'), 'age')}
              </p>
              {s.evidence.includes('account') && <p role="status">{scene.account[lang]}</p>}
              {s.evidence.includes('age') && <p role="status">{scene.age[lang]}</p>}
              <p>
                {btn(t('report-the-account'), 'report', !closable)} {btn(t('ignore-the-reply'), 'ignore', !closable)}
              </p>
            </>
          )}
          {s.view === 'dm' && (
            <>
              <div role="log" className="chat-log" aria-label={t('direct-messages')}>
                <p className="chat-bubble chat-in">{scene.dmChat[lang]}</p>
              </div>
              <p>
                {btn(t('examine-the-request'), 'read-dm')} {btn(t('follow-the-messages-instructions'), 'follow')}
              </p>
              {s.evidence.includes('dm') && <p role="status">{supportInspect(s.variant).dm.observation[lang]}</p>}
            </>
          )}
          {s.view === 'site' && (
            <>
              <h2>
                {BR009.bank} <small>({BR009.officialHost})</small>
              </h2>
              <p>{btn(t('open-the-contact-us-page'), 'read-official')}</p>
              {s.evidence.includes('official') && <p role="status">{BR009.official[lang]}</p>}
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
