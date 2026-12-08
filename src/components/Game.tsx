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

const answers: GameAnswer[] = ['legitimate', 'phishing', 'verify-elsewhere'];
const actions = ['proceed', 'report', 'verify'] as const;
type Action = (typeof actions)[number];
type Pick = { answer: GameAnswer; action?: Action };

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

const isQr = (s: Scenario) => s.guideSlug === 'qr-codes-and-quishing' || !!resolveMail(s).qr;

export function Game({ lang }: { lang: Language }) {
  const t = (it: string, en: string) => (lang === 'it' ? it : en);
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
    [retryCases, setRetryCases] = useState<Scenario[]>([]);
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

  const labels = [t('Legittima', 'Legitimate'), t('Phishing', 'Phishing'), game.insufficient];

  const modeNotes: Record<string, string> = {
    practice: t(
      'Allenamento per livello (1 Base → 3 Avanzato) con telemetria email, scorciatoie tasti 1–3 e spiegazione immediata.',
      'Level-based practice (1 Beginner → 3 Advanced) with email telemetry, 1–3 keyboard shortcuts and immediate reasoning.'
    ),
    daily: t(
      'Un caso comune al giorno sincronizzato in UTC, ideale per un rapido controllo quotidiano in team.',
      'One shared daily case synced in UTC — ideal for a quick daily team check-in.'
    ),
    campaign: t(
      'Protocollo a 9 casi: Pre-test (1–3 senza feedback), Allenamento guidato (4–6) e Post-test (7–9 senza feedback) per confrontare i punteggi.',
      '9-case awareness protocol: blind Pre-test (1–3), guided Practice (4–6) and blind Post-test (7–9) to compare scores.'
    ),
    bec: t(
      'Indaga le richieste di pagamento: valuta le evidenze, scegli una misura prudente e verifica fuori banda.',
      'Investigate payment requests: assess evidence, choose a safe action and verify out of band.'
    ),
    retry: game.retryDescription
  };

  const levelDescriptions: Record<number, string> = {
    1: t(
      'Livello 1 · Fondamenta (link, IBAN, OTP, conferme)',
      'Level 1 · Foundations (links, IBAN, OTP, confirmations)'
    ),
    2: t(
      'Livello 2 · Contesto (BEC, mailing list, inoltri, allegati)',
      'Level 2 · Context (BEC, mailing lists, forwarding, files)'
    ),
    3: t(
      'Livello 3 · Tecnico (IDN Punycode, ARC, trust boundary)',
      'Level 3 · Technical (IDN Punycode, ARC, trust boundary)'
    )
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
      setNotice(t('Immagine non disponibile.', 'Image unavailable.'));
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
                ? t('Header, Auth & Triage', 'Headers, Auth & Triage')
                : cat === 'bec'
                  ? t('BEC, Pagamenti & PEC', 'BEC, Payments & Certified Mail')
                  : t('Link, IDN & Allegati', 'Links, IDN & Attachments'),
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
        <p>
          {t(
            'Allenati a riconoscere una truffa in email, SMS o chat: osserva gli indizi, decidi che cosa fare e confronta il tuo ragionamento con la spiegazione.',
            'Practise spotting a scam in email, SMS or chat: look at the clues, decide what to do and compare your reasoning with the explanation.'
          )}
        </p>
        <div className="actions game-more" role="group" aria-label={t('Altre simulazioni', 'More simulations')}>
          <a className="ds-btn ds-btn--sm" href="#sim">
            {t(
              'Simulazioni interattive: SMS, chiamate, QR, chat e altre, in modalità cittadino e analista',
              'Interactive simulations: SMS, calls, QR, chat and more, in citizen and analyst modes'
            )}
          </a>
          <a className="ds-btn ds-btn--sm" href="#soc">
            {t(
              'Workspace SOC: triage di comunicazioni sospette (simulazione)',
              'SOC workspace: suspicious-communication triage (simulation)'
            )}
          </a>
        </div>
        <button
          className="ds-btn ds-btn-primary help-toggle"
          type="button"
          aria-expanded={helpOpen}
          aria-controls="game-help"
          onClick={() => setHelpOpen(!helpOpen)}
        >
          {helpOpen ? t('Chiudi la spiegazione', 'Close the explanation') : t('Come funziona?', 'How does it work?')}
        </button>
      </header>
      <section id="game-help" className="card help-panel" hidden={!helpOpen} aria-label={gameHelp.title[lang]}>
        <h2>{gameHelp.title[lang]}</h2>
        <p>{gameHelp.intro[lang]}</p>
        <HelpList items={gameHelp.steps} lang={lang} label={t('I quattro passi', 'The four steps')} />
        <p>{gameHelp.scoring[lang]}</p>
        <p className="help-example">{gameHelp.example[lang]}</p>
        <h3>{gameHelp.modesTitle[lang]}</h3>
        <HelpList items={gameHelp.modes} lang={lang} label={gameHelp.modesTitle[lang]} />
      </section>
      <div className="game-layout">
        <aside className="card">
          <h2>{t('Modalità', 'Mode')}</h2>
          {[
            ['practice', t('Allenamento', 'Practice')],
            ['daily', t('Sfida', 'Challenge')],
            ['campaign', t('Campagna', 'Campaign')],
            ['bec', t('Indagine BEC', 'BEC investigation')]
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
              {t('Tipo di messaggio', 'Message type')}
              <select
                value={channel}
                onChange={(e) => {
                  setChannel(e.target.value as typeof channel);
                  restart('practice');
                }}
              >
                <option value="all">{t('Tutti (email, SMS, chat)', 'All (email, SMS, chat)')}</option>
                <option value="email">{t('Solo email (webmail)', 'Email only (webmail)')}</option>
                <option value="sms">{t('Solo SMS (telefono)', 'SMS only (phone)')}</option>
                <option value="whatsapp">{t('Solo WhatsApp (telefono)', 'WhatsApp only (phone)')}</option>
                <option value="messenger">{t('Solo Messenger (telefono)', 'Messenger only (phone)')}</option>
                <option value="qr">{t('Solo QR code (tutti i livelli)', 'QR codes only (all levels)')}</option>
                <option value="telegram">{t('Solo Telegram (telefono)', 'Telegram only (phone)')}</option>
              </select>
            </label>
          )}
          {mode === 'practice' && (
            <label>
              {t('Difficoltà', 'Difficulty')}
              <select value={level} onChange={(e) => restart(mode, +e.target.value)}>
                {[1, 2, 3].map((n) => (
                  <option key={n} value={n}>
                    {levelDescriptions[n]}
                  </option>
                ))}
              </select>
            </label>
          )}
        </aside>
        <section className="card game-card">
          {complete ? (
            <>
              <h2 ref={heading} tabIndex={-1}>
                {t('Sessione completata', 'Session complete')}
              </h2>
              <p className="score">{formatScore(score, pool.length)}</p>
              {mode === 'campaign' && (
                <p>
                  {t('Badge · Campagna completata', 'Badge · Campaign complete')}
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
                          {t('Ripassa', 'Review')} <ArrowRightIcon className="icon" />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              <details className="game-review">
                <summary>{t('Rivedi i casi della sessione', 'Review session cases')}</summary>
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
                            {t('Tua risposta', 'Your pick')}: {labels[answers.indexOf(picks[idx].answer)]} ·{' '}
                            {t('Criterio', 'Criterion')}: {labels[answers.indexOf(item.answer)]}
                          </span>
                          <span>
                            {game.yourAction}: {actionLabels[actions.indexOf(picks[idx].action!)]} ·{' '}
                            {game.expectedAction}: {actionLabels[actions.indexOf(expectedAction(item))]}
                          </span>
                          <p>
                            <strong>{t('Perché conta: ', 'Why it matters: ')}</strong>
                            {item.whyItMatters[lang]}
                          </p>
                          <p>
                            <strong>{t('Limite dell’evidenza: ', 'Evidence limit: ')}</strong>
                            {item.whatYouCannotConclude[lang]}
                          </p>
                          <p>
                            <strong>{t('Azione sicura: ', 'Safe action: ')}</strong>
                            {item.safeAction[lang]}
                          </p>
                          {item.reassess && (
                            <p>
                              <strong>
                                {t(
                                  'Quale riscontro cambierebbe il prossimo passo? ',
                                  'What finding would change the next step? '
                                )}
                              </strong>
                              {item.reassess[lang]}
                            </p>
                          )}
                        </div>
                        {!ok && item.guideSlug && (
                          <a href={'#guide/' + item.guideSlug}>
                            {t('Guida', 'Guide')} <ArrowRightIcon className="icon" />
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
                  {t('Ricomincia', 'Restart')}
                </button>
                {mode === 'practice' && level < 3 && (
                  <button className="ds-btn ds-btn-primary" onClick={() => restart('practice', level + 1)}>
                    {t('Passa al livello ', 'Advance to level ') + (level + 1)} <ArrowRightIcon className="icon" />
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
                    ? ['Pre-test', t('Allenamento', 'Practice'), 'Post-test'][Math.floor(index / 3)]
                    : t('Scenario', 'Scenario')}{' '}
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
                    <summary>
                      {t('Riepilogo dei dati in tabella (facoltativo)', 'Data summary table (optional)')}
                    </summary>
                    <dl
                      className="game-telemetry"
                      aria-label={t('Telemetria simulata del messaggio', 'Simulated message telemetry')}
                    >
                      <div>
                        <dt>From</dt>
                        <dd>
                          <code>{s.clues.from}</code>
                          <span className="where">
                            {t(
                              'Nel messaggio: in cima, accanto all’oggetto. Spesso vedi solo il nome; per l’indirizzo tocca il nome o passaci il mouse.',
                              'In the message: at the top, next to the subject. You often see only the name; tap or hover the name to see the address.'
                            )}
                          </span>
                        </dd>
                      </div>
                      {s.clues.replyTo && (
                        <div>
                          <dt>Reply-To</dt>
                          <dd>
                            <code>{s.clues.replyTo}</code>
                            <span className="where">
                              {t(
                                'Quasi invisibile: compare solo quando premi «Rispondi» (l’indirizzo nel campo destinatario) o nel sorgente.',
                                'Almost invisible: it appears only when you press “Reply” (the address in the recipient field) or in the source.'
                              )}
                            </span>
                          </dd>
                        </div>
                      )}
                      {s.clues.returnPath && (
                        <div>
                          <dt>Return-Path</dt>
                          <dd>
                            <code>{s.clues.returnPath}</code>
                            <span className="where">
                              {t(
                                'Solo nel sorgente (Mostra originale / Visualizza sorgente).',
                                'Only in the source (Show original / View source).'
                              )}
                            </span>
                          </dd>
                        </div>
                      )}
                      <div>
                        <dt>{t('Auth (riepilogo)', 'Auth (summary)')}</dt>
                        <dd>
                          <code>{s.clues.auth}</code>
                          <span className="where">
                            {t(
                              'Solo nel sorgente: riga «Authentication-Results». Gmail la riassume in «Mostra originale» con SPF/DKIM/DMARC PASS o FAIL.',
                              'Only in the source: the “Authentication-Results” line. Gmail summarises it in “Show original” as SPF/DKIM/DMARC PASS or FAIL.'
                            )}
                          </span>
                        </dd>
                      </div>
                      {s.clues.link && (
                        <div>
                          <dt>URL</dt>
                          <dd>
                            <code>{s.clues.link}</code>
                            <span className="where">
                              {t(
                                'Passa il mouse sul link (senza cliccare): l’indirizzo vero appare in basso a sinistra. Da telefono, tieni premuto il link.',
                                'Hover the link (without clicking): the real address shows at the bottom left. On a phone, long-press the link.'
                              )}
                            </span>
                          </dd>
                        </div>
                      )}
                      {s.clues.attachment && (
                        <div>
                          <dt>{t('Allegato', 'Attachment')}</dt>
                          <dd>
                            <code>{s.clues.attachment}</code>
                            <span className="where">
                              {t(
                                'Nel messaggio: elenco degli allegati sotto il testo, con nome e dimensione.',
                                'In the message: the attachment list under the text, with name and size.'
                              )}
                            </span>
                          </dd>
                        </div>
                      )}
                      <div>
                        <dt>{t('Contesto', 'Context')}</dt>
                        <dd>
                          {s.clues.context[lang]}
                          <span className="where">
                            {t(
                              'Non è scritto nel messaggio: lo sai tu (hai richiesto tu l’operazione? conosci questa persona?).',
                              'Not written in the message: you know it (did you start this? do you know this person?).'
                            )}
                          </span>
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
                  <summary>
                    {t('Che differenza c’è tra le tre risposte?', 'What is the difference between the three answers?')}
                  </summary>
                  <HelpList items={answerHelp.judgments} lang={lang} label={game.judgmentQuestion} />
                </details>
              )}
              {!picked && (
                <p className="shortcut-hint">
                  {t(
                    'Tasti rapidi: 1 Legittima · 2 Phishing · 3 Dati insufficienti',
                    'Shortcuts: 1 Legitimate · 2 Phishing · 3 Insufficient evidence'
                  )}
                </p>
              )}
              {picked && (
                <>
                  <h3 ref={actionHeading} tabIndex={-1}>
                    {game.actionQuestion}
                  </h3>
                  {!picked.action && (
                    <details className="help-inline">
                      <summary>{t('Che cosa significano questi passi?', 'What do these steps mean?')}</summary>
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
                </>
              )}
              <div role="status">
                {picked?.action &&
                  (showFeedback ? (
                    <h3>
                      {picked.answer === s.answer ? <CheckIcon className="icon" /> : <DiamondIcon className="icon" />}{' '}
                      {t('Risposta motivata', 'Reasoned answer')}· {labels[answers.indexOf(s.answer)]}
                    </h3>
                  ) : (
                    <span className="sr-only">{game.answerRecorded}</span>
                  ))}
              </div>
              {picked?.action && (
                <>
                  {showFeedback && (
                    <div className="game-feedback">
                      <p className="feedback-verdict">
                        {picked.answer === s.answer
                          ? t('Valutazione allineata al criterio forense.', 'Decision aligned with forensic criteria.')
                          : t(
                              'La tua scelta differiva (' +
                                labels[answers.indexOf(picked.answer)] +
                                '): confronta le evidenze qui sotto.',
                              'Your pick differed (' +
                                labels[answers.indexOf(picked.answer)] +
                                '): review the evidence below.'
                            )}
                      </p>
                      <p>
                        <strong>{game.expectedAction}: </strong>
                        {actionLabels[actions.indexOf(expectedAction(s))]}
                        {' · '}
                        {picked.action === expectedAction(s) ? game.actionAligned : game.actionDiffers}
                      </p>
                      <p>
                        <strong>{t('Perché conta: ', 'Why it matters: ')}</strong>
                        {s.whyItMatters[lang]}
                      </p>
                      <p>
                        <strong>{t('Limite dell’evidenza: ', 'Evidence limit: ')}</strong>
                        {s.whatYouCannotConclude[lang]}
                      </p>
                      <p>
                        <strong>{t('Azione sicura: ', 'Safe action: ')}</strong>
                        {s.safeAction[lang]}
                      </p>
                      {s.reassess && (
                        <p>
                          <strong>
                            {t(
                              'Quale riscontro cambierebbe il prossimo passo? ',
                              'What finding would change the next step? '
                            )}
                          </strong>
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
                    {index + 1 === pool.length ? t('Vedi risultato', 'View result') : t('Prossimo caso', 'Next case')}{' '}
                    <ArrowRightIcon className="icon" />
                  </button>
                  {showFeedback && s.guideSlug && (
                    <p className="game-guide-link">
                      <a href={'#guide/' + s.guideSlug}>
                        {t('Approfondisci nella guida tecnica', 'Deep dive in the technical guide')}{' '}
                        <ArrowRightIcon className="icon" />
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
                      setNotice(t('Copiato', 'Copied'));
                    } catch {
                      setNotice(t('Copia il testo qui sopra.', 'Copy the text above.'));
                    }
                  }}
                >
                  {t('Copia risultato', 'Copy result')}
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
