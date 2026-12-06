import { useReducer, useState } from 'react';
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
import { download } from '../report/download';

const verdicts: Verdict[] = ['benign', 'suspicious', 'insufficient'];
const confidences: Confidence[] = ['low', 'medium', 'high'];
const reasons: CloseReason[] = ['benign-verified', 'reported', 'insufficient-data'];

const labels = {
  it: {
    title: 'Workspace SOC · triage di comunicazioni',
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
    title: 'SOC workspace · communication triage',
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

export default function SocWorkspace({ lang }: { lang: Language }) {
  const t = labels[lang];
  const [state, dispatch] = useReducer(
    (s: ReturnType<typeof initialState>, a: SocAction | { type: 'reset' }) =>
      a.type === 'reset' ? initialState() : reduce(s, a),
    undefined,
    initialState
  );
  const [selected, setSelected] = useState(SOC_TICKETS[0].id);
  const [verdict, setVerdict] = useState<Verdict>('suspicious');
  const [confidence, setConfidence] = useState<Confidence>('medium');
  const [gaps, setGaps] = useState(false);
  const [reason, setReason] = useState<CloseReason>('reported');
  const scenario = ticketById(selected)!;
  const ts = state.tickets[selected];
  const act = (a: SocAction) => dispatch(a);
  const score = scoreTicket(scenario, ts);
  const done = ts.status === 'closed';
  return (
    <section className="soc-workspace">
      <header className="intro">
        <h1>
          {t.title} <span className="badge">{t.badge}</span>
        </h1>
        <p>{t.notice}</p>
      </header>
      <nav aria-label={t.queue}>
        <h2>{t.queue}</h2>
        <ul className="soc-queue">
          {SOC_TICKETS.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="ds-btn"
                aria-pressed={s.id === selected}
                onClick={() => setSelected(s.id)}
              >
                {s.id} · {s.subject[lang]} · {t.status[state.tickets[s.id].status]} · {t.priority[s.priority]}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <article className="card" aria-labelledby="soc-ticket">
        <h2 id="soc-ticket">
          {scenario.id} · {scenario.subject[lang]}
        </h2>
        <p>
          <strong>{t.status[ts.status]}</strong> · {t.priority[scenario.priority]} — {scenario.priorityReason[lang]} ·{' '}
          {t.assignee}: {scenario.assignee}
        </p>
        <dl>
          <dt>{t.from}</dt>
          <dd>
            <code>{scenario.from}</code>
          </dd>
          <dt>{t.replyTo}</dt>
          <dd>
            <code>{scenario.replyTo || t.none}</code>
          </dd>
        </dl>
        <p>{scenario.body[lang]}</p>
        {ts.status === 'new' && (
          <button
            type="button"
            className="ds-btn ds-btn-primary"
            onClick={() => act({ type: 'open', ticket: selected })}
          >
            {t.open}
          </button>
        )}
        {ts.status !== 'new' && (
          <>
            <h3>{t.evidence}</h3>
            <ul>
              {scenario.evidence.map((e) => {
                const taken = ts.collected.includes(e.id);
                return (
                  <li key={e.id}>
                    {e.observation[lang]}{' '}
                    <small>
                      ({t.limit}: {e.limit[lang]})
                    </small>{' '}
                    {taken ? (
                      <strong>{t.collected}</strong>
                    ) : (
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
            <p>
              <button
                type="button"
                className="ds-btn"
                disabled={!canApply(state, { type: 'verify', ticket: selected })}
                onClick={() => act({ type: 'verify', ticket: selected })}
              >
                {t.verify}
              </button>
            </p>
            {ts.verified && (
              <p role="status">
                <strong>{t.verified}:</strong> {scenario.directory.result[lang]}
              </p>
            )}
            {ts.status === 'investigating' && (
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
                  onClick={() => act({ type: 'close', ticket: selected, reason })}
                >
                  {t.close}
                </button>
              </p>
            )}
          </>
        )}
        {done && (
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
        )}
      </article>
      <section aria-labelledby="soc-timeline">
        <h2 id="soc-timeline">{t.timeline}</h2>
        <ol>
          {state.timeline.map((x) => (
            <li key={x.step}>
              <time dateTime={x.at}>{x.at}</time> · {x.ticket} · {x.action}
              {x.detail ? ' · ' + x.detail : ''}
            </li>
          ))}
        </ol>
        <button type="button" className="ds-btn ds-btn--sm" onClick={() => dispatch({ type: 'reset' })}>
          {t.reset}
        </button>
      </section>
    </section>
  );
}
