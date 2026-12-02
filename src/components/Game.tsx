import { useEffect, useRef, useState } from 'react';
import { SCENARIOS, dailyScenario, type GameAnswer, type Scenario } from '../content/dailyChallenge';
import { uiMessages } from '../i18n';
import { download } from '../report/download';
import type { Language } from '../types';

const answers: GameAnswer[] = ['legitimate', 'phishing', 'verify-elsewhere'];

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

export function Game({ lang, custom = [] }: { lang: Language; custom?: Scenario[] }) {
  const t = (it: string, en: string) => (lang === 'it' ? it : en);
  const game = uiMessages(lang).game;
  const [mode, setMode] = useState('practice'),
    [level, setLevel] = useState(1),
    [index, setIndex] = useState(0),
    [picks, setPicks] = useState<GameAnswer[]>([]),
    [day, setDay] = useState(() => new Date()),
    [notice, setNotice] = useState(''),
    [rawHeaderCaseId, setRawHeaderCaseId] = useState<string | null>(null),
    [retryCases, setRetryCases] = useState<Scenario[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const advancing = useRef(false);

  useEffect(() => {
    if (!advancing.current) return;
    advancing.current = false;
    heading.current?.focus();
  }, [index]);

  const pool =
    mode === 'daily'
      ? [dailyScenario(day)!]
      : mode === 'campaign'
        ? [...SCENARIOS.slice(0, 3), ...SCENARIOS.slice(8, 11), ...SCENARIOS.slice(18, 21)]
        : mode === 'custom'
          ? custom
          : mode === 'retry'
            ? retryCases
            : SCENARIOS.filter((s) => s.level === level);

  const s = pool[index],
    picked = picks[index],
    complete = index >= pool.length;
  const showRawHeaders = !!s && rawHeaderCaseId === s.id;
  const showFeedback = mode !== 'campaign' || (index >= 3 && index < 6);
  const score = picks.filter((p, i) => p === pool[i]?.answer).length;
  const missed = complete ? pool.filter((item, i) => item.answer !== picks[i]) : [];

  useEffect(() => {
    if (complete || picked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      const idx = ['1', '2', '3'].indexOf(e.key);
      if (idx >= 0) {
        e.preventDefault();
        setPicks((prev) => (prev[index] ? prev : [...prev, answers[idx]]));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [complete, picked, index]);

  const labels = [
    t('Legittima', 'Legitimate'),
    t('Phishing', 'Phishing'),
    t('Verifico tramite un altro canale', 'Verify through another channel')
  ];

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
    retry: game.retryDescription,
    custom: t(
      'Esegue i casi preparati o importati nella sezione Formatori.',
      'Runs the custom scenario set prepared or imported in the Trainers workshop.'
    )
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

  const share =
    'BiteRadar · ' +
    (mode === 'daily' ? 'Daily ' + day.toISOString().slice(0, 10) : mode + ' ' + level) +
    ' · ' +
    score +
    '/' +
    pool.length;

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
            .map((sc, i) => ({ sc, ok: picks[i] === sc.answer }))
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

  const simulatedRawHeader =
    s?.clues &&
    [
      `From: ${s.clues.from}`,
      s.clues.replyTo ? `Reply-To: ${s.clues.replyTo}` : '',
      s.clues.returnPath ? `Return-Path: ${s.clues.returnPath}` : '',
      `Authentication-Results: mx.receiver.example; ${s.clues.auth}`
    ]
      .filter(Boolean)
      .join('\n');

  return (
    <>
      <header className="intro">
        <h1>Spot the Phish</h1>
        <p>
          {t(
            'Esamina la telemetria del messaggio e il contesto operativo, decidi come agire e verifica il ragionamento forense.',
            'Inspect message telemetry and operational context, choose how to act and compare your decision against forensic reasoning.'
          )}
        </p>
      </header>
      <div className="game-layout">
        <aside className="card">
          <h2>{t('Modalità', 'Mode')}</h2>
          {[
            ['practice', t('Allenamento', 'Practice')],
            ['daily', t('Sfida del giorno', 'Daily challenge')],
            ['campaign', t('Campagna awareness', 'Awareness campaign')],
            ...(custom.length ? [['custom', t('Set del formatore', 'Trainer set')]] : [])
          ].map(([k, v]) => (
            <button
              className="choice"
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
              <p className="score">
                {score} / {pool.length}
              </p>
              {mode === 'campaign' && (
                <p>
                  {t('Badge · Campagna completata', 'Badge · Campaign complete')}
                  <br />
                  Pre: {picks.slice(0, 3).filter((p, i) => p === pool[i].answer).length}/3 · Post:{' '}
                  {picks.slice(6).filter((p, i) => p === pool[i + 6].answer).length}/3
                </p>
              )}
              {breakdown.length > 1 && (
                <ul className="game-breakdown" aria-label={t('Riepilogo per competenza', 'Skill breakdown')}>
                  {breakdown.map((b) => (
                    <li key={b.cat}>
                      <span>{b.label}</span>
                      <strong>
                        {b.correct}/{b.total}
                      </strong>
                      {b.correct < b.total && <a href={'#guide/' + b.slug}>{t('Ripassa →', 'Review →')}</a>}
                    </li>
                  ))}
                </ul>
              )}
              <details className="game-review">
                <summary>{t('Rivedi i casi della sessione', 'Review session cases')}</summary>
                <ul>
                  {pool.map((item, idx) => {
                    const ok = picks[idx] === item.answer;
                    return (
                      <li key={item.id}>
                        <span className="review-mark" aria-hidden="true">
                          {ok ? '✓' : '◇'}
                        </span>
                        <div className="review-body">
                          <strong>{item.title[lang]}</strong>
                          <span>
                            {t('Tua risposta', 'Your pick')}: {labels[answers.indexOf(picks[idx])]} ·{' '}
                            {t('Criterio', 'Criterion')}: {labels[answers.indexOf(item.answer)]}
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
                        </div>
                        {!ok && item.guideSlug && <a href={'#guide/' + item.guideSlug}>{t('Guida →', 'Guide →')}</a>}
                      </li>
                    );
                  })}
                </ul>
              </details>
              <div className="actions">
                {(mode === 'practice' || mode === 'retry') && missed.length > 0 && (
                  <button
                    className="primary"
                    onClick={() => {
                      setRetryCases(missed);
                      restart('retry');
                    }}
                  >
                    {game.retryMissed} ({missed.length})
                  </button>
                )}
                <button onClick={() => restart(mode)}>{t('Ricomincia', 'Restart')}</button>
                {mode === 'practice' && level < 3 && (
                  <button className="primary" onClick={() => restart('practice', level + 1)}>
                    {t('Passa al livello ', 'Advance to level ') + (level + 1)} →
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
              {s.clues && (
                <>
                  <dl
                    className="game-telemetry"
                    aria-label={t('Telemetria simulata del messaggio', 'Simulated message telemetry')}
                  >
                    <div>
                      <dt>From</dt>
                      <dd>
                        <code>{s.clues.from}</code>
                      </dd>
                    </div>
                    {s.clues.replyTo && (
                      <div>
                        <dt>Reply-To</dt>
                        <dd>
                          <code>{s.clues.replyTo}</code>
                        </dd>
                      </div>
                    )}
                    {s.clues.returnPath && (
                      <div>
                        <dt>Return-Path</dt>
                        <dd>
                          <code>{s.clues.returnPath}</code>
                        </dd>
                      </div>
                    )}
                    <div>
                      <dt>Auth</dt>
                      <dd>
                        <code>{s.clues.auth}</code>
                      </dd>
                    </div>
                    {s.clues.link && (
                      <div>
                        <dt>URL</dt>
                        <dd>
                          <code>{s.clues.link}</code>
                        </dd>
                      </div>
                    )}
                    {s.clues.attachment && (
                      <div>
                        <dt>{t('Allegato', 'Attachment')}</dt>
                        <dd>
                          <code>{s.clues.attachment}</code>
                        </dd>
                      </div>
                    )}
                    <div>
                      <dt>{t('Contesto', 'Context')}</dt>
                      <dd>{s.clues.context[lang]}</dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    className="raw-header-toggle"
                    aria-expanded={showRawHeaders}
                    onClick={() => setRawHeaderCaseId((id) => (id === s.id ? null : s.id))}
                  >
                    {showRawHeaders
                      ? t('Nascondi header grezzi', 'Hide raw headers')
                      : t('Mostra header grezzi simulati', 'Show simulated raw headers')}
                  </button>
                  {showRawHeaders && simulatedRawHeader && <pre className="game-raw-headers">{simulatedRawHeader}</pre>}
                </>
              )}
              {answers.map((a, i) => (
                <button
                  className="choice"
                  key={a}
                  disabled={!!picked}
                  aria-pressed={picked === a}
                  onClick={() => setPicks([...picks, a])}
                >
                  {labels[i]}
                </button>
              ))}
              {!picked && (
                <p className="shortcut-hint">
                  {t(
                    'Tasti rapidi: 1 Legittima · 2 Phishing · 3 Verifico altrove',
                    'Shortcuts: 1 Legitimate · 2 Phishing · 3 Verify elsewhere'
                  )}
                </p>
              )}
              <div role="status">
                {picked &&
                  (showFeedback ? (
                    <h3>
                      {picked === s.answer
                        ? t('✓ Risposta motivata', '✓ Reasoned answer')
                        : t('◇ Risposta motivata', '◇ Reasoned answer')}{' '}
                      · {labels[answers.indexOf(s.answer)]}
                    </h3>
                  ) : (
                    <span className="sr-only">{game.answerRecorded}</span>
                  ))}
              </div>
              {picked && (
                <>
                  {showFeedback && (
                    <div className="game-feedback">
                      <p className="feedback-verdict">
                        {picked === s.answer
                          ? t('Valutazione allineata al criterio forense.', 'Decision aligned with forensic criteria.')
                          : t(
                              'La tua scelta differiva (' +
                                labels[answers.indexOf(picked)] +
                                '): confronta le evidenze qui sotto.',
                              'Your pick differed (' + labels[answers.indexOf(picked)] + '): review the evidence below.'
                            )}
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
                    </div>
                  )}
                  <button
                    className="primary"
                    onClick={() => {
                      advancing.current = true;
                      setIndex(index + 1);
                    }}
                  >
                    {index + 1 === pool.length ? t('Vedi risultato', 'View result') : t('Prossimo caso', 'Next case')} →
                  </button>
                  {showFeedback && s.guideSlug && (
                    <p className="game-guide-link">
                      <a href={'#guide/' + s.guideSlug}>
                        {t('Approfondisci nella guida tecnica →', 'Deep dive in the technical guide →')}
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
                <button onClick={() => void card()}>PNG ↓</button>
              </div>
              <p role="status">{notice}</p>
            </>
          )}
        </section>
      </div>
    </>
  );
}
