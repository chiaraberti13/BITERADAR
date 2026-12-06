import { useReducer, useRef, useState, type ReactNode } from 'react';
import type { Language } from '../types';
import { SOC_TICKETS, type CloseReason, type Confidence, type Verdict } from '../soc/scenarios';
import {
  canApply,
  initialState,
  reduce,
  reportJson,
  reportMarkdown,
  scoreTicket,
  ticketById,
  type SocAction
} from '../soc/engine';
import {
  WINDOW_IDS,
  focusedWindow,
  initialDesktop,
  reduceDesktop,
  type DesktopAction,
  type WinState,
  type WindowId
} from '../soc/desktop';
import { download } from '../report/download';
import './SocDesktop.css';

const labels = {
  it: {
    title: 'Console SOC · desktop virtuale',
    win: {
      queue: 'Coda ticket',
      mail: 'Posta del ticket',
      evidence: 'Evidenze',
      directory: 'Rubrica indipendente',
      assessment: 'Valutazione',
      timeline: 'Cronologia',
      report: 'Rapporto'
    },
    minimize: 'Riduci a icona',
    closeWin: 'Chiudi finestra',
    moveWin: 'Sposta la finestra (tasti freccia)',
    taskbar: 'Barra delle applicazioni',
    desktop: 'Desktop simulato',
    clock: '09:00 UTC · simulato',
    reportLocked: 'Il rapporto è disponibile dopo la chiusura del ticket.',
    pickFirst: 'Prendi in carico il ticket per raccogliere evidenze.',
    notebook: 'Taccuino: fatti raccolti',
    contact: 'Contatto',
    badge: 'Simulazione',
    notice:
      'Ticket, persone e indirizzi sono inventati. Nulla viene inviato, aperto o salvato: lo stato vive solo in questa pagina.',
    queue: 'Coda ticket',
    open: 'Prendi in carico',
    from: 'Mittente',
    replyTo: 'Reply-To',
    none: '—',
    evidence: 'Evidenze disponibili',
    collect: 'Raccogli',
    collected: 'Raccolta',
    limit: 'Limite',
    verify: 'Verifica con la rubrica indipendente (simulata)',
    verified: 'Esito della verifica',
    classification: 'Valutazione',
    verdict: { benign: 'Benigno', suspicious: 'Sospetto', insufficient: 'Dati insufficienti' },
    confidence: 'Confidenza',
    conf: { low: 'Bassa', medium: 'Media', high: 'Alta' },
    gaps: 'Dichiaro le lacune (dati mancanti)',
    apply: 'Registra la valutazione',
    escalate: 'Escalation',
    close: 'Chiudi il ticket',
    reason: 'Motivazione di chiusura',
    why: { 'benign-verified': 'Benigno, verificato', reported: 'Segnalato', 'insufficient-data': 'Dati insufficienti' },
    timeline: 'Cronologia (UTC, simulata)',
    debrief: 'Debrief',
    score: 'Punteggio di allenamento',
    notEvaluated: 'non valutato',
    rubric: {
      verdict: 'Valutazione',
      evidence: 'Evidenze',
      verification: 'Verifica',
      calibration: 'Confidenza',
      gaps: 'Lacune'
    },
    status: { new: 'Nuovo', investigating: 'In indagine', escalated: 'Escalato', closed: 'Chiuso' },
    priority: { low: 'Bassa', medium: 'Media', high: 'Alta' },
    assignee: 'Assegnatario',
    md: 'Scarica report (Markdown)',
    json: 'Scarica IOC e ticket (JSON, oscurati)',
    reset: 'Azzera la sessione',
    hint: 'Una valutazione non è un verdetto di sicurezza: misura il ragionamento, non certifica competenze.',
    selectHint: 'Seleziona un ticket dalla coda.'
  },
  en: {
    title: 'SOC console · virtual desktop',
    win: {
      queue: 'Ticket queue',
      mail: 'Ticket mail',
      evidence: 'Evidence',
      directory: 'Independent address book',
      assessment: 'Assessment',
      timeline: 'Timeline',
      report: 'Report'
    },
    minimize: 'Minimize',
    closeWin: 'Close window',
    moveWin: 'Move window (arrow keys)',
    taskbar: 'Taskbar',
    desktop: 'Simulated desktop',
    clock: '09:00 UTC · simulated',
    reportLocked: 'The report is available once the ticket is closed.',
    pickFirst: 'Take ownership of the ticket to collect evidence.',
    notebook: 'Notebook: collected facts',
    contact: 'Contact',
    badge: 'Simulation',
    notice:
      'Tickets, people and addresses are invented. Nothing is sent, opened or saved: state lives only on this page.',
    queue: 'Ticket queue',
    open: 'Take ownership',
    from: 'Sender',
    replyTo: 'Reply-To',
    none: '—',
    evidence: 'Available evidence',
    collect: 'Collect',
    collected: 'Collected',
    limit: 'Limit',
    verify: 'Verify with the independent address book (simulated)',
    verified: 'Verification result',
    classification: 'Assessment',
    verdict: { benign: 'Benign', suspicious: 'Suspicious', insufficient: 'Insufficient data' },
    confidence: 'Confidence',
    conf: { low: 'Low', medium: 'Medium', high: 'High' },
    gaps: 'I declare the gaps (missing data)',
    apply: 'Record the assessment',
    escalate: 'Escalate',
    close: 'Close the ticket',
    reason: 'Closure reason',
    why: { 'benign-verified': 'Benign, verified', reported: 'Reported', 'insufficient-data': 'Insufficient data' },
    timeline: 'Timeline (UTC, simulated)',
    debrief: 'Debrief',
    score: 'Training score',
    notEvaluated: 'not evaluated',
    rubric: {
      verdict: 'Assessment',
      evidence: 'Evidence',
      verification: 'Verification',
      calibration: 'Confidence',
      gaps: 'Gaps'
    },
    status: { new: 'New', investigating: 'Investigating', escalated: 'Escalated', closed: 'Closed' },
    priority: { low: 'Low', medium: 'Medium', high: 'High' },
    assignee: 'Assignee',
    md: 'Download report (Markdown)',
    json: 'Download ticket and IOCs (JSON, defanged)',
    reset: 'Reset session',
    hint: 'An assessment is not a security verdict: it measures reasoning and does not certify skills.',
    selectHint: 'Select a ticket from the queue.'
  }
} as const;

