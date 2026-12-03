import { useId, useState, type ReactNode } from 'react';
import { mailMock, type MailPart } from '../content/onboarding';
import { DEFAULT_DATE, FOLDERS, INBOX_FILLER, resolveMail } from '../content/mailBodies';
import type { Scenario } from '../content/dailyChallenge';
import type { Language } from '../types';

const bareAddress = (from: string) => /<([^>]+)>/.exec(from)?.[1] ?? from;
const displayName = (from: string) => /^\s*"?([^"<]*?)"?\s*</.exec(from)?.[1]?.trim() || bareAddress(from);

interface Props {
  scenario: Scenario;
  lang: Language;
  rawHeader: string;
}

/**
 * Fully synthetic webmail. Nothing is numbered or labelled from outside: the real controls of a mail
 * client (sender name, Reply, the ⋮ menu, the button, the attachment) are the things to try, and a note
 * appears right under the control that was used.
 */
export function MailMock({ scenario, lang, rawHeader }: Props) {
  const uid = useId();
  const clues = scenario.clues;
  const content = resolveMail(scenario);
  const [active, setActive] = useState<MailPart | null>(null);
  const [seen, setSeen] = useState<Set<MailPart>>(new Set());
  const [menuOpen, setMenuOpen] = useState(false);
  const [showSource, setShowSource] = useState(false);
  const [showReply, setShowReply] = useState(false);
  const [showCard, setShowCard] = useState(false);
  const [hoverLink, setHoverLink] = useState(false);
  const [hints, setHints] = useState(true);
  const [toast, setToast] = useState('');
  if (!clues) return null;
  const t = (it: string, en: string) => (lang === 'it' ? it : en);
  const senderLine = content.sender ?? clues.from;
  const hasLink = !!content.cta || !!content.qr;
  const href = content.cta?.href ?? '';
  const attachment = content.attachment;
  const date = (content.date ?? DEFAULT_DATE).replace(/ \+\d{4}$/, '');
  const parts: MailPart[] = [
    'from',
    'reply',
    ...(hasLink ? (['link'] as const) : []),
    ...(attachment ? (['attach'] as const) : []),
    'source',
    'context'
  ];
  const mark = (p: MailPart) => setSeen((s) => new Set(s).add(p));
  const pick = (p: MailPart) => {
    setActive(p);
    mark(p);
    setShowCard(p === 'from');
    setShowReply(p === 'reply');
    setShowSource(p === 'source');
    setHoverLink(p === 'link');
    if (p !== 'source') setMenuOpen(false);
    setToast('');
  };
  const decor = (it: string, en: string) => () => {
    setMenuOpen(false);
    setToast(
      t(
        `«${it}»: in questo allenamento non fa nulla. In un client vero eseguirebbe l’azione sul messaggio.`,
        `“${en}”: does nothing in this exercise. In a real client it would act on the message.`
      )
    );
  };
  const value: Record<MailPart, string> = {
    from: clues.from,
    reply:
      clues.replyTo ?? t('Nessun Reply-To: la risposta va al mittente.', 'No Reply-To: the reply goes to the sender.'),
    link: content.cta
      ? `${content.cta.label[lang]} → ${href}`
      : t(
          'Nessun link scritto: la destinazione è nascosta nel codice QR.',
          'No written link: the destination is hidden in the QR code.'
        ),
    attach: clues.attachment ?? '',
    source: clues.auth,
    context: clues.context[lang]
  };
  const hint = (p: MailPart) => (hints && !seen.has(p) ? ' is-hint' : '');
  const note = (p: MailPart): ReactNode => {
    if (active !== p) return null;
    const info = mailMock.parts[p];
    return (
      <div className={'mm-coach mm-coach-' + p} role="status">
        <h4>{info.tag[lang]}</h4>
        <p>
          <strong>{t('Dove lo vedi: ', 'Where you see it: ')}</strong>
          {info.where[lang]}
        </p>
        <p>
          <strong>{t('In questo caso: ', 'In this case: ')}</strong>
          <code>{value[p]}</code>
        </p>
        <p>
          <strong>{t('Come si controlla: ', 'How to check: ')}</strong>
          {info.how[lang]}
        </p>
      </div>
    );
  };
  return (
    <section className="mailmock" aria-labelledby={uid + '-title'}>
      <h3 id={uid + '-title'}>{mailMock.title[lang]}</h3>
      <p>{mailMock.intro[lang]}</p>
      <label className="mm-hints">
        <input type="checkbox" checked={hints} onChange={(e) => setHints(e.target.checked)} />{' '}
        {mailMock.hintsLabel[lang]}
      </label>
      <div className="mm-window" role="group" aria-label={t('Webmail simulata', 'Simulated webmail')}>
        <div className="mm-bar">
          <span className="mm-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="mm-brand">{t('Webmail · dati simulati', 'Webmail · simulated data')}</span>
          <span className="mm-search" aria-hidden="true">
            {t('Cerca nella posta', 'Search mail')}
          </span>
        </div>
        <div className="mm-app">
          <nav className="mm-folders" aria-hidden="true">
            {FOLDERS.map((f, i) => (
              <span key={i} className={'mm-folder' + (i === 0 ? ' is-on' : '')}>
                {f.name[lang]}
                {f.count ? <b>{f.count}</b> : null}
              </span>
            ))}
          </nav>
          <ul className="mm-list" aria-hidden="true">
            <li className="is-on">
              <b>{displayName(senderLine)}</b>
              <span>{content.subject[lang]}</span>
              <time>{t('adesso', 'now')}</time>
            </li>
            {INBOX_FILLER.map((r, i) => (
              <li key={i}>
                <b>{r.from[lang]}</b>
                <span>{r.subject[lang]}</span>
                <time>{r.time}</time>
              </li>
            ))}
          </ul>
          <article className="mm-pane">
            <div className="mm-row mm-toolbar">
              <button type="button" className={'mm-btn' + hint('reply')} onClick={() => pick('reply')}>
                ↩ {t('Rispondi', 'Reply')}
              </button>
              <button type="button" className="mm-btn" onClick={decor('Inoltra', 'Forward')}>
                ↪ {t('Inoltra', 'Forward')}
              </button>
              <button type="button" className="mm-btn" onClick={decor('Elimina', 'Delete')}>
                🗑 {t('Elimina', 'Delete')}
              </button>
              <button type="button" className="mm-btn" onClick={decor('Segnala phishing', 'Report phishing')}>
                ⚑ {t('Segnala phishing', 'Report phishing')}
              </button>
              <span className="mm-menuwrap">
                <button
                  type="button"
                  className={'mm-btn' + hint('source')}
                  aria-expanded={menuOpen}
                  aria-haspopup="true"
                  onClick={() => setMenuOpen(!menuOpen)}
                >
                  ⋮ {t('Altro', 'More')}
                </button>
                {menuOpen && (
                  <span className="mm-menu">
                    <button type="button" onClick={decor('Segna come non letto', 'Mark as unread')}>
                      {t('Segna come non letto', 'Mark as unread')}
                    </button>
                    <button type="button" onClick={decor('Stampa', 'Print')}>
                      {t('Stampa', 'Print')}
                    </button>
                    <button type="button" onClick={decor('Blocca mittente', 'Block sender')}>
                      {t('Blocca mittente', 'Block sender')}
                    </button>
                    <button type="button" onClick={() => pick('source')}>
                      {t('Mostra originale', 'Show original')}
                    </button>
                  </span>
                )}
              </span>
            </div>
            {toast && (
              <p className="mm-toast" role="status">
                {toast}
              </p>
            )}
            {note('reply')}
            <div className="mm-row mm-subject">
              <strong>{content.subject[lang]}</strong>
              <span className="mm-label-chip" aria-hidden="true">
                {t('Posta in arrivo', 'Inbox')}
              </span>
            </div>
            <div className="mm-row mm-sender">
              <span className="mm-avatar" aria-hidden="true">
                {displayName(senderLine).charAt(0).toUpperCase()}
              </span>
              <span className="mm-who">
                <button
                  type="button"
                  className={'mm-name' + hint('from')}
                  aria-expanded={showCard}
                  onClick={() => pick('from')}
                >
                  {displayName(senderLine)}
                </button>
                <span className="mm-tome">{t('a me', 'to me')}</span>
              </span>
              <span className="mm-date">{date}</span>
            </div>
            {showCard && (
              <div className="mm-card" role="group" aria-label={t('Scheda del contatto', 'Contact card')}>
                <span className="mm-avatar" aria-hidden="true">
                  {displayName(senderLine).charAt(0).toUpperCase()}
                </span>
                <span>
                  <strong>{displayName(senderLine)}</strong>
                  <br />
                  <span className="mm-addr">{bareAddress(senderLine)}</span>
                </span>
              </div>
            )}
            {note('from')}
            <div className="mm-body">
              {content.body.map((para, i) => (
                <p key={i} className="mm-para">
                  {para[lang]}
                </p>
              ))}
              {content.qr && (
                <button
                  type="button"
                  className={'mm-qrbtn' + hint('link')}
                  aria-label={t('Codice QR simulato, non scansionabile', 'Simulated QR code, not scannable')}
                  onClick={() => pick('link')}
                >
                  <svg className="mm-qr" viewBox="0 0 21 21" aria-hidden="true">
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
                </button>
              )}
              {content.cta && (
                <div className="mm-row">
                  <button
                    type="button"
                    className={'mm-cta' + hint('link')}
                    onMouseEnter={() => {
                      setHoverLink(true);
                      mark('link');
                    }}
                    onMouseLeave={() => setHoverLink(active === 'link')}
                    onFocus={() => setHoverLink(true)}
                    onBlur={() => setHoverLink(active === 'link')}
                    onClick={() => pick('link')}
                  >
                    {content.cta.label[lang]}
                  </button>
                </div>
              )}
              {note('link')}
              {content.after?.map((para, i) => (
                <p key={'a' + i} className="mm-para mm-quote">
                  {para[lang]}
                </p>
              ))}
              {content.signature?.[lang] && <p className="mm-para mm-sign">{content.signature[lang]}</p>}
              {attachment && (
                <div className="mm-row">
                  <button type="button" className={'mm-file' + hint('attach')} onClick={() => pick('attach')}>
                    <span aria-hidden="true">📎</span> {attachment.name}
                    {attachment.size && <span className="mm-size"> · {attachment.size}</span>}
                  </button>
                </div>
              )}
              {note('attach')}
              {content.footer && <p className="mm-foot">{content.footer[lang]}</p>}
            </div>
            {showReply && (
              <div className="mm-compose" role="group" aria-label={t('Risposta', 'Reply')}>
                <p>
                  <strong>{t('A:', 'To:')}</strong> {bareAddress(clues.replyTo ?? senderLine)}
                </p>
                <p>
                  <strong>{t('Oggetto:', 'Subject:')}</strong> Re: {content.subject[lang]}
                </p>
                <p className="mm-compose-body">{t('Scrivi la tua risposta…', 'Write your reply…')}</p>
                <span className="mm-btn" aria-disabled="true">
                  {t('Invia (disattivato)', 'Send (disabled)')}
                </span>
              </div>
            )}
            {showSource && (
              <pre className="mm-source">
                {content.noSource
                  ? t(
                      'Nessun sorgente disponibile: ti è arrivato solo uno screenshot. Senza il file originale (.eml/.msg) e le intestazioni complete non puoi verificare nulla: chiedilo al collega.',
                      'No source available: you only received a screenshot. Without the original file (.eml/.msg) and the full headers you cannot verify anything: ask your colleague for it.'
                    )
                  : rawHeader}
              </pre>
            )}
            {note('source')}
          </article>
        </div>
        <div className="mm-status" aria-live="polite">
          {hoverLink && href ? href : ' '}
        </div>
      </div>
      <div className="mm-outside">
        <h4>{mailMock.outsideTitle[lang]}</h4>
        <p>{mailMock.outsideText[lang]}</p>
        <button
          type="button"
          className={'mm-btn' + hint('context')}
          aria-expanded={active === 'context'}
          onClick={() => pick('context')}
        >
          {mailMock.outsideButton[lang]}
        </button>
        {note('context')}
      </div>
      <div className="mm-detail">
        <p>
          <strong>{mailMock.todoTitle[lang]}</strong>
        </p>
        <ul className="mm-todo">
          {parts.map((p) => (
            <li key={p} className={seen.has(p) ? 'is-done' : ''}>
              <span aria-hidden="true">{seen.has(p) ? '✓' : '○'}</span> {mailMock.todo[p][lang]}
              <span className="mm-sr">{seen.has(p) ? t(' (fatto)', ' (done)') : ''}</span>
            </li>
          ))}
        </ul>
        <p className="mm-progress">{mailMock.progress(seen.size, parts.length)[lang]}</p>
      </div>
    </section>
  );
}
