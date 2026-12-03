import { useState } from 'react';
import { mailMock, type MailPart } from '../content/onboarding';
import type { Scenario } from '../content/dailyChallenge';
import type { Language } from '../types';

const bareAddress = (from: string) => /<([^>]+)>/.exec(from)?.[1] ?? from;
const displayName = (from: string) => /^\s*"?([^"<]*?)"?\s*</.exec(from)?.[1]?.trim() || bareAddress(from);

interface Props {
  scenario: Scenario;
  lang: Language;
  rawHeader: string;
}

/** Interactive, fully synthetic mail-client window: shows what is visible, hidden or absent in a real client. */
export function MailMock({ scenario, lang, rawHeader }: Props) {
  const clues = scenario.clues!;
  const [active, setActive] = useState<MailPart | null>(null);
  const [seen, setSeen] = useState<Set<MailPart>>(new Set());
  const [showSource, setShowSource] = useState(false);
  const [showReply, setShowReply] = useState(false);
  const [showAddress, setShowAddress] = useState(false);
  const [hoverLink, setHoverLink] = useState(false);
  const t = (it: string, en: string) => (lang === 'it' ? it : en);
  const parts: MailPart[] = [
    'from',
    'reply',
    ...(clues.link ? (['link'] as const) : []),
    ...(clues.attachment ? (['attach'] as const) : []),
    'source',
    'context'
  ];
  const pick = (p: MailPart) => {
    setActive(p);
    setSeen((s) => new Set(s).add(p));
    setShowAddress(p === 'from');
    setShowReply(p === 'reply');
    setShowSource(p === 'source');
    setHoverLink(p === 'link');
  };
  const info = active ? mailMock.parts[active] : null;
  const value: Record<MailPart, string> = {
    from: clues.from,
    reply:
      clues.replyTo ?? t('Nessun Reply-To: la risposta va al mittente.', 'No Reply-To: the reply goes to the sender.'),
    link: clues.link ?? '',
    attach: clues.attachment ?? '',
    source: clues.auth,
    context: clues.context[lang]
  };
  const n = (p: MailPart) => parts.indexOf(p) + 1;
  const tag = (p: MailPart, n: number) => (
    <button
      key={'tag-' + p}
      type="button"
      className={'mm-hot' + (active === p ? ' is-active' : '') + (seen.has(p) ? ' is-seen' : '')}
      aria-pressed={active === p}
      aria-controls="mm-detail"
      onClick={() => pick(p)}
    >
      <span className="mm-num" aria-hidden="true">
        {n}
      </span>
      <span className="mm-arrow" aria-hidden="true" />
      <span className="mm-label">{mailMock.parts[p].tag[lang]}</span>
    </button>
  );
  return (
    <section className="mailmock" aria-labelledby="mm-title">
      <h3 id="mm-title">{mailMock.title[lang]}</h3>
      <p>{mailMock.intro[lang]}</p>
      <div className="mm-window" role="group" aria-label={t('Finestra di posta simulata', 'Simulated mail window')}>
        <div className="mm-bar">
          <span className="mm-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="mm-brand">{t('Posta · dati simulati', 'Mail · simulated data')}</span>
        </div>
        <div className="mm-row mm-toolbar">
          <span className="mm-fake" aria-hidden="true">
            {t('Archivia', 'Archive')}
          </span>
          <button type="button" className="mm-btn" onClick={() => pick('reply')}>
            ↩ {t('Rispondi', 'Reply')}
          </button>
          <button type="button" className="mm-btn" aria-expanded={showSource} onClick={() => pick('source')}>
            ⋮ {t('Altro → Mostra originale', 'More → Show original')}
          </button>
          {tag('reply', n('reply'))}
          {tag('source', n('source'))}
        </div>
        <div className="mm-row mm-subject">
          <strong>{scenario.title[lang]}</strong>
          {tag('context', n('context'))}
        </div>
        <div className="mm-row mm-sender">
          <span className="mm-avatar" aria-hidden="true">
            {displayName(clues.from).charAt(0).toUpperCase()}
          </span>
          <span className="mm-who">
            <button type="button" className="mm-name" onClick={() => pick('from')}>
              {displayName(clues.from)}
            </button>
            {showAddress && <span className="mm-addr"> &lt;{bareAddress(clues.from)}&gt;</span>}
          </span>
          {tag('from', n('from'))}
        </div>
        <div className="mm-body">
          <p>
            {t(
              'Gentile utente, il messaggio che segue è simulato per l’allenamento.',
              'Dear user, the message below is simulated for training.'
            )}
          </p>
          {clues.link && (
            <div className="mm-row">
              <button
                type="button"
                className="mm-cta"
                onMouseEnter={() => setHoverLink(true)}
                onMouseLeave={() => setHoverLink(active === 'link')}
                onFocus={() => setHoverLink(true)}
                onBlur={() => setHoverLink(active === 'link')}
                onClick={() => pick('link')}
              >
                {t('Apri il messaggio', 'Open the message')}
              </button>
              {tag('link', n('link'))}
            </div>
          )}
          {clues.attachment && (
            <div className="mm-row">
              <button type="button" className="mm-file" onClick={() => pick('attach')}>
                📎 {clues.attachment}
              </button>
              {tag('attach', n('attach'))}
            </div>
          )}
        </div>
        {showReply && (
          <div className="mm-compose" role="status">
            <strong>{t('A:', 'To:')}</strong> {bareAddress(clues.replyTo ?? clues.from)}
          </div>
        )}
        {showSource && <pre className="mm-source">{rawHeader}</pre>}
        <div className="mm-status" aria-live="polite">
          {hoverLink && clues.link ? clues.link : ' '}
        </div>
      </div>
      <div id="mm-detail" className="mm-detail" aria-live="polite">
        {info && active ? (
          <>
            <h4>
              {n(active)}. {info.tag[lang]}
            </h4>
            <p>
              <strong>{t('Dove lo vedi: ', 'Where you see it: ')}</strong>
              {info.where[lang]}
            </p>
            <p>
              <strong>{t('In questo caso: ', 'In this case: ')}</strong>
              <code>{value[active]}</code>
            </p>
            <p>
              <strong>{t('Come si controlla: ', 'How to check: ')}</strong>
              {info.how[lang]}
            </p>
          </>
        ) : (
          <p>
            {t(
              'Premi uno dei punti numerati per vedere dove sta e che cosa controllare.',
              'Press one of the numbered points to see where it lives and what to check.'
            )}
          </p>
        )}
        <p className="mm-progress">{mailMock.progress(seen.size, parts.length)[lang]}</p>
      </div>
    </section>
  );
}