const verdicts: Verdict[] = ['benign', 'suspicious', 'insufficient'];
const confidences: Confidence[] = ['low', 'medium', 'high'];
const reasons: CloseReason[] = ['benign-verified', 'reported', 'insufficient-data'];

function Win(props: {
  id: WindowId;
  title: string;
  state: WinState;
  focused: boolean;
  t: (typeof labels)['it'] | (typeof labels)['en'];
  dispatch: (a: DesktopAction) => void;
  bounds: () => { w: number; h: number };
  children: ReactNode;
}) {
  const { id, title, state, focused, t, dispatch, bounds } = props;
  const drag = useRef<{ x: number; y: number } | null>(null);
  if (!state.open || state.minimized) return null;
  return (
    <div
      role="group"
      className={'soc-win' + (focused ? ' is-focused' : '')}
      style={{ left: state.x, top: state.y, width: state.w, height: state.h, zIndex: state.z }}
      aria-labelledby={'win-' + id}
      onPointerDown={() => !focused && dispatch({ type: 'focus', id })}
    >
      <header
        className="soc-titlebar"
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          drag.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          dispatch({
            type: 'move',
            id,
            dx: e.clientX - drag.current.x,
            dy: e.clientY - drag.current.y,
            bounds: bounds()
          });
          drag.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={() => (drag.current = null)}
      >
        <h2 id={'win-' + id}>{title}</h2>
        <button
          type="button"
          className="soc-ctl soc-move"
          aria-label={t.moveWin + ': ' + title}
          onKeyDown={(e) => {
            const step = 16;
            const d: Record<string, [number, number]> = {
              ArrowLeft: [-step, 0],
              ArrowRight: [step, 0],
              ArrowUp: [0, -step],
              ArrowDown: [0, step]
            };
            const delta = d[e.key];
            if (delta) {
              e.preventDefault();
              dispatch({ type: 'move', id, dx: delta[0], dy: delta[1], bounds: bounds() });
            }
          }}
        >
          ✥
        </button>
        <button
          type="button"
          className="soc-ctl"
          aria-label={t.minimize + ': ' + title}
          onClick={() => dispatch({ type: 'minimize', id })}
        >
          –
        </button>
        <button
          type="button"
          className="soc-ctl"
          aria-label={t.closeWin + ': ' + title}
          onClick={() => dispatch({ type: 'close', id })}
        >
          ×
        </button>
      </header>
      <div className="soc-winbody" tabIndex={0} role="region" aria-labelledby={'win-' + id}>
        {props.children}
      </div>
    </div>
  );
}

