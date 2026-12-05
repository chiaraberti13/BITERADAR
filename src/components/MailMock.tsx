import { useEffect, useId, useState, type ReactNode } from 'react';
import { mailMock, type MailPart } from '../content/onboarding';
import { DEFAULT_DATE, FOLDERS, INBOX_FILLER, resolveMail } from '../content/mailBodies';
import type { Scenario } from '../content/dailyChallenge';
import { QrArt } from './QrArt';
import type { Language } from '../types';
import {
  ArchiveIcon,
  ArrowLeftIcon,
  CheckIcon,
  ChevronDownIcon,
  CircleIcon,
  ClockIcon,
  FlagIcon,
  ForwardIcon,
  LockIcon,
  MailIcon,
  MenuIcon,
  PaperclipIcon,
  PencilIcon,
  ReplyIcon,
  SearchIcon,
  SquareIcon,
  StarIcon,
  TagIcon,
  TrashIcon,
  UsersIcon
} from './icons';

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
  const [showDetails, setShowDetails] = useState(false);
  const [hoverLink, setHoverLink] = useState(false);
  const [hints, setHints] = useState(true);
  const [toast, setToast] = useState('');
  useEffect(() => {
    const close = () => {
      setActive(null);
      setMenuOpen(false);
      setShowSource(false);
      setShowReply(false);
      setShowCard(false);
      setShowDetails(false);
      setHoverLink(false);
      setToast('');
    };
    const onDown = (e: Event) => {
      if (!(e.target as Element | null)?.closest?.('.mm-window, .mm-coach, .mm-outside, .mm-hints')) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);
  if (!clues) return null;
  const t = (it: string, en: string) => (lang === 'it' ? it : en);
  const senderLine = content.sender ?? clues.from;
  const hasLink = !!content.cta || !!content.qr;
  const href = content.cta?.href ?? '';
  const attachment = content.attachment;
  const snippet = (content.body[0]?.[lang] ?? '').slice(0, 70);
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
  const domainOf = (v: string) => /@([a-z0-9.-]+)/i.exec(v)?.[1]?.toLowerCase() ?? '';
  const hostOf = (u: string) => /^[a-z]+:\/\/([^/?#]+)/i.exec(u)?.[1]?.toLowerCase() ?? '';
  // Email-authentication results for the "Show original" summary, read from the
  // same technical lines the guided note cites. Presented neutrally on purpose:
  // the design forbids a reassuring green, because a scammer can also pass them.
  const authRows = (['spf', 'dkim', 'dmarc'] as const).map((k) => {
    const m = new RegExp(`\\b${k}=([a-z]+)`, 'i').exec(clues.auth);
    return { key: k.toUpperCase(), status: (m?.[1] ?? 'none').toLowerCase() };
  });
  const verdict: Record<MailPart, string> = (() => {
    const sender = bareAddress(clues.from);
    const sDomain = domainOf(sender);
    const rDomain = domainOf(clues.replyTo ?? '');
    const label = content.cta?.label[lang] ?? '';
    const labelHost = /^(?:https?:\/\/)?([a-z0-9-]+(?:\.[a-z0-9-]+)+)/i.exec(label)?.[1]?.toLowerCase();
    const auth = [...clues.auth.matchAll(/\b(spf|dkim|dmarc)=([a-z]+)/gi)].map((m) => `${m[1].toUpperCase()} ${m[2]}`);
    return {
      from: t(
        `Il nome mostrato è «${displayName(clues.from)}», ma l’indirizzo vero è ${sender}: il dominio è «${sDomain || '?'}». È quello che ti aspetti da questo mittente?`,
        `The displayed name is “${displayName(clues.from)}”, but the real address is ${sender}: the domain is “${sDomain || '?'}”. Is it the one you expect from this sender?`
      ),
      reply: !clues.replyTo
        ? t(
            `Non c’è un indirizzo di risposta diverso: se rispondi, la risposta va a ${sender}, lo stesso mittente. Su questo punto non c’è nulla di strano.`,
            `There is no different reply address: if you reply, the answer goes to ${sender}, the same sender. Nothing odd on this point.`
          )
        : rDomain && sDomain && rDomain !== sDomain
          ? t(
              `ATTENZIONE: se rispondi, la risposta va a ${clues.replyTo} (dominio «${rDomain}»), non a ${sender} (dominio «${sDomain}»). I due domini sono diversi: chi riceve la tua risposta non è chi ti ha scritto.`,
              `WARNING: if you reply, the answer goes to ${clues.replyTo} (domain “${rDomain}”), not to ${sender} (domain “${sDomain}”). The two domains differ: whoever receives your reply is not who wrote to you.`
            )
          : t(
              `La risposta va a ${clues.replyTo}, che ha lo stesso dominio del mittente: su questo punto nulla di strano.`,
              `The reply goes to ${clues.replyTo}, which has the same domain as the sender: nothing odd on this point.`
            ),
      link: !content.cta
        ? t(
            'Non c’è nessun link scritto: la destinazione è nascosta dentro il codice QR e non puoi leggerla. Un messaggio che ti porta fuori dalla posta senza mostrarti dove è già un motivo per fermarti.',
            'There is no written link: the destination is hidden inside the QR code and you cannot read it. A message that takes you out of the mail without showing where is already a reason to stop.'
          )
        : labelHost && hostOf(href) && !hostOf(href).endsWith(labelHost)
          ? t(
              `ATTENZIONE: il pulsante dice «${label}» ma porta a ${hostOf(href)}. Il testo e la destinazione non coincidono.`,
              `WARNING: the button says “${label}” but goes to ${hostOf(href)}. The text and the destination do not match.`
            )
          : t(
              `Il pulsante «${label}» porta a ${hostOf(href) || href}. Confronta questo nome con il sito che conosci: è lo stesso?`,
              `The button “${label}” goes to ${hostOf(href) || href}. Compare this name with the site you know: is it the same?`
            ),
      attach: t(
        `Il messaggio ha l’allegato «${attachment?.name ?? ''}». Lo stavi aspettando da questo mittente?`,
        `The message has the attachment “${attachment?.name ?? ''}”. Were you expecting it from this sender?`
      ),
      source: auth.length
        ? t(
            `Nelle righe tecniche si legge: ${auth.join(', ')}. «pass» = superato, «fail» = fallito, «none» = assente. Ricorda: anche un truffatore può avere un dominio con tutti i «pass».`,
            `The technical lines read: ${auth.join(', ')}. “pass” = passed, “fail” = failed, “none” = absent. Remember: a scammer can also own a domain with every “pass”.`
          )
        : clues.auth,
      context: clues.context[lang]
    };
  })();
  const hint = (p: MailPart) => (hints && !seen.has(p) ? ' is-hint' : '');
  const note = (p: MailPart): ReactNode => {
    if (active !== p) return null;
    const info = mailMock.parts[p];
    return (
      <div className={'mm-coach mm-coach-' + p} role="status">
        <h4>{info.tag[lang]}</h4>
        <p>
          <strong>{t('Che cos’è: ', 'What it is: ')}</strong>
          {info.where[lang]}
        </p>
        <p>
          <strong>{t('In questo messaggio: ', 'In this message: ')}</strong>
          {verdict[p]}
        </p>
        <p>
          <strong>{t('Che cosa fai: ', 'What you do: ')}</strong>
          {info.how[lang]}
        </p>
      </div>
    );
  };
  return (
    <section className="mailmock" aria-labelledby={uid + '-title'}>
      <p className="mm-ribbon" aria-hidden="true">
        {t('Simulazione', 'Simulation')}
      </p>
      <h3 id={uid + '-title'}>{mailMock.title[lang]}</h3>
      <p>{mailMock.intro[lang]}</p>
      <label className="mm-hints">
        <input type="checkbox" checked={hints} onChange={(e) => setHints(e.target.checked)} />{' '}
        {mailMock.hintsLabel[lang]}
      </label>
      <div className="mm-detail">
        <p>
          <strong>{mailMock.todoTitle[lang]}</strong>
        </p>
        <ul className="mm-todo">
          {parts.map((p) => (
            <li key={p} className={seen.has(p) ? 'is-done' : ''}>
              <span aria-hidden="true">
                {seen.has(p) ? <CheckIcon className="icon" /> : <CircleIcon className="icon" />}
              </span>{' '}
              {mailMock.todo[p][lang]}
              <span className="mm-sr">{seen.has(p) ? t(' (fatto)', ' (done)') : ''}</span>
            </li>
          ))}
        </ul>
        <p className="mm-progress">{mailMock.progress(seen.size, parts.length)[lang]}</p>
      </div>
      <div className="mm-window gm ds-theme-day" role="group" aria-label={t('Webmail simulata', 'Simulated webmail')}>
        <div className="mm-bar">
          <span className="mm-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="mm-url" aria-hidden="true">
            <LockIcon className="icon" /> webmail.example/inbox
          </span>
        </div>
        <div className="gm-top" aria-hidden="true">
          <span className="gm-burger">
            <MenuIcon className="icon" />
          </span>
          <span className="gm-logo">
            <span className="gm-logo-mark">
              <MailIcon className="icon" />
            </span>{' '}
            {t('Webmail', 'Webmail')}
          </span>
          <span className="gm-search">
            <SearchIcon className="icon" /> {t('Cerca nella posta', 'Search mail')}
          </span>
          <span className="gm-me">M</span>
        </div>
        <div className="mm-app gm-app">
          <nav className="mm-folders gm-side" aria-hidden="true">
            <span className="gm-compose-btn">
              <PencilIcon className="icon" /> {t('Scrivi', 'Compose')}
            </span>
            {FOLDERS.map((f, i) => (
              <span key={i} className={'mm-folder' + (i === 0 ? ' is-on' : '')}>
                <span className="gm-ico">{f.icon}</span>
                <span className="gm-fname">{f.name[lang]}</span>
                {f.count ? <b>{f.count}</b> : null}
              </span>
            ))}
          </nav>
          <div className="mm-list gm-main" aria-hidden="true">
            <div className="gm-tabs">
              <span className="is-on">
                <MailIcon className="icon" /> {t('Principale', 'Primary')}
              </span>
              <span>
                <TagIcon className="icon" /> {t('Promozioni', 'Promotions')}
              </span>
              <span>
                <UsersIcon className="icon" /> {t('Social', 'Social')}
              </span>
            </div>
            <ul className="gm-rows">
              <li className="is-on is-unread">
                <span className="gm-chk">
                  <SquareIcon className="icon" />
                </span>
                <span className="gm-star">
                  <StarIcon className="icon" />
                </span>
                <b>{displayName(senderLine)}</b>
                <span className="gm-snip">
                  <strong>{content.subject[lang]}</strong> – {snippet}
                </span>
                <time>{t('adesso', 'now')}</time>
              </li>
              {INBOX_FILLER.map((r, i) => (
                <li key={i}>
                  <span className="gm-chk">
                    <SquareIcon className="icon" />
                  </span>
                  <span className="gm-star">
                    <StarIcon className="icon" />
                  </span>
                  <b>{r.from[lang]}</b>
                  <span className="gm-snip">
                    <strong>{r.subject[lang]}</strong> – {r.snippet[lang]}
                  </span>
                  <time>{r.time}</time>
                </li>
              ))}
            </ul>
          </div>
          <article className="mm-pane gm-pane">
            <div className="gm-tools mm-toolbar">
              <span className="gm-tool-ico" aria-hidden="true">
                <ArrowLeftIcon className="icon" />
              </span>
              <button
                type="button"
                className="gm-icon"
                aria-label={t('Archivia', 'Archive')}
                title={t('Archivia', 'Archive')}
                onClick={decor('Archivia', 'Archive')}
              >
                <ArchiveIcon className="icon" />
              </button>
              <button
                type="button"
                className="gm-icon"
                aria-label={t('Segnala phishing', 'Report phishing')}
                title={t('Segnala phishing', 'Report phishing')}
                onClick={decor('Segnala phishing', 'Report phishing')}
              >
                <FlagIcon className="icon" />
              </button>
              <button
                type="button"
                className="gm-icon"
                aria-label={t('Elimina', 'Delete')}
                title={t('Elimina', 'Delete')}
                onClick={decor('Elimina', 'Delete')}
              >
                <TrashIcon className="icon" />
              </button>
              <span className="gm-sep" aria-hidden="true" />
              <button
                type="button"
                className="gm-icon"
                aria-label={t('Segna come non letto', 'Mark as unread')}
                title={t('Segna come non letto', 'Mark as unread')}
                onClick={decor('Segna come non letto', 'Mark as unread')}
              >
                <MailIcon className="icon" />
              </button>
              <button
                type="button"
                className="gm-icon"
                aria-label={t('Posticipa', 'Snooze')}
                title={t('Posticipa', 'Snooze')}
                onClick={decor('Posticipa', 'Snooze')}
              >
                <ClockIcon className="icon" />
              </button>
            </div>
            {toast && (
              <p className="mm-toast" role="status">
                {toast}
              </p>
            )}
            <div className="mm-row mm-subject">
              <strong>{content.subject[lang]}</strong>
              <span className="mm-label-chip" aria-hidden="true">
                {t('Posta in arrivo', 'Inbox')} ×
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
                <span className="mm-tome">
                  {t('a me', 'to me')}
                  <button
                    type="button"
                    className="gm-details-btn"
                    aria-expanded={showDetails}
                    aria-label={t('Mostra dettagli', 'Show details')}
                    onClick={() => setShowDetails(!showDetails)}
                  >
                    <ChevronDownIcon className="icon" />
                  </button>
                </span>
              </span>
              <span className="mm-date">{date}</span>
              <span className="mm-menuwrap">
                <button
                  type="button"
                  className={'gm-icon' + hint('source')}
                  aria-expanded={menuOpen}
                  aria-haspopup="true"
                  aria-label={t('Altro', 'More')}
                  title={t('Altro', 'More')}
                  onClick={() => setMenuOpen(!menuOpen)}
                >
                  ⋮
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
            {showDetails && (
              <dl className="gm-details">
                <dt>{t('da:', 'from:')}</dt>
                <dd>{senderLine}</dd>
                {clues.replyTo && (
                  <>
                    <dt>{t('rispondi a:', 'reply-to:')}</dt>
                    <dd>{clues.replyTo}</dd>
                  </>
                )}
                <dt>{t('a:', 'to:')}</dt>
                <dd>{t('me', 'me')}</dd>
                <dt>{t('data:', 'date:')}</dt>
                <dd>{date}</dd>
                <dt>{t('inviato da:', 'mailed-by:')}</dt>
                <dd>{domainOf(clues.returnPath ?? '') || domainOf(bareAddress(senderLine)) || '—'}</dd>
                <dt>{t('firmato da:', 'signed-by:')}</dt>
                <dd>
                  {/dkim=pass/i.test(clues.auth)
                    ? domainOf(bareAddress(senderLine))
                    : t('— (nessuna firma valida)', '— (no valid signature)')}
                </dd>
              </dl>
            )}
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
                  <QrArt className="mm-qr" />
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
                    <PaperclipIcon className="icon" /> {attachment.name}
                    {attachment.size && <span className="mm-size"> · {attachment.size}</span>}
                  </button>
                </div>
              )}
              {note('attach')}
              {content.footer && <p className="mm-foot">{content.footer[lang]}</p>}
            </div>
            <div className="gm-replybar">
              <button type="button" className={'gm-pill' + hint('reply')} onClick={() => pick('reply')}>
                <ReplyIcon className="icon" /> {t('Rispondi', 'Reply')}
              </button>
              <button type="button" className="gm-pill" onClick={decor('Inoltra', 'Forward')}>
                <ForwardIcon className="icon" /> {t('Inoltra', 'Forward')}
              </button>
            </div>
            {note('reply')}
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
            {showSource && !content.noSource && (
              <div className="mm-origsum" role="group" aria-label={t('Messaggio originale', 'Original message')}>
                <span className="mm-origsum__title">
                  {t('Autenticazione del messaggio', 'Message authentication')}
                </span>
                <ul className="mm-origsum__auth">
                  {authRows.map((row) => (
                    <li key={row.key} className="mm-origsum__chip">
                      <b>{row.key}</b> {row.status}
                    </li>
                  ))}
                </ul>
                <span className="mm-origsum__hint">
                  {t('«pass» non significa affidabile.', '“pass” does not mean trustworthy.')}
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
    </section>
  );
}
