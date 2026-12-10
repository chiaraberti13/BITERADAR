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

export default function MailSim({ lang }: { lang: Language }) {
  const x = (it: string, en: string) => (lang === 'it' ? it : en);
  const [s, dispatch] = useReducer(reduceMail, undefined, () => initialMail('citizen', startVariant('br-012')));
  const analyst = s.mode === 'analyst';
  const locked = !!s.ending;
  const closable = canCloseMail(s);
  const decision = decisionOfMail(s);
  const scene = mailScene(s.variant);
  useRecordPractice('br-012', decision ? mailDecisionText(s.variant, decision).tone : undefined, decision, s.variant);
  const views: { id: MailView; label: string }[] = [
    { id: 'message', label: x('Messaggio', 'Message') },
    { id: 'headers', label: x('Intestazioni', 'Headers') },
    { id: 'archive', label: x('Archivio', 'Archive') },
    { id: 'phone', label: x('Rubrica e telefono', 'Address book and phone') }
  ];
  const endings: { id: MailEnding; label: string }[] = [
    { id: 'pay', label: x('Paga la fattura', 'Pay the invoice') },
    { id: 'open', label: x('Apri allegato o portale', 'Open attachment or portal') },
    { id: 'reply', label: x('Rispondi al mittente', 'Reply to the sender') },
    { id: 'hold', label: x('Sospendi e verifica', 'Hold and verify') },
    { id: 'report', label: x('Segnala alla sicurezza', 'Report to security') },
    { id: 'delete', label: x('Elimina l’email', 'Delete the email') }
  ];
  const btn = (label: string, type: Parameters<typeof dispatch>[0], disabled = locked) => (
    <button type="button" className="ds-btn ds-btn--sm" disabled={disabled} onClick={() => dispatch(type)}>
      {label}
    </button>
  );
  return (
    <section className="mailmock phonesim" aria-labelledby="mail-title">
      <p className="mm-ribbon" aria-hidden="true">
        {x('Simulazione', 'Simulation')} · {BR012.id}
      </p>
      <h1 id="mail-title">{x('Una fattura con nuove coordinate bancarie', 'An invoice with new bank details')}</h1>
      <p>
        {x(
          'Una scena finta con azienda, fornitore, domini e IBAN inventati: non si paga, non si invia e non si apre nulla.',
          'A fake scene with an invented company, supplier, domains and IBAN: nothing is paid, sent or opened.'
        )}
      </p>
      <TermHelp lang={lang} ids={['bec', 'dmarc', 'out-of-band']} />
      <PerspectiveSwitch lang={lang} mode={s.mode} onChange={(mode) => dispatch({ type: 'mode', mode })} />
      <p>{analyst ? BR012.analystNote[lang] : BR012.intro[lang]}</p>

      <div className="bw ds-theme-day" role="group" aria-label={x('Scena simulata', 'Simulated scene')}>
        <div className="bw-bar" role="group" aria-label={x('Strumenti', 'Tools')}>
          <strong>{BR012.company}</strong>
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
              <p>
                <strong>{scene.senderName}</strong> <small>({x('mittente', 'sender')})</small>
              </p>
              <p>{scene.body[lang]}</p>
              <p>
                {x('Allegato', 'Attachment')}: <code>{BR012.attachmentName}</code>
              </p>
              <p>
                {btn(x('Dettagli del mittente', 'Sender details'), { type: 'inspect-sender' })}{' '}
                {btn(scene.linkLabel[lang], { type: 'inspect-link' })}{' '}
                {btn(x('Esamina l’allegato', 'Examine the attachment'), { type: 'inspect-attachment' })}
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
              <h2>{x('Intestazioni tecniche', 'Technical headers')}</h2>
              <p>{scene.headers[lang]}</p>
              <p>
                {btn(x('Leggi i risultati SPF, DKIM, DMARC', 'Read the SPF, DKIM, DMARC results'), {
                  type: 'read-auth'
                })}
              </p>
              {s.evidence.includes('auth') && <p role="status">{scene.authResults[lang]}</p>}
              {analyst && (
                <p>
                  {btn(x('Età del dominio', 'Domain age'), { type: 'lookup' })}
                  {s.evidence.includes('age') && <span role="status"> {scene.age[lang]}</span>}
                </p>
              )}
            </>
          )}
          {s.view === 'archive' && (
            <>
              <h2>{x('Archivio della corrispondenza', 'Correspondence archive')}</h2>
              <p>
                {btn(x('Cerca il fornitore e l’ordine', 'Search the supplier and the order'), { type: 'read-archive' })}
              </p>
              {s.evidence.includes('archive') && <p role="status">{scene.archive[lang]}</p>}
            </>
          )}
          {s.view === 'phone' && (
            <>
              <h2>{x('Rubrica e telefono', 'Address book and phone')}</h2>
              <p>
                {x(
                  'Numero salvato in rubrica per Rossi Forniture (non quello scritto nell’email).',
                  'Number saved in the address book for Rossi Forniture (not the one written in the email).'
                )}
              </p>
              <p>{btn(x('Chiama il numero salvato', 'Call the saved number'), { type: 'call' })}</p>
              {s.evidence.includes('call') && <p role="status">{scene.call[lang]}</p>}
            </>
          )}
        </div>
      </div>

      {analyst && (
        <AnalystNotebook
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
