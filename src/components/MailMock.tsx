import { useState } from 'react';
import { mailMock, type MailPart } from '../content/onboarding';
import { MAIL_CONTENT } from '../content/mailBodies';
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
  const content = MAIL_CONTENT[scenario.id];
  const senderLine = content?.sender ?? clues.from;
  const hasLink = !!content?.cta || !!content?.qr;
  const href = content?.cta?.href ?? clues.link ?? '';
  const attachment = content?.attachment;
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
    ...(hasLink ? (['link'] as const) : []),
    ...(attachment ? (['attach'] as const) : []),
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
    link: content?.cta
      ? `${content.cta.label[lang]} → ${href}`
      : t(
          'Nessun link scritto: la destinazione è nascosta nel codice QR.',
          'No written link: the destination is hidden in the QR code.'
        ),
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
          <strong>{content ? content.subject[lang] : scenario.title[lang]}</strong>
          {tag('context', n('context'))}
        </div>
        <div className="mm-row mm-sender">
          <span className="mm-avatar" aria-hidden="true">
            {displayName(senderLine).charAt(0).toUpperCase()}
          </span>
          <span className="mm-who">
            <button type="button" className="mm-name" onClick={() => pick('from')}>
              {displayName(senderLine)}
            </button>
            {showAddress && <span className="mm-addr"> &lt;{bareAddress(senderLine)}&gt;</span>}
          </span>
          {content && <span className="mm-date">{content.date.replace(/ \+\d{4}$/, '')}</span>}
          {tag('from', n('from'))}
        </div>
        <div className="mm-body">
          {content ? (
            <>
              {content.body.map((para, i) => (
                <p key={i} className="mm-para">
                  {para[lang]}
                </p>
              ))}
              {content.qr && (
                <svg
                  className="mm-qr"
                  viewBox="0 0 21 21"
                  role="img"
                  aria-label={t('Codice QR simulato, non scansionabile', 'Simulated QR code, not scannable')}
                >
                  <rect width="21" height="21" fill="#fff" />
                  {Array.from({ length: 21 * 21 }, (_, k) => {
                    const x = k % 21,
                      y = Math.floor(k / 21);
                    const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
                    const on = finder
                      ? x % 6 === 0 || y % 6 === 0 || (x % 14 > 1 && x % 14 < 5 && y % 14 > 1 && y % 14 < 5)
                      : (x * 7 + y * 13 + x * y) % 5 < 2;
                    return on ? <rect key={k} x={x} y={y} width="1" height="1" fill="#111" /> : null;
                  })}
                </svg>
              )}
              {content.qr && <div className="mm-row">{tag('link', n('link'))}</div>}
              {content.cta && (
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
                    {content.cta.label[lang]}
                  </button>
                  {tag('link', n('link'))}
                </div>
              )}
              {content.after?.map((para, i) => (
                <p key={'a' + i} className="mm-para mm-quote">
                  {para[lang]}
                </p>
              ))}
              {content.signature[lang] && <p className="mm-para mm-sign">{content.signature[lang]}</p>}
              {attachment && (
                <div className="mm-row">
                  <button type="button" className="mm-file" onClick={() => pick('attach')}>
                    <span aria-hidden="true">📎</span> {attachment.name}
                    {attachment.size && <span className="mm-size"> · {attachment.size}</span>}
                  </button>
                  {tag('attach', n('attach'))}
                </div>
              )}
              {content.footer && <p className="mm-foot">{content.footer[lang]}</p>}
            </>
          ) : null}
        </div>
        {showReply && (
          <div className="mm-compose" role="status">
            <strong>{t('A:', 'To:')}</strong> {bareAddress(clues.replyTo ?? clues.from)}
          </div>
        )}
        {showSource && (
          <pre className="mm-source">
            {content?.noSource
              ? t(
                  'Nessun sorgente disponibile: ti è arrivato solo uno screenshot. Senza il file originale (.eml/.msg) e le intestazioni complete non puoi verificare nulla: chiedilo al collega.',
                  'No source available: you only received a screenshot. Without the original file (.eml/.msg) and the full headers you cannot verify anything: ask your colleague for it.'
                )
              : rawHeader}
          </pre>
        )}
        <div className="mm-status" aria-live="polite">
          {hoverLink && href ? href : '\u00a0'}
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
