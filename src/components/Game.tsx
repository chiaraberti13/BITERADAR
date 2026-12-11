import { useEffect, useRef, useState } from 'react';
import { SCENARIOS, BEC_SCENARIOS, dailyScenario, type GameAnswer, type Scenario } from '../content/dailyChallenge';
import { uiMessages } from '../i18n';
import { download } from '../report/download';
import { answerHelp, clueLegend, gameHelp } from '../content/onboarding';
import { HelpList } from './HelpList';
import { MailMock } from './MailMock';
import { ChatMock } from './ChatMock';
import { buildSource } from '../lib/mailSource';
import { resolveMail } from '../content/mailBodies';
import type { Language } from '../types';
import { ArrowRightIcon, CheckIcon, DiamondIcon, DownloadIcon } from './icons';
import { simText } from '../i18n/simText';
import { GAME_TEXT, GAME_FMT } from '../i18n/ui/game';

const answers: GameAnswer[] = ['legitimate', 'phishing', 'verify-elsewhere'];
const actions = ['proceed', 'report', 'verify'] as const;
type Action = (typeof actions)[number];
type Confidence = 'low' | 'mid' | 'high';
const confidences = ['low', 'mid', 'high'] as const;
type Pick = { answer: GameAnswer; action?: Action; confidence?: Confidence };

function expectedAction(scenario: Scenario & { safeActionChoice?: Action }): Action {
  return scenario.safeActionChoice ?? actions[answers.indexOf(scenario.answer)];
}

function categoryKey(slug?: string): 'auth' | 'bec' | 'links' {
  if (slug === 'payments' || slug === 'pec-and-legal-notices') return 'bec';
  if (
    slug === 'links-and-spoofing' ||
    slug === 'attachment-and-container-analysis' ||
    slug === 'oauth-and-cloud-phishing'
  )
    return 'links';
  return 'auth';
}

type CalKey = 'cal-overconfident' | 'cal-underconfident' | 'cal-doubt' | 'cal-well';
/** Confidence versus correctness: names the calibration gap instead of only grading the answer. */
function calibration(p: Pick, s: Scenario): CalKey | null {
  if (!p.confidence) return null;
  const right = p.answer === s.answer;
  if (!right && p.confidence === 'high') return 'cal-overconfident';
  if (right && p.confidence === 'low') return 'cal-underconfident';
  if (!right) return 'cal-doubt';
  return p.confidence === 'high' ? 'cal-well' : null;
}

const isQr = (s: Scenario) => s.guideSlug === 'qr-codes-and-quishing' || !!resolveMail(s).qr;

