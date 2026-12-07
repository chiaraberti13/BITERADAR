import { useReducer, useState, type KeyboardEvent, type ReactNode } from 'react';
import type { Language } from '../types';
import {
  SOC_RESPONSES,
  SOC_TICKETS,
  type CloseReason,
  type Confidence,
  type ResponseAction,
  type Verdict
} from '../soc/scenarios';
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
import { DOMAIN_AGE_DAYS, SIEM_RANGES, eventTime, runQuery, type SiemRange } from '../soc/siem';
import { IOC_SNAPSHOT, lookupIndicator } from '../lib/iocSnapshot';
import { download } from '../report/download';
import './SocDesktop.css';
import { useRecordPractice } from './useRecordPractice';
import type { Tone } from '../sim/br001';

const TABS = ['tickets', 'mail', 'siem', 'intel', 'playbook', 'case'] as const;
type Tab = (typeof TABS)[number];
const verdicts: Verdict[] = ['benign', 'suspicious', 'insufficient'];
const confidences: Confidence[] = ['low', 'medium', 'high'];
const reasons: CloseReason[] = ['benign-verified', 'reported', 'insufficient-data'];
const responses: ResponseAction[] = ['block-domain', 'purge-mail', 'notify-users'];
const EXAMPLES = [
  'index=proxy dest_domain=vend0r-pay.example',
  'index=dns query=vend0r-pay.example',
  'index=mail reply_to=*vend0r*'
];

