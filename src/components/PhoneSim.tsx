import { useEffect, useReducer, useRef, useState } from 'react';
import type { Language } from '../types';
import {
  BR001,
  BR001_GENUINE,
  phoneDecisionText,
  phoneInspect,
  phoneScene,
  type Confidence,
  type Hypothesis,
  type Inspectable
} from '../sim/br001';
import { canEnd, decisionOf, initialSim, reduceSim, reviewAnalyst, type Screen } from '../sim/engine';
import { SimAbout } from './SimAbout';
import { SimNav } from './SimNav';
import { startVariant } from '../sim/variant';
import { NextSteps } from './NextSteps';
import { Continuation } from './Continuation';
import { useRecordPractice } from './useRecordPractice';
import { GlossaryLinks, TermHelp } from './SimParts';
import { INBOX_THREADS, type InboxThread } from '../content/phoneInbox';
import './PhoneSim.css';
import { simText } from '../i18n/simText';
import { PHONE_SIM_TEXT } from '../i18n/sim/phoneSim';

const hypotheses: Hypothesis[] = ['suspicious', 'legitimate', 'insufficient'];
const confidences: Confidence[] = ['low', 'medium', 'high'];

export default function PhoneSim({ lang }: { lang: Language }) {
  const t = simText(PHONE_SIM_TEXT, lang);
  const [s, dispatch] = useReducer(reduceSim, undefined, () => initialSim('citizen', startVariant('br-001')));
  const [reply, setReply] = useState('');
  const [url, setUrl] = useState('');
  const [code, setCode] = useState('');
  const [scanUrl, setScanUrl] = useState('');
  const [draft, setDraft] = useState<{ h: Hypothesis; c: Confidence }>({ h: 'suspicious', c: 'medium' });
  // AN-20: which conversation is open inside Messages. `null` shows the inbox list,
  // `'scam'` the SMS under analysis, otherwise a read-only benign thread. This is
  // presentation only — the engine state never leaves `screen: 'messages'`.
  type Thread = 'scam' | InboxThread['id'] | null;
  const [thread, setThread] = useState<Thread>(null);
  const benignThread = (id: Thread): InboxThread | undefined => INBOX_THREADS.find((row) => row.id === id);
  const openThread = benignThread(thread);
  const analyst = s.mode === 'analyst';
  const decision = decisionOf(s);
  const scene = phoneScene(s.variant);
  const inspect = phoneInspect(s.variant);
  const picked = decision ? phoneDecisionText(s.variant, decision) : null;
  useRecordPractice('br-001', picked?.tone, decision, s.variant);
  const review = reviewAnalyst(s);
  const outcome = {
    appropriate: t('appropriate-decision'),
    incomplete: t('prudent-but-incomplete'),
    risky: t('potentially-risky-decision')
  };
  const go = (screen: Screen) => dispatch({ type: 'go', screen });
  const locked = !!s.ending;
  const apps: { id: Screen; label: string }[] = [
    { id: 'messages', label: t('messages') },
    { id: 'mail', label: t('mail') },
    { id: 'browser', label: 'Browser' },
    ...(analyst ? [{ id: 'scanner' as Screen, label: t('url-scanner') }] : [])
  ];
  const notebookNote = (e: Inspectable) => inspect[e];
  const phoneRef = useRef<HTMLDivElement>(null);
  const outcomeRef = useRef<HTMLDivElement>(null);
  const cancelPreview = useRef<HTMLButtonElement>(null);
  const lastScreen = useRef(s.screen + ':' + thread);
  const previewWasOpen = useRef(false);

  useEffect(() => {
    const currentScreen = s.screen + ':' + thread;
    if (lastScreen.current !== currentScreen && !s.ending) phoneRef.current?.focus({ preventScroll: true });
    lastScreen.current = currentScreen;
  }, [s.screen, thread, s.ending]);

  useEffect(() => {
    if (s.linkSheet) cancelPreview.current?.focus();
    else if (previewWasOpen.current && s.screen === 'messages' && !s.ending)
      phoneRef.current?.querySelector<HTMLButtonElement>('.ph-link')?.focus();
    previewWasOpen.current = s.linkSheet;
  }, [s.linkSheet, s.screen, s.ending]);

  useEffect(() => {
    if (s.ending) outcomeRef.current?.focus();
  }, [s.ending]);

  function clearDrafts() {
    setReply('');
    setUrl('');
    setCode('');
    setScanUrl('');
    setThread(null);
    setDraft({ h: 'suspicious', c: 'medium' });
  }

  return (
    <section className="mailmock phonesim phone-pilot" aria-labelledby="phonesim-title">
      <p className="mm-ribbon" aria-hidden="true">
        {t('simulation')} · {BR001.id}
      </p>
      <h1 id="phonesim-title">{t('virtual-phone-delivery-sms')}</h1>
      <p>{t('a-fake-phone-with-invented-data')}</p>
      <div role="group" aria-label={t('perspective')} className="lab-tracks">
        {(['citizen', 'analyst'] as const).map((m) => (
          <button
            key={m}
            type="button"
            className="ds-btn ds-btn--sm"
            aria-pressed={s.mode === m}
            onClick={() => {
              clearDrafts();
              dispatch({ type: 'mode', mode: m });
            }}
          >
            {m === 'citizen' ? t('in-the-scene') : t('look-like-an-analyst')}
          </button>
        ))}
      </div>
      <p>{analyst ? BR001.analystNote[lang] : t('in-the-scene-recognise-the-risk')}</p>

      <div className="phone-session">
        <div
          className="phone ds-theme-day phone-sms ph-os"
          ref={phoneRef}
          tabIndex={-1}
          role="group"
          aria-label={t('simulated-phone')}
        >
          <div className="ph-status" aria-hidden="true">
            <span>{BR001.time}</span>
            <span>{t('simulated')}</span>
          </div>

          {s.screen === 'lock' && (
            <div className="ph-lock">
              <p className="ph-clock" aria-hidden="true">
                {BR001.time}
              </p>
              <div className="ph-notifs" role="group" aria-label={t('notifications')}>
                <button
                  type="button"
                  className="ph-notif"
                  onClick={() => {
                    setThread('scam');
                    go('messages');
                  }}
                >
                  <small>SMS · {BR001.time}</small>
                  <b>{scene.contact[lang]}</b>
                  <span>{scene.message[lang]}</span>
                  <span className="mm-sr"> — {t('tap-to-open-messages')}</span>
                </button>
                {INBOX_THREADS.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    className="ph-notif"
                    onClick={() => {
                      setThread(row.id);
                      go('messages');
                    }}
                  >
                    <small>SMS · {row.time}</small>
                    <b>{row.contact[lang]}</b>
                    <span>{row.preview[lang]}</span>
                    <span className="mm-sr"> — {t('tap-to-open-messages')}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {s.screen === 'home' && (
            <div className="ph-home">
              {apps.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className="ph-app"
                  disabled={locked}
                  onClick={() => {
                    if (a.id === 'messages') setThread(null);
                    go(a.id);
                  }}
                >
                  <span aria-hidden="true">{a.label.slice(0, 1)}</span>
                  {a.label}
                </button>
              ))}
            </div>
          )}

          {s.screen === 'messages' && thread === null && (
            <div className="ph-pane">
              <h2>{t('conversations')}</h2>
              <ul className="ph-inbox">
                <li>
                  <button type="button" className="ph-thread" disabled={locked} onClick={() => setThread('scam')}>
                    <span className="ph-thread-top">
                      <b>{scene.contact[lang]}</b>
                      <small>{BR001.time}</small>
                    </span>
                    <span className="ph-thread-prev">{scene.message[lang]}</span>
                    <span className="ph-dot" aria-label={t('unread')} />
                  </button>
                </li>
                {INBOX_THREADS.map((row) => (
                  <li key={row.id}>
                    <button type="button" className="ph-thread" disabled={locked} onClick={() => setThread(row.id)}>
                      <span className="ph-thread-top">
                        <b>{row.contact[lang]}</b>
                        <small>{row.time}</small>
                      </span>
                      <span className="ph-thread-prev">{row.preview[lang]}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {s.screen === 'messages' && openThread && (
            <div className="ph-pane">
              <button type="button" className="ph-back" onClick={() => setThread(null)}>
                {t('back-to-inbox')}
              </button>
              <div className="ph-head">
                <span className="ph-avatar" aria-hidden="true">
                  {openThread.contact[lang].slice(0, 1)}
                </span>
                <span className="ph-who" aria-disabled="true">
                  <b>{openThread.contact[lang]}</b>
                  <small>{openThread.sub[lang]}</small>
                </span>
              </div>
              <div className="ph-body">
                <p className="ph-day">
                  {t('today')}, {openThread.time}
                </p>
                {openThread.messages.map((line, i) => (
                  <div key={i} className="ph-msg ph-them">
                    {line[lang]}
                  </div>
                ))}
              </div>
              <div className="ph-info" role="note">
                <p>
                  <strong>{t('why-this-is-safe')}</strong>
                </p>
                <p>{openThread.note[lang]}</p>
                <p className="soc-note">{t('nothing-to-open-here')}</p>
              </div>
            </div>
          )}

          {s.screen === 'messages' && thread === 'scam' && (
            <>
              <button type="button" className="ph-back" onClick={() => setThread(null)}>
                {t('back-to-inbox')}
              </button>
              <div className="ph-head">
                <span className="ph-avatar" aria-hidden="true">
                  S
                </span>
                <button
                  type="button"
                  className="ph-who"
                  aria-expanded={s.senderOpen}
                  disabled={locked}
                  onClick={() => dispatch({ type: 'sender' })}
                >
                  <b>{scene.contact[lang]}</b>
                  <small>{BR001.contactSub[lang]}</small>
                  <span className="mm-sr"> — {t('contact-info')}</span>
                </button>
              </div>
              {s.senderOpen && (
                <div className="ph-info">
                  <p>
                    <strong>{inspect.sender.title[lang]}</strong>
                  </p>
                  <p>{inspect.sender.observation[lang]}</p>
                </div>
              )}
              <div className="ph-body">
                <p className="ph-day">
                  {t('today')}, {BR001.time}
                </p>
                <div className="ph-msg ph-them">
                  <span>{scene.message[lang]} </span>
                  <button
                    type="button"
                    className="ph-link"
                    disabled={locked}
                    aria-expanded={s.linkSheet}
                    aria-controls="ph-link-sheet"
                    onClick={() => dispatch({ type: 'preview-link' })}
                  >
                    {BR001.linkLabel[lang]}
                  </button>
                </div>
              </div>
              <div className="ph-compose">
                <label className="mm-sr" htmlFor="ph-reply">
                  {t('sms-message')}
                </label>
                <input
                  id="ph-reply"
                  type="text"
                  value={reply}
                  disabled={locked}
                  placeholder={t('sms-message')}
                  onChange={(e) => setReply(e.target.value)}
                />
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!reply.trim() || !canEnd(s)}
                  onClick={() => {
                    dispatch({ type: 'reply' });
                    setReply('');
                  }}
                >
                  {t('send')}
                </button>
              </div>
              <div className="ph-actions">
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!canEnd(s)}
                  onClick={() => dispatch({ type: 'report' })}
                >
                  {t('report-as-spam-and-block')}
                </button>
                <button
                  type="button"
                  className="ds-btn ds-btn--sm"
                  disabled={!canEnd(s)}
                  onClick={() => dispatch({ type: 'delete' })}
                >
                  {t('delete-conversation')}
                </button>
              </div>
              {s.linkSheet && (
                <div
                  className="ph-sheet"
                  id="ph-link-sheet"
                  role="group"
                  aria-label={t('link-preview')}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      e.stopPropagation();
                      dispatch({ type: 'close-sheet' });
                    }
                  }}
                >
                  <p>
                    <strong>{t('open-this-link')}</strong>
                  </p>
                  <p>
                    {t('destination')}: <code>{scene.linkHost.replace(/\./g, '[.]')}</code>
                  </p>
                  <p className="soc-note">{inspect.link.observation[lang]}</p>
                  <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'open-link' })}>
                    {t('open')}
                  </button>{' '}
                  <button
                    type="button"
                    className="ds-btn ds-btn--sm ds-btn-primary"
                    ref={cancelPreview}
                    onClick={() => dispatch({ type: 'close-sheet' })}
                  >
                    {t('cancel')}
                  </button>
                </div>
              )}
            </>
          )}

          {s.screen === 'mail' && (
            <div className="ph-pane">
              <h2>{t('inbox')}</h2>
              <div className="ph-card">
                <p>
                  <b>{BR001.order.subject[lang]}</b>
                  <br />
                  <small>{BR001.order.from}</small>
                </p>
                {s.evidence.includes('order') ? (
                  <p>{BR001.order.body[lang]}</p>
                ) : (
                  <button
                    type="button"
                    className="ds-btn ds-btn--sm"
                    disabled={locked}
                    onClick={() => dispatch({ type: 'read-order' })}
                  >
                    {t('open-message')}
                  </button>
                )}
              </div>
            </div>
          )}

          {s.screen === 'browser' && (
            <div className="ph-pane">
              <form
                className="ph-urlbar"
                onSubmit={(e) => {
                  e.preventDefault();
                  dispatch({ type: 'browse', url });
                }}
              >
                <label className="mm-sr" htmlFor="ph-url">
                  {t('address')}
                </label>
                <input
                  id="ph-url"
                  type="text"
                  value={url}
                  disabled={locked}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={t('type-an-address')}
                  onChange={(e) => setUrl(e.target.value)}
                />
                <button type="submit" className="ds-btn ds-btn--sm" disabled={locked}>
                  {t('go')}
                </button>
              </form>
              {s.page === 'blank' && <p className="soc-note">{t('no-page-open-type-an-address')}</p>}
              {s.page === 'notfound' && <p>{t('page-not-found-simulated')}</p>}
              {s.page === 'fake' && <p role="alert">{BR001.fakePage[lang]}</p>}
              {s.variant === 'genuine' && s.ending === 'open' && <p role="status">{BR001_GENUINE.openedPage[lang]}</p>}
              {(s.page === 'tracking-form' || s.page === 'tracking-none') && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    dispatch({ type: 'track', code });
                  }}
                >
                  <h2>{BR001.courier.name}</h2>
                  <label htmlFor="ph-code">{t('tracking-code')}</label>{' '}
                  <input
                    id="ph-code"
                    type="text"
                    value={code}
                    autoComplete="off"
                    onChange={(e) => setCode(e.target.value)}
                  />{' '}
                  <button type="submit" className="ds-btn ds-btn--sm">
                    {t('search')}
                  </button>
                  {s.page === 'tracking-none' && <p role="status">{BR001.tracking.none[lang]}</p>}
                </form>
              )}
              {s.page === 'tracking-result' && (
                <div role="status">
                  <h2>{BR001.courier.name}</h2>
                  <p>{BR001.tracking.result[lang]}</p>
                  <small>{BR001.tracking.limit[lang]}</small>
                </div>
              )}
            </div>
          )}

          {s.screen === 'scanner' && (
            <div className="ph-pane">
              <h2>{t('url-scanner-simulated')}</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  dispatch({ type: 'scan', url: scanUrl });
                }}
              >
                <label className="mm-sr" htmlFor="ph-scan">
                  URL
                </label>
                <input
                  id="ph-scan"
                  type="text"
                  value={scanUrl}
                  disabled={locked}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="dominio.example"
                  onChange={(e) => setScanUrl(e.target.value)}
                />{' '}
                <button type="submit" className="ds-btn ds-btn--sm" disabled={locked}>
                  {t('scan')}
                </button>
              </form>
              {s.scanned ? (
                <div role="status">
                  <p>
                    {s.variant === 'genuine' ? BR001_GENUINE.scannerRegistered[lang] : BR001.scanner.registered[lang]}
                  </p>
                  <small>{BR001.scanner.limit[lang]}</small>
                </div>
              ) : (
                <p className="soc-note">{t('paste-the-links-domain-no-request')}</p>
              )}
            </div>
          )}

          {s.screen !== 'lock' && (
            <button type="button" className="ph-homebtn" onClick={() => go('home')} aria-label={t('home')}>
              ⌂ Home
            </button>
          )}
        </div>

        <aside className="card phone-notebook" aria-label={t('evidence-notebook')}>
          <div className="phone-notebook-head">
            <h2>{t('evidence-notebook')}</h2>
            <span className="ds-badge" role="status">
              {t('observations-count')}: {s.evidence.length}
            </span>
          </div>
          {s.evidence.length === 0 ? (
            <p>{t('use-the-phone-apps-to-collect')}</p>
          ) : (
            <ul>
              {s.evidence.map((e) => (
                <li key={e} className="phone-observation">
                  <strong>{notebookNote(e).title[lang]}:</strong> {notebookNote(e).observation[lang]}{' '}
                  <small>
                    ({t('what-cannot-be-inferred')}: {notebookNote(e).limit[lang]})
                  </small>
                </li>
              ))}
            </ul>
          )}
          {analyst && s.evidence.length > 0 && !s.ending && (
            <fieldset>
              <legend>{t('hypothesis')}</legend>
              {hypotheses.map((h) => (
                <label key={h} className="assess-option">
                  <input type="radio" name="hyp" checked={draft.h === h} onChange={() => setDraft({ ...draft, h })} />{' '}
                  {h === 'suspicious'
                    ? t('suspicious-to-verify')
                    : h === 'legitimate'
                      ? t('probably-legitimate')
                      : t('insufficient-data')}
                </label>
              ))}
              <label>
                {t('confidence')}{' '}
                <select value={draft.c} onChange={(e) => setDraft({ ...draft, c: e.target.value as Confidence })}>
                  {confidences.map((c) => (
                    <option key={c} value={c}>
                      {c === 'low' ? t('low') : c === 'medium' ? t('medium') : t('high')}
                    </option>
                  ))}
                </select>
              </label>{' '}
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                onClick={() => dispatch({ type: 'hypothesize', hypothesis: draft.h, confidence: draft.c })}
              >
                {t('record-the-hypothesis')}
              </button>
              {s.hypothesis && (
                <p role="status">
                  {t('hypothesis-recorded')}: <strong>{s.hypothesis}</strong> ({s.confidence})
                </p>
              )}
            </fieldset>
          )}
          <TermHelp lang={lang} ids={['smishing', 'url-shortener']} />
        </aside>
      </div>

      {picked && (
        <div className="card phone-result" ref={outcomeRef} tabIndex={-1} role="status">
          <h2>{outcome[picked.tone]}</h2>
          <p>{picked.consequence[lang]}</p>
          <p>{picked.debrief[lang]}</p>
          <Continuation id="br-001" decision={decision} variant={s.variant} lang={lang} />
          <NextSteps id="br-001" tone={picked.tone} variant={s.variant} lang={lang} />
          {review && (
            <>
              <h3>{t('analyst-review')}</h3>
              <ul>
                <li>{review.calibrated ? t('calibrated-confidence') : t('confidence-too-high-for-the-evidence')}</li>
                <li>
                  {review.hypothesisOk
                    ? t('the-hypothesis-stays-a-hypothesis-not')
                    : t('a-legitimacy-hypothesis-is-not-supported')}
                </li>
                <li>
                  {review.independent
                    ? t('you-verified-through-an-independent-channel')
                    : t('an-independent-channel-check-is-missing')}
                </li>
              </ul>
            </>
          )}
          <small>
            {t('related-concepts')}: {BR001.concepts[lang]}.
          </small>
          <GlossaryLinks lang={lang} ids={['smishing', 'phishing', 'url-shortener']} />
          <p>
            <button
              type="button"
              className="ds-btn"
              onClick={() => {
                clearDrafts();
                dispatch({ type: 'retry' });
              }}
            >
              {t('repeat-simulation')}
            </button>
          </p>
        </div>
      )}
      <SimAbout lang={lang} tools={BR001.tools[lang]} />
      <SimNav current="br-001" lang={lang} />
    </section>
  );
}