export function Game({ lang }: { lang: Language }) {
  const t = simText(GAME_TEXT, lang);
  const game = uiMessages(lang).game;
  const [helpOpen, setHelpOpen] = useState(false);
  const [mode, setMode] = useState('practice'),
    [level, setLevel] = useState(1),
    [channel, setChannel] = useState<'all' | 'email' | 'sms' | 'whatsapp' | 'messenger' | 'telegram' | 'qr'>('all'),
    [index, setIndex] = useState(0),
    [picks, setPicks] = useState<Pick[]>([]),
    [day, setDay] = useState(() => new Date()),
    [notice, setNotice] = useState(''),
    [rawHeaderCaseId, setRawHeaderCaseId] = useState<string | null>(null),
    [retryCases, setRetryCases] = useState<Scenario[]>([]),
    // The settings panel starts open on wide screens and closed on phones, so the case is visible first.
    [settingsOpen, setSettingsOpen] = useState(
      () => typeof window === 'undefined' || !window.matchMedia?.('(max-width: 850px)').matches
    );
  const heading = useRef<HTMLHeadingElement>(null);
  const advancing = useRef(false);
  const actionHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!advancing.current) return;
    advancing.current = false;
    heading.current?.focus();
  }, [index]);

  const pool =
    mode === 'bec'
      ? BEC_SCENARIOS
      : mode === 'daily'
        ? [dailyScenario(day)!]
        : mode === 'campaign'
          ? [...SCENARIOS.slice(0, 3), ...SCENARIOS.slice(8, 11), ...SCENARIOS.slice(18, 21)]
          : mode === 'retry'
            ? retryCases
            : SCENARIOS.filter((s) =>
                channel === 'qr'
                  ? isQr(s)
                  : s.level === level && (channel === 'all' || (s.chat?.channel ?? 'email') === channel)
              );

  const s = pool[index],
    picked = picks[index],
    complete = index >= pool.length;
  const showRawHeaders = !!s && rawHeaderCaseId === s.id;
  const showFeedback = mode !== 'campaign' || (index >= 3 && index < 6);
  // With feedback, the decision is closed by a confidence rating (calibration); blind campaign cases skip it.
  const done = !!picked?.action && (!showFeedback || !!picked.confidence);
  const graded = picks.map((pick, i) => ({
    judgment: pick.answer === pool[i]?.answer,
    action: !!pool[i] && pick.action === expectedAction(pool[i])
  }));
  function counts(start = 0, end = pool.length) {
    const subset = graded.slice(start, end);
    return {
      judgment: subset.filter((item) => item.judgment).length,
      action: subset.filter((item) => item.action).length
    };
  }
  const score = counts();
  const missed = complete ? pool.filter((_, i) => !graded[i]?.judgment || !graded[i]?.action) : [];

  useEffect(() => {
    if (picked && !picked.action) actionHeading.current?.focus();
  }, [picked]);

  useEffect(() => {
    if (complete || picked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      const idx = ['1', '2', '3'].indexOf(e.key);
      if (idx >= 0) {
        e.preventDefault();
        setPicks((prev) => (prev[index] ? prev : [...prev, { answer: answers[idx] }]));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [complete, picked, index]);

  const labels = [t('legitimate'), t('phishing'), game.insufficient];

  const modeNotes: Record<string, string> = {
    practice: t('level-based-practice-1-beginner-3'),
    daily: t('one-shared-daily-case-synced-in'),
    campaign: t('9-case-awareness-protocol-blind-pre'),
    bec: t('investigate-payment-requests-assess-evidence-choose'),
    retry: game.retryDescription
  };

  const levelDescriptions: Record<number, string> = {
    1: t('level-1-foundations-links-iban-otp'),
    2: t('level-2-context-bec-mailing-lists'),
    3: t('level-3-technical-idn-punycode-arc')
  };

  const actionLabels = [game.proceed, game.report, game.verify];
  const formatScore = (result: typeof score, total: number) =>
    game.judgment + ' ' + result.judgment + '/' + total + ' · ' + game.action + ' ' + result.action + '/' + total;
  const shareMode =
    mode === 'daily' ? 'Daily ' + day.toISOString().slice(0, 10) : mode === 'practice' ? mode + ' ' + level : mode;
  const share = 'BiteRadar · ' + shareMode + ' · ' + formatScore(score, pool.length);

  function restart(m: string, l = level) {
    setMode(m);
    setLevel(l);
    setPicks([]);
    setIndex(0);
    setDay(new Date());
    setNotice('');
    setRawHeaderCaseId(null);
  }

  async function card() {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="480">' +
      '<rect width="100%" height="100%" fill="#0c0f14"/>' +
      '<circle cx="810" cy="110" r="170" fill="none" stroke="#60a5fa" stroke-opacity="0.35" stroke-width="3"/>' +
      '<circle cx="810" cy="110" r="105" fill="none" stroke="#4c5e7d" stroke-width="2"/>' +
      '<line x1="810" y1="110" x2="925" y2="-5" stroke="#60a5fa" stroke-width="3"/>' +
      '<text x="64" y="180" font-family="sans-serif" font-weight="600" font-size="60" fill="#edf0f5">BiteRadar · Spot the Phish</text>' +
      '<text x="64" y="265" font-family="monospace" font-size="30" fill="#60a5fa">' +
      share +
      '</text></svg>';
    const img = new Image(),
      url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    try {
      img.src = url;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = 960;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw Error();
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((b) => {
        if (b) download(b, 'biteradar-score.png');
      }, 'image/png');
    } catch {
      setNotice(t('image-unavailable'));
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  const breakdown = complete
    ? (['auth', 'bec', 'links'] as const)
        .map((cat) => {
          const items = pool
            .map((sc, i) => ({ sc, ok: graded[i]?.judgment }))
            .filter((x) => categoryKey(x.sc.guideSlug) === cat);
          return {
            cat,
            total: items.length,
            correct: items.filter((x) => x.ok).length,
            label:
              cat === 'auth'
                ? t('headers-auth-triage')
                : cat === 'bec'
                  ? t('bec-payments-certified-mail')
                  : t('links-idn-attachments'),
            slug: cat === 'auth' ? 'authentication' : cat === 'bec' ? 'payments' : 'links-and-spoofing'
          };
        })
        .filter((b) => b.total > 0)
    : [];

  const simulatedRawHeader = s?.clues && buildSource(s.clues, resolveMail(s), Math.max(0, SCENARIOS.indexOf(s)), lang);

  return (
    <>
      <header className="intro">
        <h1>Spot the Phish</h1>
        <p>{t('practise-spotting-a-scam-in-email')}</p>
        <p className="game-more" aria-label={t('more-simulations')}>
          <a href="#hub">{t('interactive-simulations-sms-calls-qr-chat')}</a>
        </p>
        <button
          className="ds-btn help-toggle"
          type="button"
          aria-expanded={helpOpen}
          aria-controls="game-help"
          onClick={() => setHelpOpen(!helpOpen)}
        >
          {helpOpen ? t('close-the-explanation') : t('how-does-it-work')}
        </button>
      </header>
      <section id="game-help" className="card help-panel" hidden={!helpOpen} aria-label={gameHelp.title[lang]}>
        <h2>{gameHelp.title[lang]}</h2>
        <p>{gameHelp.intro[lang]}</p>
        <HelpList items={gameHelp.steps} lang={lang} label={t('the-four-steps')} />
        <p>{gameHelp.scoring[lang]}</p>
        <p className="help-example">{gameHelp.example[lang]}</p>
        <h3>{gameHelp.modesTitle[lang]}</h3>
        <HelpList items={gameHelp.modes} lang={lang} label={gameHelp.modesTitle[lang]} />
      </section>
      <div className="game-layout">
        <details
          className="card game-settings"
          open={settingsOpen}
          onToggle={(e) => setSettingsOpen(e.currentTarget.open)}
        >
          <summary>{t('settings-summary')}</summary>
          {[
            ['practice', t('practice')],
            ['daily', t('challenge')],
            ['campaign', t('campaign')],
            ['bec', t('bec-investigation')]
          ].map(([k, v]) => (
            <button
              className="ds-btn ds-btn--block choice"
              key={k}
              aria-pressed={mode === k || (k === 'practice' && mode === 'retry')}
              onClick={() => restart(k)}
            >
              {v}
            </button>
          ))}
          <p className="mode-note">{modeNotes[mode]}</p>
          {mode === 'practice' && (
            <label>
              {t('message-type')}
              <select
                value={channel}
                onChange={(e) => {
                  setChannel(e.target.value as typeof channel);
                  restart('practice');
                }}
              >
                <option value="all">{t('all-email-sms-chat')}</option>
                <option value="email">{t('email-only-webmail')}</option>
                <option value="sms">{t('sms-only-phone')}</option>
                <option value="whatsapp">{t('whatsapp-only-phone')}</option>
                <option value="messenger">{t('messenger-only-phone')}</option>
                <option value="qr">{t('qr-codes-only-all-levels')}</option>
                <option value="telegram">{t('telegram-only-phone')}</option>
              </select>
            </label>
          )}
          {mode === 'practice' && (
            <label>
              {t('difficulty')}
              <select value={level} onChange={(e) => restart(mode, +e.target.value)}>
                {[1, 2, 3].map((n) => (
                  <option key={n} value={n}>
                    {levelDescriptions[n]}
                  </option>
                ))}
              </select>
            </label>
          )}
        </details>
        <section className="card game-card">
          {complete ? (
            <>
              <h2 ref={heading} tabIndex={-1}>
                {t('session-complete')}
              </h2>
              <p className="score">{formatScore(score, pool.length)}</p>
              {mode === 'campaign' && (
                <p>
                  {t('badge-campaign-complete')}
                  <br />
                  {game.pre}: {formatScore(counts(0, 3), 3)}
                  <br />
                  {game.practice}: {formatScore(counts(3, 6), 3)}
                  <br />
                  {game.post}: {formatScore(counts(6, 9), 3)}
                </p>
              )}
              <p>{game.scoreMeaning}</p>
              {breakdown.length > 1 && (
                <ul className="game-breakdown" aria-label={game.judgmentBreakdown}>
                  {breakdown.map((b) => (
                    <li key={b.cat}>
                      <span>{b.label}</span>
                      <strong>
                        {b.correct}/{b.total}
                      </strong>
                      {b.correct < b.total && (
                        <a href={'#guide/' + b.slug}>
                          {t('review')} <ArrowRightIcon className="icon" />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              <details className="game-review">
                <summary>{t('review-session-cases')}</summary>
                <ul>
                  {pool.map((item, idx) => {
                    const ok = graded[idx]?.judgment && graded[idx]?.action;
                    return (
                      <li key={item.id}>
                        <span className="review-mark" aria-hidden="true">
                          {ok ? <CheckIcon className="icon" /> : <DiamondIcon className="icon" />}
                        </span>
                        <div className="review-body">
                          <strong>{item.title[lang]}</strong>
                          <span>
                            {t('your-pick')}: {labels[answers.indexOf(picks[idx].answer)]} · {t('criterion')}:{' '}
                            {labels[answers.indexOf(item.answer)]}
                          </span>
                          <span>
                            {game.yourAction}: {actionLabels[actions.indexOf(picks[idx].action!)]} ·{' '}
                            {game.expectedAction}: {actionLabels[actions.indexOf(expectedAction(item))]}
                          </span>
                          <p>
                            <strong>{t('why-it-matters')}</strong>
                            {item.whyItMatters[lang]}
                          </p>
                          <p>
                            <strong>{t('evidence-limit')}</strong>
                            {item.whatYouCannotConclude[lang]}
                          </p>
                          <p>
                            <strong>{t('safe-action')}</strong>
                            {item.safeAction[lang]}
                          </p>
                          {item.reassess && (
                            <p>
                              <strong>{t('what-finding-would-change-the-next')}</strong>
                              {item.reassess[lang]}
                            </p>
                          )}
                        </div>
                        {!ok && item.guideSlug && (
                          <a href={'#guide/' + item.guideSlug}>
                            {t('guide')} <ArrowRightIcon className="icon" />
                          </a>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </details>
              <div className="actions">
                {(mode === 'practice' || mode === 'retry' || mode === 'bec') && missed.length > 0 && (
                  <button
                    className="ds-btn ds-btn-primary"
                    onClick={() => {
                      setRetryCases(missed);
                      restart('retry');
                    }}
                  >
                    {game.retryMissed} ({missed.length})
                  </button>
                )}
                <button className="ds-btn" onClick={() => restart(mode)}>
                  {t('restart')}
                </button>
                {mode === 'practice' && level < 3 && (
                  <button className="ds-btn ds-btn-primary" onClick={() => restart('practice', level + 1)}>
                    {t('advance-to-level') + (level + 1)} <ArrowRightIcon className="icon" />
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <small>
                {mode === 'daily'
                  ? day.toISOString().slice(0, 10)
                  : mode === 'campaign'
                    ? ['Pre-test', t('practice'), 'Post-test'][Math.floor(index / 3)]
                    : t('scenario')}{' '}
                · {index + 1}/{pool.length}
              </small>
              <div className="game-progress" aria-hidden="true">
                <span style={{ width: `${((index + 1) / pool.length) * 100}%` }} />
              </div>
              <h2 ref={heading} tabIndex={-1}>
                {s.title[lang]}
              </h2>
              <blockquote>{s.observed[lang]}</blockquote>
              {(mode === 'practice' || mode === 'retry') && (
                <details key={s.id}>
                  <summary>{level === 1 ? game.beginnerGuide : game.analystGuide}</summary>
                  <ol>
                    {(level === 1 ? game.beginnerChecks : game.analystChecks).map((check) => (
                      <li key={check}>{check}</li>
                    ))}
                  </ol>
                </details>
              )}
              {s.chat && <ChatMock key={s.id} scenario={s} lang={lang} />}
              {s.clues && (
                <>
                  <MailMock key={s.id} scenario={s} lang={lang} rawHeader={simulatedRawHeader ?? ''} />
                  <details className="game-table-wrap">
                    <summary>{t('data-summary-table-optional')}</summary>
                    <dl className="game-telemetry" aria-label={t('simulated-message-telemetry')}>
                      <div>
                        <dt>From</dt>
                        <dd>
                          <code>{s.clues.from}</code>
                          <span className="where">{t('in-the-message-at-the-top')}</span>
                        </dd>
                      </div>
                      {s.clues.replyTo && (
                        <div>
                          <dt>Reply-To</dt>
                          <dd>
                            <code>{s.clues.replyTo}</code>
                            <span className="where">{t('almost-invisible-it-appears-only-when')}</span>
                          </dd>
                        </div>
                      )}
                      {s.clues.returnPath && (
                        <div>
                          <dt>Return-Path</dt>
                          <dd>
                            <code>{s.clues.returnPath}</code>
                            <span className="where">{t('only-in-the-source-show-original')}</span>
                          </dd>
                        </div>
                      )}
                      <div>
                        <dt>{t('auth-summary')}</dt>
                        <dd>
                          <code>{s.clues.auth}</code>
                          <span className="where">{t('only-in-the-source-the-authentication')}</span>
                        </dd>
                      </div>
                      {s.clues.link && (
                        <div>
                          <dt>URL</dt>
                          <dd>
                            <code>{s.clues.link}</code>
                            <span className="where">{t('hover-the-link-without-clicking-the')}</span>
                          </dd>
                        </div>
                      )}
                      {s.clues.attachment && (
                        <div>
                          <dt>{t('attachment')}</dt>
                          <dd>
                            <code>{s.clues.attachment}</code>
                            <span className="where">{t('in-the-message-the-attachment-list')}</span>
                          </dd>
                        </div>
                      )}
                      <div>
                        <dt>{t('context')}</dt>
                        <dd>
                          {s.clues.context[lang]}
                          <span className="where">{t('not-written-in-the-message-you')}</span>
                        </dd>
                      </div>
                    </dl>
                    <button
                      className="ds-btn raw-header-toggle"
                      type="button"
                      aria-expanded={showRawHeaders}
                      onClick={() => setRawHeaderCaseId((id) => (id === s.id ? null : s.id))}
                    >
                      {showRawHeaders ? game.hideFields : game.showFields}
                    </button>
                    {showRawHeaders && simulatedRawHeader && (
                      <pre className="game-raw-headers">{simulatedRawHeader}</pre>
                    )}
                    <details className="help-inline">
                      <summary>{clueLegend.title[lang]}</summary>
                      <p>{clueLegend.note[lang]}</p>
                      <HelpList items={clueLegend.items} lang={lang} label={clueLegend.title[lang]} />
                    </details>
                  </details>
                </>
              )}
              <h3>{game.judgmentQuestion}</h3>
              {answers.map((a, i) => (
                <button
                  className="ds-btn ds-btn--block choice"
                  key={a}
                  disabled={!!picked}
                  aria-pressed={picked?.answer === a}
                  onClick={() => setPicks([...picks, { answer: a }])}
                >
                  {labels[i]}
                </button>
              ))}
              {!picked && (
                <details className="help-inline">
                  <summary>{t('what-is-the-difference-between-the')}</summary>
                  <HelpList items={answerHelp.judgments} lang={lang} label={game.judgmentQuestion} />
                </details>
              )}
              {!picked && <p className="shortcut-hint">{t('shortcuts-1-legitimate-2-phishing-3')}</p>}
              {picked && (
                <>
                  <h3 ref={actionHeading} tabIndex={-1}>
                    {game.actionQuestion}
                  </h3>
                  {!picked.action && (
                    <details className="help-inline">
                      <summary>{t('what-do-these-steps-mean')}</summary>
                      <HelpList items={answerHelp.actions} lang={lang} label={game.actionQuestion} />
                    </details>
                  )}
                  {actions.map((action, i) => (
                    <button
                      className="ds-btn ds-btn--block choice"
                      key={action}
                      disabled={!!picked.action}
                      aria-pressed={picked.action === action}
                      onClick={() => setPicks([...picks.slice(0, index), { ...picked, action }])}
                    >
                      {actionLabels[i]}
                    </button>
                  ))}
                  {picked.action && showFeedback && (
                    <>
                      <h3>{t('confidence-question')}</h3>
                      {confidences.map((c) => (
                        <button
                          className="ds-btn ds-btn--block choice"
                          key={c}
                          disabled={!!picked.confidence}
                          aria-pressed={picked.confidence === c}
                          onClick={() => setPicks([...picks.slice(0, index), { ...picked, confidence: c }])}
                        >
                          {t(`conf-${c}`)}
                        </button>
                      ))}
                    </>
                  )}
                </>
              )}
              <div role="status">
                {done &&
                  (showFeedback ? (
                    <h3>
                      {picked.answer === s.answer ? <CheckIcon className="icon" /> : <DiamondIcon className="icon" />}{' '}
                      {t('reasoned-answer')}· {labels[answers.indexOf(s.answer)]}
                    </h3>
                  ) : (
                    <span className="sr-only">{game.answerRecorded}</span>
                  ))}
              </div>
              {done && picked && (
                <>
                  {showFeedback && (
                    <div className="game-feedback">
                      <p className="feedback-verdict">
                        {picked.answer === s.answer
                          ? t('decision-aligned-with-forensic-criteria')
                          : GAME_FMT.pickDiffered(labels[answers.indexOf(picked.answer)] ?? '')[lang]}
                      </p>
                      <p>
                        <strong>{game.expectedAction}: </strong>
                        {actionLabels[actions.indexOf(expectedAction(s))]}
                        {' · '}
                        {picked.action === expectedAction(s) ? game.actionAligned : game.actionDiffers}
                      </p>
                      <p>
                        <strong>{t('consequence-title')}</strong>
                        {t(`cons-${s.answer}-${picked.action ?? 'verify'}`)}
                      </p>
                      {calibration(picked, s) && <p className="calibration">{t(calibration(picked, s)!)}</p>}
                      <p>
                        <strong>{t('why-it-matters')}</strong>
                        {s.whyItMatters[lang]}
                      </p>
                      <p>
                        <strong>{t('evidence-limit')}</strong>
                        {s.whatYouCannotConclude[lang]}
                      </p>
                      <p>
                        <strong>{t('safe-action')}</strong>
                        {s.safeAction[lang]}
                      </p>
                      {s.reassess && (
                        <p>
                          <strong>{t('what-finding-would-change-the-next')}</strong>
                          {s.reassess[lang]}
                        </p>
                      )}
                    </div>
                  )}
                  <button
                    className="ds-btn ds-btn-primary"
                    onClick={() => {
                      advancing.current = true;
                      setIndex(index + 1);
                    }}
                  >
                    {index + 1 === pool.length ? t('view-result') : t('next-case')} <ArrowRightIcon className="icon" />
                  </button>
                  {showFeedback && s.guideSlug && (
                    <p className="game-guide-link">
                      <a href={'#guide/' + s.guideSlug}>
                        {t('deep-dive-in-the-technical-guide')} <ArrowRightIcon className="icon" />
                      </a>
                    </p>
                  )}
                </>
              )}
            </>
          )}
          {complete && (
            <>
              <pre>{share}</pre>
              <div className="actions">
                <button
                  className="ds-btn"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(share);
                      setNotice(t('copied'));
                    } catch {
                      setNotice(t('copy-the-text-above'));
                    }
                  }}
                >
                  {t('copy-result')}
                </button>
                <button className="ds-btn" onClick={() => void card()}>
                  PNG <DownloadIcon className="icon" />
                </button>
              </div>
              <p role="status">{notice}</p>
            </>
          )}
        </section>
      </div>
    </>
  );
}