export default function SocWorkspace({ lang }: { lang: Language }) {
  const x = (it: string, en: string) => (lang === 'it' ? it : en);
  const [state, dispatch] = useReducer(
    (s: ReturnType<typeof initialState>, a: SocAction | { type: 'reset' }) =>
      a.type === 'reset' ? initialState() : reduce(s, a),
    undefined,
    initialState
  );
  const [selected, setSelected] = useState(SOC_TICKETS[0].id);
  const [tab, setTab] = useState<Tab>('tickets');
  const [query, setQuery] = useState('');
  const [range, setRange] = useState<SiemRange>('24h');
  const [ran, setRan] = useState<ReturnType<typeof runQuery> | null>(null);
  const [indicator, setIndicator] = useState('');
  const [looked, setLooked] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<Verdict>('suspicious');
  const [confidence, setConfidence] = useState<Confidence>('medium');
  const [gaps, setGaps] = useState(false);
  const [reason, setReason] = useState<CloseReason>('reported');
  const scenario = ticketById(selected)!;
  const ts = state.tickets[selected];
  const act = (a: SocAction) => dispatch(a);
  const done = ts.status === 'closed';
  const score = scoreTicket(scenario, ts);
  // Practice record: once every ticket is handled, one outcome for the whole shift. A wrong verdict is
  // risky; right verdicts with a missing rubric item (evidence, calibration, containment...) are incomplete.
  const handled = SOC_TICKETS.every((t) => ['closed', 'escalated'].includes(state.tickets[t.id].status));
  const shift = SOC_TICKETS.map((t) => scoreTicket(t, state.tickets[t.id]));
  const shiftTone: Tone | undefined = !handled
    ? undefined
    : shift.some((sc) => sc.items.find((i) => i.id === 'verdict')?.points === 0)
      ? 'risky'
      : shift.every((sc) => sc.earned === sc.max)
        ? 'appropriate'
        : 'incomplete';
  useRecordPractice('soc', shiftTone, handled ? 'shift' : null);
  const status = {
    new: x('Nuovo', 'New'),
    investigating: x('In indagine', 'Investigating'),
    escalated: x('Escalato', 'Escalated'),
    closed: x('Chiuso', 'Closed')
  };
  const priority = { low: x('Bassa', 'Low'), medium: x('Media', 'Medium'), high: x('Alta', 'High') };
  const tabName: Record<Tab, string> = {
    tickets: x('Ticket (ITSM)', 'Tickets (ITSM)'),
    mail: x('Email security', 'Email security'),
    siem: 'SIEM',
    intel: x('Threat intel', 'Threat intel'),
    playbook: 'Playbook',
    case: x('Caso e rapporto', 'Case and report')
  };

  /** "Add to case": the only way evidence enters the notebook, from a row that a tool actually showed. */
  const addBtn = (evidence?: string) => {
    if (!evidence || !scenario.evidence.some((e) => e.id === evidence)) return null;
    if (ts.collected.includes(evidence)) return <strong>✓ {x('Nel caso', 'In the case')}</strong>;
    return (
      <button
        type="button"
        className="ds-btn ds-btn--sm"
        disabled={!canApply(state, { type: 'collect', ticket: selected, evidence })}
        title={
          ts.status === 'new'
            ? x('Prendi prima in carico il ticket.', 'Take ownership of the ticket first.')
            : undefined
        }
        onClick={() => act({ type: 'collect', ticket: selected, evidence })}
      >
        {x('Aggiungi al caso', 'Add to case')}
      </button>
    );
  };

  const onTabKey = (e: KeyboardEvent) => {
    const i = TABS.indexOf(tab);
    const next =
      e.key === 'ArrowRight' ? (i + 1) % TABS.length : e.key === 'ArrowLeft' ? (i + TABS.length - 1) % TABS.length : -1;
    if (next < 0) return;
    e.preventDefault();
    setTab(TABS[next]);
    document.getElementById('soc-tab-' + TABS[next])?.focus();
  };

  const siemError = ran && !ran.parsed.ok ? ran.parsed.error : null;
  const siemMessages: Record<string, string> = {
    empty: x('Scrivi una query.', 'Type a query.'),
    syntax: x(
      'Sintassi non valida: usa campo=valore separati da spazi.',
      'Invalid syntax: use field=value terms separated by spaces.'
    ),
    'missing-index': x(
      'Manca l’indice: aggiungi index=proxy, index=dns o index=mail.',
      'Missing index: add index=proxy, index=dns or index=mail.'
    ),
    'unknown-index': x(
      'Indice sconosciuto. Disponibili: proxy, dns, mail.',
      'Unknown index. Available: proxy, dns, mail.'
    ),
    'unknown-field': x('Campo sconosciuto in questo SIEM simulato.', 'Unknown field in this simulated SIEM.')
  };

  const lookup = looked ? lookupIndicator(looked) : null;
  const age = looked ? DOMAIN_AGE_DAYS[looked.trim().toLowerCase()] : undefined;
  const intelEvidence = looked ? scenario.intelEvidence[looked.trim().toLowerCase()] : undefined;

  const steps: [boolean, string][] = [
    [
      ts.status !== 'new',
      x('Prendi in carico il ticket e leggi la segnalazione', 'Take ownership of the ticket and read the report')
    ],
    [
      ts.collected.length >= 2,
      x(
        'Esamina il messaggio (intestazioni, autenticazione, destinatari) e aggiungi le evidenze',
        'Examine the message (headers, authentication, recipients) and add the evidence'
      )
    ],
    [
      ran !== null || looked !== null,
      x(
        'Valuta l’ambito: cerca nel SIEM chi ha visitato il dominio e consulta la threat intelligence',
        'Assess the scope: search the SIEM for who visited the domain and consult threat intelligence'
      )
    ],
    [ts.verified, x('Verifica fuori banda con un contatto noto', 'Verify out of band with a known contact')],
    [
      ts.verdict !== undefined,
      x('Formula la valutazione con confidenza e lacune', 'State the assessment with confidence and gaps')
    ],
    [
      ts.responses.length > 0,
      x('Applica solo le azioni di contenimento giustificate', 'Apply only the justified containment actions')
    ],
    [done, x('Chiudi con una motivazione e genera il rapporto', 'Close with a reason and generate the report')]
  ];

  const panel = (id: Tab, children: ReactNode) => (
    <div
      role="tabpanel"
      id={'soc-panel-' + id}
      aria-labelledby={'soc-tab-' + id}
      hidden={tab !== id}
      className="soc-panel"
    >
      {tab === id ? children : null}
    </div>
  );

  return (
    <section className="soc-workspace" aria-labelledby="soc-title">
      <header className="intro">
        <h1 id="soc-title">
          {x('Postazione analista SOC', 'SOC analyst workstation')}{' '}
          <span className="badge">{x('Simulazione', 'Simulation')}</span>
        </h1>
        <p>
          {x(
            'Riproduce gli strumenti di un vero SOC (ticketing, email security, SIEM, threat intelligence, playbook) con dati inventati. Nulla viene inviato, bloccato o salvato.',
            'Reproduces the tools of a real SOC (ticketing, email security, SIEM, threat intelligence, playbook) with invented data. Nothing is sent, blocked or saved.'
          )}
        </p>
      </header>
      <div className="soc-station">
        <div className="soc-topbar">
          <span>
            <strong>{scenario.id}</strong> · {scenario.subject[lang]} · {status[ts.status]} ·{' '}
            {priority[scenario.priority]}
          </span>
          <span className="soc-spacer">analyst-a · 2026-12-06 09:00 UTC · {x('simulato', 'simulated')}</span>
          <button
            type="button"
            className="ds-btn ds-btn--sm"
            onClick={() => {
              dispatch({ type: 'reset' });
              setRan(null);
              setLooked(null);
              setQuery('');
              setTab('tickets');
            }}
          >
            {x('Azzera la sessione', 'Reset session')}
          </button>
        </div>
        <div role="tablist" aria-label={x('Strumenti', 'Tools')} className="soc-tabs" onKeyDown={onTabKey}>
          {TABS.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={'soc-tab-' + id}
              className="soc-tab"
              aria-selected={tab === id}
              aria-controls={'soc-panel-' + id}
              tabIndex={tab === id ? 0 : -1}
              onClick={() => setTab(id)}
            >
              {tabName[id]}
            </button>
          ))}
        </div>

        {panel(
          'tickets',
          <>
            <h2>{x('Coda ticket', 'Ticket queue')}</h2>
            <div
              className="soc-scroll"
              role="region"
              tabIndex={0}
              aria-label={x('Tabella (scorri in orizzontale)', 'Table (scroll sideways)')}
            >
              <table className="soc-table">
                <caption className="mm-sr">{x('Ticket aperti', 'Open tickets')}</caption>
                <thead>
                  <tr>
                    <th scope="col">{x('Numero', 'Number')}</th>
                    <th scope="col">{x('Descrizione', 'Description')}</th>
                    <th scope="col">{x('Stato', 'State')}</th>
                    <th scope="col">{x('Priorità', 'Priority')}</th>
                    <th scope="col">{x('Assegnato a', 'Assigned to')}</th>
                  </tr>
                </thead>
                <tbody>
                  {SOC_TICKETS.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <button
                          type="button"
                          className="soc-row-sel"
                          aria-pressed={s.id === selected}
                          onClick={() => setSelected(s.id)}
                        >
                          {s.id}
                        </button>
                      </td>
                      <td>{s.subject[lang]}</td>
                      <td>{status[state.tickets[s.id].status]}</td>
                      <td>{priority[s.priority]}</td>
                      <td>{s.assignee}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h3>{scenario.id}</h3>
            <p>
              {x(
                'Segnalato dall’utente con il pulsante «Segnala phishing».',
                'Reported by the user with the “Report phishing” button.'
              )}{' '}
              {x('Priorità', 'Priority')}: {priority[scenario.priority]} — {scenario.priorityReason[lang]}
            </p>
            {ts.status === 'new' ? (
              <button
                type="button"
                className="ds-btn ds-btn-primary"
                onClick={() => act({ type: 'open', ticket: selected })}
              >
                {x('Prendi in carico', 'Take ownership')}
              </button>
            ) : (
              <p className="soc-note">
                {x(
                  'Ticket in carico. Apri «Email security» per iniziare l’analisi.',
                  'Ticket assigned. Open “Email security” to start the analysis.'
                )}
              </p>
            )}
          </>
        )}

        {panel(
          'mail',
          <>
            <h2>{x('Email security · message trace', 'Email security · message trace')}</h2>
            <p>{scenario.body[lang]}</p>
            <div
              className="soc-scroll"
              role="region"
              tabIndex={0}
              aria-label={x('Tabella (scorri in orizzontale)', 'Table (scroll sideways)')}
            >
              <table className="soc-table">
                <caption className="mm-sr">{x('Dettagli del messaggio', 'Message details')}</caption>
                <thead>
                  <tr>
                    <th scope="col">{x('Campo', 'Field')}</th>
                    <th scope="col">{x('Valore', 'Value')}</th>
                    <th scope="col">{x('Caso', 'Case')}</th>
                  </tr>
                </thead>
                <tbody>
                  {scenario.trace.map((r, i) => (
                    <tr key={i}>
                      <th scope="row">{r.label[lang]}</th>
                      <td>
                        <code>{r.value}</code>
                      </td>
                      <td>{addBtn(r.evidence)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="soc-note">
              {x(
                'I valori sono dati grezzi: interpretarli e decidere cosa conta è compito tuo.',
                'Values are raw data: interpreting them and deciding what matters is your job.'
              )}
            </p>
          </>
        )}

        {panel(
          'siem',
          <>
            <h2>SIEM · {x('ricerca nei log', 'log search')}</h2>
            <form
              className="soc-query"
              onSubmit={(e) => {
                e.preventDefault();
                setRan(runQuery(query, range));
              }}
            >
              <label htmlFor="siem-q" className="mm-sr">
                Query
              </label>
              <input
                id="siem-q"
                type="text"
                value={query}
                spellCheck={false}
                autoComplete="off"
                placeholder='index=proxy dest_domain="example.example"'
                onChange={(e) => setQuery(e.target.value)}
              />
              <label>
                {x('Intervallo', 'Range')}{' '}
                <select value={range} onChange={(e) => setRange(e.target.value as SiemRange)}>
                  {(Object.keys(SIEM_RANGES) as SiemRange[]).map((r) => (
                    <option key={r} value={r}>
                      {r === '24h' ? x('Ultime 24 ore', 'Last 24 hours') : x('Ultimi 7 giorni', 'Last 7 days')}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className="ds-btn ds-btn-primary">
                {x('Esegui', 'Run')}
              </button>
            </form>
            <div className="soc-chips" role="group" aria-label={x('Query di esempio', 'Example queries')}>
              {EXAMPLES.map((q) => (
                <button key={q} type="button" className="ds-btn ds-btn--sm" onClick={() => setQuery(q)}>
                  <code>{q}</code>
                </button>
              ))}
            </div>
            <p className="soc-note">
              {x(
                'Campi: user, src_ip, dest_domain, action, sender, recipient, reply_to, query, answer. Il carattere * è un jolly.',
                'Fields: user, src_ip, dest_domain, action, sender, recipient, reply_to, query, answer. The * character is a wildcard.'
              )}
            </p>
            {siemError && <p role="alert">{siemMessages[siemError]}</p>}
            {ran?.parsed.ok && (
              <div role="status">
                <p>
                  <strong>{ran.rows.length}</strong> {x('eventi', 'events')}
                </p>
                {ran.rows.length > 0 && (
                  <div
                    className="soc-scroll"
                    role="region"
                    tabIndex={0}
                    aria-label={x('Tabella (scorri in orizzontale)', 'Table (scroll sideways)')}
                  >
                    <table className="soc-table">
                      <caption className="mm-sr">{x('Risultati', 'Results')}</caption>
                      <thead>
                        <tr>
                          <th scope="col">{x('Ora (UTC)', 'Time (UTC)')}</th>
                          <th scope="col">index</th>
                          <th scope="col">{x('Campi', 'Fields')}</th>
                          <th scope="col">{x('Caso', 'Case')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ran.rows.map((e) => (
                          <tr key={e.id}>
                            <td>{eventTime(e)}</td>
                            <td>{e.index}</td>
                            <td>
                              <code>
                                {Object.entries(e.fields)
                                  .map(([k, v]) => k + '=' + v)
                                  .join(' ')}
                              </code>
                            </td>
                            <td>{addBtn(e.evidence)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {ran.rows.length === 0 && (
                  <p>
                    {x(
                      'Nessun evento: significa che questa fonte non ha registrato nulla, non che non sia successo nulla altrove.',
                      'No events: it means this source logged nothing, not that nothing happened elsewhere.'
                    )}
                  </p>
                )}
              </div>
            )}
          </>
        )}

        {panel(
          'intel',
          <>
            <h2>Threat intelligence</h2>
            <form
              className="soc-query"
              onSubmit={(e) => {
                e.preventDefault();
                setLooked(indicator.trim().toLowerCase());
              }}
            >
              <label htmlFor="ti-i" className="mm-sr">
                {x('Indicatore', 'Indicator')}
              </label>
              <input
                id="ti-i"
                type="text"
                value={indicator}
                spellCheck={false}
                autoComplete="off"
                placeholder="dominio.example"
                onChange={(e) => setIndicator(e.target.value)}
              />
              <button type="submit" className="ds-btn ds-btn-primary">
                {x('Cerca', 'Look up')}
              </button>
              <button type="button" className="ds-btn ds-btn--sm" onClick={() => setIndicator(scenario.indicator)}>
                {x('Usa l’indicatore del ticket', 'Use the ticket indicator')}: <code>{scenario.indicator}</code>
              </button>
            </form>
            {lookup && (
              <div role="status">
                <div
                  className="soc-scroll"
                  role="region"
                  tabIndex={0}
                  aria-label={x('Tabella (scorri in orizzontale)', 'Table (scroll sideways)')}
                >
                  <table className="soc-table">
                    <caption className="mm-sr">{x('Esito della ricerca', 'Lookup result')}</caption>
                    <tbody>
                      <tr>
                        <th scope="row">{x('Indicatore', 'Indicator')}</th>
                        <td>
                          <code>{lookup.indicator}</code> ({lookup.type})
                        </td>
                      </tr>
                      <tr>
                        <th scope="row">
                          {x('Snapshot locale', 'Local snapshot')} {IOC_SNAPSHOT.version}
                        </th>
                        <td>
                          {lookup.matched
                            ? lookup.entries
                                .map(
                                  (e) =>
                                    `${e.disposition} · ${e.source} · ${x('confidenza', 'confidence')} ${e.confidence} · ${e.ageDays} ${x('giorni fa', 'days ago')}${e.stale ? ' (' + x('datato', 'stale') + ')' : ''}`
                                )
                                .join('; ')
                            : x(
                                'Nessuna corrispondenza (l’assenza non prova che sia sicuro)',
                                'No match (absence does not prove it is safe)'
                              )}
                        </td>
                      </tr>
                      <tr>
                        <th scope="row">{x('Registrazione dominio', 'Domain registration')}</th>
                        <td>
                          {age === undefined
                            ? x('Nessun dato disponibile', 'No data available')
                            : x(`${age} giorni fa`, `${age} days ago`)}{' '}
                          {addBtn(intelEvidence)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="soc-note">
                  {x(
                    'Un indicatore è un indizio e la reputazione non è un verdetto.',
                    'An indicator is a lead and reputation is not a verdict.'
                  )}
                </p>
              </div>
            )}
          </>
        )}

        {panel(
          'playbook',
          <>
            <h2>Playbook · {x('triage di un’email segnalata', 'triage of a reported email')}</h2>
            <p className="soc-note">
              {x(
                'Ispirato al ciclo di gestione degli incidenti (NIST SP 800-61): rilevazione e analisi, contenimento, chiusura. Le spunte si aggiornano con le tue azioni.',
                'Inspired by the incident-handling lifecycle (NIST SP 800-61): detection and analysis, containment, closure. Ticks follow your actions.'
              )}
            </p>
            <ol className="soc-check">
              {steps.map(([ok, label], i) => (
                <li key={i} className={ok ? 'is-done' : ''}>
                  <span aria-hidden="true">{ok ? '☑' : '☐'}</span> {label}
                  <span className="mm-sr">{ok ? x(' (fatto)', ' (done)') : x(' (da fare)', ' (to do)')}</span>
                </li>
              ))}
            </ol>
          </>
        )}

        {panel(
          'case',
          <>
            <h2>
              {x('Caso', 'Case')} {scenario.id}
            </h2>
            <h3>{x('Taccuino: fatti raccolti', 'Notebook: collected facts')}</h3>
            {ts.collected.length === 0 ? (
              <p>{x('Nessuna evidenza: aggiungile dagli strumenti.', 'No evidence yet: add it from the tools.')}</p>
            ) : (
              <ul>
                {scenario.evidence
                  .filter((e) => ts.collected.includes(e.id))
                  .map((e) => (
                    <li key={e.id}>
                      {e.observation[lang]}{' '}
                      <small>
                        ({x('limite', 'limit')}: {e.limit[lang]})
                      </small>
                    </li>
                  ))}
              </ul>
            )}
            <h3>{x('Rubrica indipendente (simulata)', 'Independent address book (simulated)')}</h3>
            <p>
              {x('Contatto', 'Contact')}: <code>{scenario.directory.contact}</code>{' '}
              <button
                type="button"
                className="ds-btn ds-btn--sm"
                disabled={!canApply(state, { type: 'verify', ticket: selected })}
                onClick={() => act({ type: 'verify', ticket: selected })}
              >
                {x('Verifica fuori banda', 'Verify out of band')}
              </button>
            </p>
            {ts.verified && (
              <p role="status">
                <strong>{x('Esito', 'Result')}:</strong> {scenario.directory.result[lang]}
              </p>
            )}
            {ts.status === 'investigating' && !ts.verdict && (
              <fieldset>
                <legend>{x('Valutazione', 'Assessment')}</legend>
                {verdicts.map((v) => (
                  <label key={v} className="assess-option">
                    <input type="radio" name="verdict" checked={verdict === v} onChange={() => setVerdict(v)} />{' '}
                    {v === 'benign'
                      ? x('Benigno', 'Benign')
                      : v === 'suspicious'
                        ? x('Sospetto', 'Suspicious')
                        : x('Dati insufficienti', 'Insufficient data')}
                  </label>
                ))}
                <label>
                  {x('Confidenza', 'Confidence')}{' '}
                  <select value={confidence} onChange={(e) => setConfidence(e.target.value as Confidence)}>
                    {confidences.map((c) => (
                      <option key={c} value={c}>
                        {c === 'low' ? x('Bassa', 'Low') : c === 'medium' ? x('Media', 'Medium') : x('Alta', 'High')}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="assess-option">
                  <input type="checkbox" checked={gaps} onChange={(e) => setGaps(e.target.checked)} />{' '}
                  {x('Dichiaro le lacune (dati mancanti)', 'I declare the gaps (missing data)')}
                </label>
                <button
                  type="button"
                  className="ds-btn"
                  disabled={!canApply(state, { type: 'classify', ticket: selected, verdict, confidence, gaps })}
                  onClick={() => act({ type: 'classify', ticket: selected, verdict, confidence, gaps })}
                >
                  {x('Registra la valutazione', 'Record the assessment')}
                </button>
              </fieldset>
            )}
            {ts.verdict && (
              <p>
                {x('Valutazione', 'Assessment')}: <strong>{ts.verdict}</strong> ({ts.confidence})
              </p>
            )}
            {ts.verdict && !done && (
              <>
                <h3>{x('Azioni di risposta (simulate)', 'Response actions (simulated)')}</h3>
                <ul>
                  {responses.map((r) => (
                    <li key={r}>
                      {ts.responses.includes(r) ? (
                        <>
                          <strong>✓ {SOC_RESPONSES[r].label[lang]}</strong> — {SOC_RESPONSES[r].consequence[lang]}
                        </>
                      ) : (
                        <button
                          type="button"
                          className="ds-btn ds-btn--sm"
                          disabled={!canApply(state, { type: 'respond', ticket: selected, action: r })}
                          onClick={() => act({ type: 'respond', ticket: selected, action: r })}
                        >
                          {SOC_RESPONSES[r].label[lang]}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
                <p>
                  <button
                    type="button"
                    className="ds-btn"
                    disabled={!canApply(state, { type: 'escalate', ticket: selected })}
                    onClick={() => act({ type: 'escalate', ticket: selected })}
                  >
                    {x('Escalation', 'Escalate')}
                  </button>{' '}
                  <label>
                    {x('Motivazione di chiusura', 'Closure reason')}{' '}
                    <select value={reason} onChange={(e) => setReason(e.target.value as CloseReason)}>
                      {reasons.map((r) => (
                        <option key={r} value={r}>
                          {r === 'benign-verified'
                            ? x('Benigno, verificato', 'Benign, verified')
                            : r === 'reported'
                              ? x('Segnalato', 'Reported')
                              : x('Dati insufficienti', 'Insufficient data')}
                        </option>
                      ))}
                    </select>
                  </label>{' '}
                  <button
                    type="button"
                    className="ds-btn ds-btn-primary"
                    onClick={() => act({ type: 'close', ticket: selected, reason })}
                  >
                    {x('Chiudi il ticket', 'Close the ticket')}
                  </button>
                </p>
              </>
            )}
            {done && (
              <div role="status">
                <h3>{x('Debrief e rapporto', 'Debrief and report')}</h3>
                <p>{scenario.debrief[lang]}</p>
                <p>
                  <strong>{x('Punteggio di allenamento', 'Training score')}:</strong>{' '}
                  <span>
                    {score.earned}/{score.max}
                  </span>
                </p>
                <ul>
                  {score.items.map((i) => (
                    <li key={i.id}>
                      {i.id}: {i.points === null ? x('non valutato', 'not evaluated') : i.points + '/' + i.max}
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
                    {x('Scarica report (Markdown)', 'Download report (Markdown)')}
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
                    {x('Scarica IOC e ticket (JSON, oscurati)', 'Download ticket and IOCs (JSON, defanged)')}
                  </button>
                </p>
                <small>
                  {x(
                    'Misura il ragionamento, non certifica competenze.',
                    'It measures reasoning and does not certify skills.'
                  )}
                </small>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