export default function SocWorkspace({ lang }: { lang: Language }) {
  const t = labels[lang];
  const [state, dispatch] = useReducer(
    (s: ReturnType<typeof initialState>, a: SocAction | { type: 'reset' }) =>
      a.type === 'reset' ? initialState() : reduce(s, a),
    undefined,
    initialState
  );
  const [desk, desktop] = useReducer(reduceDesktop, undefined, initialDesktop);
  const [selected, setSelected] = useState(SOC_TICKETS[0].id);
  const [verdict, setVerdict] = useState<Verdict>('suspicious');
  const [confidence, setConfidence] = useState<Confidence>('medium');
  const [gaps, setGaps] = useState(false);
  const [reason, setReason] = useState<CloseReason>('reported');
  const surface = useRef<HTMLDivElement>(null);
  const bounds = () => ({ w: surface.current?.clientWidth ?? 900, h: surface.current?.clientHeight ?? 640 });
  const scenario = ticketById(selected)!;
  const ts = state.tickets[selected];
  const act = (a: SocAction) => dispatch(a);
  const score = scoreTicket(scenario, ts);
  const done = ts.status === 'closed';
  const focused = focusedWindow(desk);
  const win = (id: WindowId, children: ReactNode) => (
    <Win
      id={id}
      title={t.win[id]}
      state={desk.windows[id]}
      focused={focused === id}
      t={t}
      dispatch={desktop}
      bounds={bounds}
    >
      {children}
    </Win>
  );
  const taskbarClick = (id: WindowId) => desktop({ type: focused === id ? 'minimize' : 'focus', id });
  return (
    <section className="soc-workspace" aria-labelledby="soc-title">
      <header className="intro">
        <h1 id="soc-title">
          {t.title} <span className="badge">{t.badge}</span>
        </h1>
        <p>{t.notice}</p>
      </header>
      <div className="soc-desktop ds-theme-day" role="group" aria-label={t.desktop}>
        <div className="soc-surface" ref={surface}>
          {win(
            'queue',
            <ul className="soc-queue">
              {SOC_TICKETS.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    className="soc-row"
                    aria-pressed={s.id === selected}
                    onClick={() => {
                      setSelected(s.id);
                      desktop({ type: 'focus', id: 'mail' });
                    }}
                  >
                    <b>{s.id}</b> <span>{s.subject[lang]}</span>
                    <small>
                      {t.status[state.tickets[s.id].status]} · {t.priority[s.priority]} · {s.assignee}
                    </small>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {win(
            'mail',
            <>
              <p>
                <strong>{scenario.id}</strong> · {t.status[ts.status]} · {t.priority[scenario.priority]} —{' '}
                {scenario.priorityReason[lang]}
              </p>
              <dl className="soc-fields">
                <dt>{t.from}</dt>
                <dd>
                  <code>{scenario.from}</code>
                </dd>
                <dt>{t.replyTo}</dt>
                <dd>
                  <code>{scenario.replyTo || t.none}</code>
                </dd>
                <dt>{lang === 'it' ? 'Oggetto' : 'Subject'}</dt>
                <dd>{scenario.subject[lang]}</dd>
              </dl>
              <p className="soc-mailbody">{scenario.body[lang]}</p>
              {ts.status === 'new' && (
                <button
                  type="button"
                  className="ds-btn ds-btn-primary"
                  onClick={() => act({ type: 'open', ticket: selected })}
                >
                  {t.open}
                </button>
              )}
            </>
          )}
          {win(
            'evidence',
            ts.status === 'new' ? (
              <p>{t.pickFirst}</p>
            ) : (
              <>
                <h3>{t.evidence}</h3>
                <ul>
                  {scenario.evidence.map((e) => {
                    const taken = ts.collected.includes(e.id);
                    return (
                      <li key={e.id}>
                        {taken ? <strong>{t.collected}: </strong> : null}
                        {e.observation[lang]}
                        {taken && (
                          <small>
                            {' '}
                            ({t.limit}: {e.limit[lang]})
                          </small>
                        )}{' '}
                        {!taken && (
                          <button
                            type="button"
                            className="ds-btn ds-btn--sm"
                            disabled={!canApply(state, { type: 'collect', ticket: selected, evidence: e.id })}
                            onClick={() => act({ type: 'collect', ticket: selected, evidence: e.id })}
                          >
                            {t.collect}
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </>
            )
          )}
          {win(
            'directory',
            <>
              <p>
                {t.contact}: <code>{scenario.directory.contact}</code>
              </p>
              <button
                type="button"
                className="ds-btn"
                disabled={!canApply(state, { type: 'verify', ticket: selected })}
                onClick={() => act({ type: 'verify', ticket: selected })}
              >
                {t.verify}
              </button>
              {ts.verified && (
                <p role="status">
                  <strong>{t.verified}:</strong> {scenario.directory.result[lang]}
                </p>
              )}
            </>
          )}
          {win(
            'assessment',
            <>
              {ts.status === 'investigating' && !ts.verdict && (
                <fieldset>
                  <legend>{t.classification}</legend>
                  {verdicts.map((v) => (
                    <label key={v} className="assess-option">
                      <input type="radio" name="verdict" checked={verdict === v} onChange={() => setVerdict(v)} />{' '}
                      {t.verdict[v]}
                    </label>
                  ))}
                  <label>
                    {t.confidence}{' '}
                    <select value={confidence} onChange={(e) => setConfidence(e.target.value as Confidence)}>
                      {confidences.map((c) => (
                        <option key={c} value={c}>
                          {t.conf[c]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="assess-option">
                    <input type="checkbox" checked={gaps} onChange={(e) => setGaps(e.target.checked)} /> {t.gaps}
                  </label>
                  <button
                    type="button"
                    className="ds-btn"
                    disabled={!canApply(state, { type: 'classify', ticket: selected, verdict, confidence, gaps })}
                    onClick={() => act({ type: 'classify', ticket: selected, verdict, confidence, gaps })}
                  >
                    {t.apply}
                  </button>
                </fieldset>
              )}
              {ts.verdict && (
                <p>
                  {t.classification}: <strong>{t.verdict[ts.verdict]}</strong> ({t.conf[ts.confidence!]})
                </p>
              )}
              {!done && ts.verdict && (
                <p>
                  <button
                    type="button"
                    className="ds-btn"
                    disabled={!canApply(state, { type: 'escalate', ticket: selected })}
                    onClick={() => act({ type: 'escalate', ticket: selected })}
                  >
                    {t.escalate}
                  </button>{' '}
                  <label>
                    {t.reason}{' '}
                    <select value={reason} onChange={(e) => setReason(e.target.value as CloseReason)}>
                      {reasons.map((r) => (
                        <option key={r} value={r}>
                          {t.why[r]}
                        </option>
                      ))}
                    </select>
                  </label>{' '}
                  <button
                    type="button"
                    className="ds-btn ds-btn-primary"
                    onClick={() => {
                      act({ type: 'close', ticket: selected, reason });
                      desktop({ type: 'open', id: 'report' });
                    }}
                  >
                    {t.close}
                  </button>
                </p>
              )}
              {ts.status === 'new' && <p>{t.pickFirst}</p>}
            </>
          )}
          {win(
            'timeline',
            <ol>
              {state.timeline.map((x) => (
                <li key={x.step}>
                  <time dateTime={x.at}>{x.at}</time> · {x.ticket} · {x.action}
                  {x.detail ? ' · ' + x.detail : ''}
                </li>
              ))}
            </ol>
          )}
          {win(
            'report',
            done ? (
              <div role="status">
                <h3>{t.debrief}</h3>
                <p>{scenario.debrief[lang]}</p>
                <p>
                  <strong>{t.score}:</strong>{' '}
                  <span>
                    {score.earned}/{score.max}
                  </span>
                </p>
                <ul>
                  {score.items.map((i) => (
                    <li key={i.id}>
                      {t.rubric[i.id]}: {i.points === null ? t.notEvaluated : i.points + '/' + i.max}
                    </li>
                  ))}
                </ul>
                <pre className="soc-pre" tabIndex={0}>
                  {reportMarkdown(state, selected, lang)}
                </pre>
                <p>
                  <button
                    type="button"
                    className="ds-btn"
                    onClick={() =>
                      download(
                        new Blob([reportMarkdown(state, selected, lang)], { type: 'text/markdown' }),
                        selected + '.md'
                      )
                    }
                  >
                    {t.md}
                  </button>{' '}
                  <button
                    type="button"
                    className="ds-btn"
                    onClick={() =>
                      download(
                        new Blob([reportJson(state, selected, lang)], { type: 'application/json' }),
                        selected + '.json'
                      )
                    }
                  >
                    {t.json}
                  </button>
                </p>
                <small>{t.hint}</small>
              </div>
            ) : (
              <p>{t.reportLocked}</p>
            )
          )}
        </div>
        <nav className="soc-taskbar" aria-label={t.taskbar}>
          {WINDOW_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className="soc-task"
              aria-pressed={focused === id}
              data-open={desk.windows[id].open ? 'true' : 'false'}
              onClick={() => taskbarClick(id)}
            >
              {t.win[id]}
            </button>
          ))}
          <span className="soc-clock">{t.clock}</span>
          <button
            type="button"
            className="soc-task"
            onClick={() => {
              dispatch({ type: 'reset' });
              desktop({ type: 'reset' });
            }}
          >
            {t.reset}
          </button>
        </nav>
      </div>
    </section>
  );
}
