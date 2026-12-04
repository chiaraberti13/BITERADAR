import { useEffect, useId, useState, type ReactNode } from 'react';
import { chatMock, type ChatPart } from '../content/onboarding';
import type { Scenario } from '../content/dailyChallenge';
import type { Language } from '../types';
import { CheckIcon, CircleIcon, PauseIcon, PlayIcon, SendIcon } from './icons';

const hostOf = (href: string) => /^https?:\/\/([^/]+)/.exec(href)?.[1] ?? href;

interface Props {
  scenario: Scenario;
  lang: Language;
}

/**
 * Fully synthetic SMS / WhatsApp-style chat on a phone. Real controls (the contact name, the link, the
 * writing field, the ⋮ menu, voice notes) answer with a note placed right under the phone. Links are
 * plain text and nothing is sent or opened.
 */
export function ChatMock({ scenario, lang }: Props) {
  const uid = useId();
  const chat = scenario.chat;
  const [active, setActive] = useState<ChatPart | null>(null);
  const [seen, setSeen] = useState<Set<ChatPart>>(new Set());
  const [menuOpen, setMenuOpen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [showDraft, setShowDraft] = useState(false);
  const [hoverLink, setHoverLink] = useState('');
  const [played, setPlayed] = useState(false);
  const [hints, setHints] = useState(true);
  const [toast, setToast] = useState('');
  useEffect(() => {
    const close = () => {
      setActive(null);
      setMenuOpen(false);
      setShowInfo(false);
      setShowDraft(false);
      setHoverLink('');
      setToast('');
    };
    const onDown = (e: Event) => {
      if (!(e.target as Element | null)?.closest?.('.phone, .mm-coach, .mm-outside, .mm-hints')) close();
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
  if (!chat) return null;
  const t = (it: string, en: string) => (lang === 'it' ? it : en);
  const link = chat.messages.find((m) => m.link)?.link;
  const voice = chat.messages.find((m) => m.voice)?.voice;
  const parts: ChatPart[] = [
    'sender',
    ...(link ? (['link'] as const) : []),
    ...(voice ? (['voice'] as const) : []),
    'reply',
    'report',
    'context'
  ];
  const name = chat.group ? chat.group.name[lang] : chat.sender.name[lang];
  const sub = chat.group
    ? t(`${chat.group.members} partecipanti`, `${chat.group.members} participants`)
    : chat.sender.number;
  const pick = (p: ChatPart) => {
    setActive(p);
    setSeen((s) => new Set(s).add(p));
    setShowInfo(p === 'sender');
    setShowDraft(p === 'reply');
    if (p !== 'report') setMenuOpen(false);
    if (p !== 'link') setHoverLink('');
    setToast('');
  };
  const verdict: Record<ChatPart, string> = {
    sender: chat.sender.facts.map((f) => f[lang]).join(' '),
    link: link
      ? link.short
        ? t(
            `Il link è accorciato (${hostOf(link.href)}): la destinazione vera non si vede finché non lo apri. È già un motivo per fermarsi.`,
            `The link is shortened (${hostOf(link.href)}): the real destination is hidden until you open it. That alone is a reason to stop.`
          )
        : t(
            `Il link porta a ${hostOf(link.href)}. Confronta questo nome con il sito che conosci: è lo stesso?`,
            `The link goes to ${hostOf(link.href)}. Compare this name with the site you know: is it the same?`
          )
      : '',
    voice: voice ? voice.transcript[lang] : '',
    reply: chat.replyNote[lang],
    report: t(
      'Qui «Segnala e blocca» sarebbe una mossa sensata se il messaggio ti sembra sospetto. In questa simulazione non parte nulla.',
      'Here “Report and block” would be a sensible move if the message looks suspicious. Nothing is sent in this simulation.'
    ),
    context: chat.context[lang]
  };
  const hint = (p: ChatPart) => (hints && !seen.has(p) ? ' is-hint' : '');
  const note = (p: ChatPart): ReactNode => {
    if (active !== p) return null;
    const info = chatMock.parts[p];
    return (
      <div className={'mm-coach mm-coach-' + p} role="status">
        <h4>{info.tag[lang]}</h4>
        <p>
          <strong>{t('Che cos’è: ', 'What it is: ')}</strong>
          {info.where[lang]}
        </p>
        {verdict[p] && (
          <p>
            <strong>{t('In questa chat: ', 'In this chat: ')}</strong>
            {verdict[p]}
          </p>
        )}
        <p>
          <strong>{t('Che cosa fai: ', 'What you do: ')}</strong>
          {info.how[lang]}
        </p>
      </div>
    );
  };
  const initial = (name.replace(/[^\p{L}\p{N}+]/gu, '')[0] ?? '?').toUpperCase();
  const decor = (it: string, en: string) => () => {
    setMenuOpen(false);
    setToast(t(`${it}: nel telefono simulato non fa nulla.`, `${en}: does nothing in the simulated phone.`));
  };
  return (
    <section className="mailmock chatmock" aria-labelledby={uid + '-title'}>
      <p className="mm-ribbon" aria-hidden="true">
        {t('Simulazione', 'Simulation')}
      </p>
      <h3 id={uid + '-title'}>{chatMock.title[lang]}</h3>
      <p>{chatMock.intro[lang]}</p>
      <label className="mm-hints">
        <input type="checkbox" checked={hints} onChange={(e) => setHints(e.target.checked)} />{' '}
        {chatMock.hintsLabel[lang]}
      </label>
      <div className="mm-detail">
        <p>
          <strong>{chatMock.todoTitle[lang]}</strong>
        </p>
        <ul className="mm-todo">
          {parts.map((p) => (
            <li key={p} className={seen.has(p) ? 'is-done' : ''}>
              <span aria-hidden="true">
                {seen.has(p) ? <CheckIcon className="icon" /> : <CircleIcon className="icon" />}
              </span>{' '}
              {chatMock.todo[p][lang]}
              <span className="mm-sr">{seen.has(p) ? t(' (fatto)', ' (done)') : ''}</span>
            </li>
          ))}
        </ul>
        <p className="mm-progress">{chatMock.progress(seen.size, parts.length)[lang]}</p>
      </div>
      <div
        className={'phone ds-theme-day phone-' + chat.channel}
        role="group"
        aria-label={t('Telefono simulato', 'Simulated phone')}
      >
        <div className="ph-status" aria-hidden="true">
          <span>9:41</span>
          <span>
            {chat.channel === 'sms'
              ? 'SMS'
              : chat.channel === 'messenger'
                ? 'Messenger · ' + t('simulato', 'simulated')
                : chat.channel === 'telegram'
                  ? 'Telegram · ' + t('simulato', 'simulated')
                  : t('Chat · simulata', 'Chat · simulated')}
          </span>
        </div>
        <div className="ph-head">
          <span className="ph-back" aria-hidden="true">
            ‹
          </span>
          <span className="ph-avatar" aria-hidden="true">
            {initial}
          </span>
          <button
            type="button"
            className={'ph-who' + hint('sender')}
            aria-expanded={showInfo}
            onClick={() => pick('sender')}
          >
            <b>{name}</b>
            <small>{sub}</small>
          </button>
          <span className="mm-menuwrap">
            <button
              type="button"
              className={'mm-btn ph-more' + hint('report')}
              aria-label={t('Altro', 'More')}
              aria-expanded={menuOpen}
              onClick={() => {
                setMenuOpen(!menuOpen);
                setToast('');
              }}
            >
              ⋮
            </button>
            {menuOpen && (
              <span className="mm-menu" role="menu">
                <button type="button" role="menuitem" onClick={() => pick('sender')}>
                  {t('Info contatto', 'Contact info')}
                </button>
                <button type="button" role="menuitem" onClick={() => pick('report')}>
                  {t('Segnala e blocca', 'Report and block')}
                </button>
                <button type="button" role="menuitem" onClick={decor('Cerca', 'Search')}>
                  {t('Cerca', 'Search')}
                </button>
                <button type="button" role="menuitem" onClick={decor('Silenzia', 'Mute')}>
                  {t('Silenzia', 'Mute')}
                </button>
              </span>
            )}
          </span>
        </div>
        {showInfo && (
          <div className="ph-info">
            <p>
              <strong>{chat.sender.name[lang]}</strong>
              {chat.sender.name[lang] !== chat.sender.number ? ' · ' + chat.sender.number : ''}
            </p>
            <p>
              {chat.sender.saved
                ? t('Salvato nei tuoi contatti.', 'Saved in your contacts.')
                : t('Non è nei tuoi contatti.', 'Not in your contacts.')}
            </p>
            <ul>
              {chat.sender.facts.map((f, i) => (
                <li key={i}>{f[lang]}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="ph-body">
          <p className="ph-day">{chat.day[lang]}</p>
          {chat.messages.map((m, i) => (
            <div key={i} className={'ph-msg ph-' + m.from}>
              {m.voice ? (
                <>
                  <button
                    type="button"
                    className={'ph-voice' + hint('voice')}
                    aria-expanded={played}
                    onClick={() => {
                      setPlayed(!played);
                      pick('voice');
                    }}
                  >
                    {played ? <PauseIcon className="icon" /> : <PlayIcon className="icon" />}{' '}
                    {played ? t('Nascondi', 'Hide') : t('Ascolta', 'Play')} · {m.voice.length}
                  </button>
                  {played && <span className="ph-transcript">{m.voice.transcript[lang]}</span>}
                </>
              ) : (
                <span>{m.text[lang]}</span>
              )}
              {m.link && (
                <button
                  type="button"
                  className={'ph-link' + hint('link')}
                  onMouseEnter={() => setHoverLink(m.link!.href)}
                  onMouseLeave={() => setHoverLink('')}
                  onFocus={() => setHoverLink(m.link!.href)}
                  onBlur={() => setHoverLink('')}
                  onClick={() => {
                    pick('link');
                    setHoverLink(m.link!.href);
                  }}
                >
                  {m.link.href}
                </button>
              )}
              <small>{m.time}</small>
            </div>
          ))}
        </div>
        {link && (
          <div className={'ph-urlbar' + (hoverLink ? ' is-on' : '')} aria-live="polite">
            {hoverLink
              ? t('Destinazione: ', 'Destination: ') + hoverLink
              : t('Tocca un link per vedere dove porta', 'Tap a link to see where it goes')}
          </div>
        )}
        {showDraft && (
          <div className="ph-draft" aria-hidden="true">
            {t('Stai per rispondere a questo contatto…', 'You are about to reply to this contact…')}
          </div>
        )}
        <div className="ph-input">
          <button
            type="button"
            className={'ph-field' + hint('reply')}
            aria-expanded={showDraft}
            onClick={() => pick('reply')}
          >
            {chat.channel === 'sms'
              ? t('Messaggio di testo', 'Text message')
              : t('Scrivi un messaggio', 'Type a message')}
          </button>
          <span className="ph-send" aria-hidden="true">
            <SendIcon className="icon" />
          </span>
        </div>
        {toast && (
          <p className="mm-toast" role="status">
            {toast}
          </p>
        )}
      </div>
      {note('sender')}
      {note('link')}
      {note('voice')}
      {note('reply')}
      {note('report')}
      <div className="mm-outside">
        <h4>{chatMock.outsideTitle[lang]}</h4>
        <p>{chatMock.outsideText[lang]}</p>
        <button
          type="button"
          className={'mm-btn' + hint('context')}
          aria-expanded={active === 'context'}
          onClick={() => pick('context')}
        >
          {chatMock.outsideButton[lang]}
        </button>
        {note('context')}
      </div>
    </section>
  );
}
