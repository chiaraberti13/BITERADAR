import { useReducer } from 'react';
import type { Language } from '../types';
import { BR012, mailDecisionText, mailInspect, mailScene } from '../sim/br012';
import {
  canCloseMail,
  decisionOfMail,
  initialMail,
  reduceMail,
  reviewMail,
  type MailEnding,
  type MailView
} from '../sim/mailsim';
import { AnalystNotebook, OutcomeCard, PerspectiveSwitch, TermHelp } from './SimParts';
import { SimAbout } from './SimAbout';
import { SimNav } from './SimNav';
import { startVariant } from '../sim/variant';
import { useRecordPractice } from './useRecordPractice';
import './BrowserSim.css';
import { simText } from '../i18n/simText';
import { MAIL_SIM_TEXT } from '../i18n/sim/mailSim';

export default function MailSim({ lang }: { lang: Language }) {
  const t = simText(MAIL_SIM_TEXT, lang);
  const [s, dispatch] = useReducer(reduceMail, undefined, () => initialMail('citizen', startVariant('br-012')));
  const analyst = s.mode === 'analyst';
  const locked = !!s.ending;
  const closable = canCloseMail(s);
  const decision = decisionOfMail(s);
  const scene = mailScene(s.variant);
  useRecordPractice('br-012', decision ? mailDecisionText(s.variant, decision).tone : undefined, decision, s.variant);
  const views: { id: MailView; label: string }[] = [
    { id: 'message', label: t('message') },
    { id: 'headers', label: t('headers') },
    { id: 'archive', label: t('archive') },
    { id: 'phone', label: t('address-book-and-phone') }
  ];
  const endings: { id: MailEnding; label: string }[] = [
    { id: 'pay', label: t('pay-the-invoice') },
    { id: 'open', label: t('open-attachment-or-portal') },
    { id: 'reply', label: t('reply-to-the-sender') },
    { id: 'hold', label: t('hold-and-verify') },
    { id: 'report', label: t('report-to-security') },
    { id: 'delete', label: t('delete-the-email') }
  ];
  const btn = (label: string, type: Parameters<typeof dispatch>[0], disabled = locked) => (
    <button type="button" className="ds-btn ds-btn--sm" disabled={disabled} onClick={() => dispatch(type)}>
      {label}
    </button>
  );
  return (
    <section className="mailmock phonesim" aria-labelledby="mail-title">
      <p className="mm-ribbon" aria-hidden="true">
        {t('simulation')} · {BR012.id}
      </p>
      <h1 id="mail-title">{t('an-invoice-with-new-bank-details')}</h1>
      <p>{t('a-fake-scene-with-an-invented')}</p>
      <TermHelp lang={lang} ids={['bec', 'dmarc', 'out-of-band']} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>{analyst ? BR012.analystNote[lang] : BR012.intro[lang]}</p>

      <div className="bw bw-mail ds-theme-day" role="group" aria-label={t('simulated-scene')}>
        <div className="bw-bar" role="group" aria-label={t('tools')}>
          <strong className="bw-brand">{BR012.company}</strong>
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
          {s.view === 'message' && (
            <>
              <h2>{scene.subject[lang]}</h2>
              <p className="bw-from">
                <span className="bw-avatar" aria-hidden="true">
                  {scene.senderName.trim().charAt(0).toUpperCase()}
                </span>
                <span>
                  <strong>{scene.senderName}</strong> <small>({t('sender')})</small>
                </span>
              </p>
              <p>{scene.body[lang]}</p>
              <p>
                {t('attachment')}: <code>{BR012.attachmentName}</code>
              </p>
              <p>
                {btn(t('sender-details'), { type: 'inspect-sender' })}{' '}
                {btn(scene.linkLabel[lang], { type: 'inspect-link' })}{' '}
                {btn(t('examine-the-attachment'), { type: 'inspect-attachment' })}
              </p>
              {s.evidence.includes('sender') && <p role="status">{mailInspect(s.variant).sender.observation[lang]}</p>}
              {s.evidence.includes('link') && <p role="status">{scene.linkPreview[lang]}</p>}
              {s.evidence.includes('attachment') && <p role="status">{scene.attachment[lang]}</p>}
              <p>
                {endings.map((e) => (
                  <span key={e.id}>{btn(e.label, { type: 'close', ending: e.id }, !closable)} </span>
                ))}
              </p>
            </>
          )}
          {s.view === 'headers' && (
            <>
              <h2>{t('technical-headers')}</h2>
              <p>{scene.headers[lang]}</p>
              <p>
                {btn(t('read-the-spf-dkim-dmarc-results'), {
                  type: 'read-auth'
                })}
              </p>
              {s.evidence.includes('auth') && <p role="status">{scene.authResults[lang]}</p>}
              {analyst && (
                <p>
                  {btn(t('domain-age'), { type: 'lookup' })}
                  {s.evidence.includes('age') && <span role="status"> {scene.age[lang]}</span>}
                </p>
              )}
            </>
          )}
          {s.view === 'archive' && (
            <>
              <h2>{t('correspondence-archive')}</h2>
              <p>{btn(t('search-the-supplier-and-the-order'), { type: 'read-archive' })}</p>
              {s.evidence.includes('archive') && <p role="status">{scene.archive[lang]}</p>}
            </>
          )}
          {s.view === 'phone' && (
            <>
              <h2>{t('address-book-and-phone')}</h2>
              <p>{t('number-saved-in-the-address-book')}</p>
              <p>{btn(t('call-the-saved-number'), { type: 'call' })}</p>
              {s.evidence.includes('call') && <p role="status">{scene.call[lang]}</p>}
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
          inspect={mailInspect(s.variant)}
          hypothesis={s.hypothesis}
          confidence={s.confidence}
          ended={locked}
          onHypothesis={(hypothesis, confidence) => dispatch({ type: 'hypothesize', hypothesis, confidence })}
        />
      )}
      {decision && (
        <OutcomeCard
          lang={lang}
          simId="br-012"
          decisionKey={decision}
          variant={s.variant}
          decision={mailDecisionText(s.variant, decision)}
          concepts={BR012.concepts}
          terms={['bec', 'spf', 'dkim', 'dmarc', 'out-of-band']}
          review={reviewMail(s)}
          independentLabel={{
            yes: [
              'Hai verificato con una fonte tua: archivio o numero salvato.',
              'You verified with a source of your own: the archive or the saved number.'
            ],
            no: [
              'Manca una verifica indipendente: archivio o numero salvato.',
              'An independent check is missing: the archive or the saved number.'
            ]
          }}
          onRetry={() => dispatch({ type: 'retry' })}
        />
      )}
      <SimAbout lang={lang} tools={BR012.tools[lang]} />
      <SimNav current="br-012" lang={lang} />
    </section>
  );
}
