import { useEffect, useId, useState, type ReactNode } from 'react';
import { chatMock, type ChatPart } from '../content/onboarding';
import type { Scenario } from '../content/dailyChallenge';
import type { Language } from '../types';
import { CheckIcon, CircleIcon, PauseIcon, PlayIcon, SendIcon } from './icons';
import { simText } from '../i18n/simText';
import { CHAT_MOCK_TEXT, CHAT_MOCK_FMT } from '../i18n/ui/chatMock';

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
  const t = simText(CHAT_MOCK_TEXT, lang);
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
  const sub = chat.group ? CHAT_MOCK_FMT.participants(chat.group.members)[lang] : chat.sender.number;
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
        ? CHAT_MOCK_FMT.theLinkIsShortened(hostOf(link.href))[lang]
        : CHAT_MOCK_FMT.theLinkGoesTo(hostOf(link.href))[lang]
      : '',
    voice: voice ? voice.transcript[lang] : '',
    reply: chat.replyNote[lang],
    report: t('here-report-and-block-would-be'),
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
          <strong>{t('what-it-is')}</strong>
          {info.where[lang]}
        </p>
        {verdict[p] && (
          <p>
            <strong>{t('in-this-chat')}</strong>
            {verdict[p]}
          </p>
        )}
        <p>
          <strong>{t('what-you-do')}</strong>
          {info.how[lang]}
        </p>
      </div>
    );
  };
  const initial = (name.replace(/[^\p{L}\p{N}+]/gu, '')[0] ?? '?').toUpperCase();
  const decor = (it: string, en: string) => () => {
    setMenuOpen(false);
    setToast(CHAT_MOCK_FMT.doesNothingInThe(it, en)[lang]);
  };
  return (
    <section className="mailmock chatmock" aria-labelledby={uid + '-title'}>
      <p className="mm-ribbon" aria-hidden="true">
        {t('simulation')}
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
              <span className="mm-sr">{seen.has(p) ? t('done') : ''}</span>
            </li>
          ))}
        </ul>
        <p className="mm-progress">{chatMock.progress(seen.size, parts.length)[lang]}</p>
      </div>
      <div className={'phone ds-theme-day phone-' + chat.channel} role="group" aria-label={t('simulated-phone')}>
        <div className="ph-status" aria-hidden="true">
          <span>9:41</span>
          <span>
            {chat.channel === 'sms'
              ? 'SMS'
              : chat.channel === 'messenger'
                ? 'Messenger · ' + t('simulated')
                : chat.channel === 'telegram'
                  ? 'Telegram · ' + t('simulated')
                  : t('chat-simulated')}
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
              aria-label={t('more')}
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
                  {t('contact-info')}
                </button>
                <button type="button" role="menuitem" onClick={() => pick('report')}>
                  {t('report-and-block')}
                </button>
                <button type="button" role="menuitem" onClick={decor('Cerca', 'Search')}>
                  {t('search')}
                </button>
                <button type="button" role="menuitem" onClick={decor('Silenzia', 'Mute')}>
                  {t('mute')}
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
            <p>{chat.sender.saved ? t('saved-in-your-contacts') : t('not-in-your-contacts')}</p>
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
                    {played ? t('hide') : t('play')} · {m.voice.length}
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
            {hoverLink ? t('destination') + hoverLink : t('tap-a-link-to-see-where')}
          </div>
        )}
        {showDraft && (
          <div className="ph-draft" aria-hidden="true">
            {t('you-are-about-to-reply-to')}
          </div>
        )}
        <div className="ph-input">
          <button
            type="button"
            className={'ph-field' + hint('reply')}
            aria-expanded={showDraft}
            onClick={() => pick('reply')}
          >
            {chat.channel === 'sms' ? t('text-message') : t('type-a-message')}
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
