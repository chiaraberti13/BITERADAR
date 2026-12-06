import { defang } from '../lib/indicators';
import type { Language } from '../types';
import {
  SOC_BASE_TIME,
  SOC_SCENARIO_VERSION,
  SOC_TICKETS,
  type CloseReason,
  type Confidence,
  type ResponseAction,
  type TicketScenario,
  type TicketStatus,
  type Verdict
} from './scenarios';

/** Pure triage engine: data → reducer → rubric → redacted report. No I/O, no persistence, no network. */
export type SocAction =
  | { type: 'open'; ticket: string }
  | { type: 'collect'; ticket: string; evidence: string }
  | { type: 'verify'; ticket: string }
  | { type: 'classify'; ticket: string; verdict: Verdict; confidence: Confidence; gaps: boolean }
  | { type: 'respond'; ticket: string; action: ResponseAction }
  | { type: 'escalate'; ticket: string }
  | { type: 'close'; ticket: string; reason: CloseReason };

export interface TicketState {
  status: TicketStatus;
  collected: string[];
  verified: boolean;
  responses: ResponseAction[];
  verdict?: Verdict;
  confidence?: Confidence;
  gapsDeclared: boolean;
  closeReason?: CloseReason;
}

export interface TimelineEntry {
  step: number;
  at: string;
  kind: 'scenario' | 'user';
  ticket: string;
  action: SocAction['type'];
  detail?: string;
}

export interface SocState {
  tickets: Record<string, TicketState>;
  timeline: TimelineEntry[];
  rejected: number;
}

const byId = new Map(SOC_TICKETS.map((t) => [t.id, t]));
export const ticketById = (id: string): TicketScenario | undefined => byId.get(id);

export function initialState(): SocState {
  return {
    tickets: Object.fromEntries(
      SOC_TICKETS.map((t) => [
        t.id,
        { status: 'new', collected: [], verified: false, responses: [], gapsDeclared: false } satisfies TicketState
      ])
    ),
    timeline: [],
    rejected: 0
  };
}

const CONF_RANK: Record<Confidence, number> = { low: 0, medium: 1, high: 2 };

function stamp(step: number) {
  return new Date(Date.parse(SOC_BASE_TIME) + step * 60_000).toISOString().replace('.000Z', 'Z');
}

/** Whether an action is allowed in the current state (the reducer rejects everything else). */
export function canApply(state: SocState, action: SocAction): boolean {
  const scenario = byId.get(action.ticket);
  const t = state.tickets[action.ticket];
  if (!scenario || !t) return false;
  switch (action.type) {
    case 'open':
      return t.status === 'new';
    case 'collect':
      return (
        t.status === 'investigating' &&
        !t.collected.includes(action.evidence) &&
        scenario.evidence.some((e) => e.id === action.evidence)
      );
    case 'verify':
      return t.status === 'investigating' && !t.verified;
    case 'classify':
      return t.status === 'investigating' && t.collected.length > 0;
    case 'respond':
      return (
        (t.status === 'investigating' || t.status === 'escalated') &&
        t.verdict !== undefined &&
        !t.responses.includes(action.action)
      );
    case 'escalate':
      return t.status === 'investigating' && t.verdict !== undefined;
    case 'close':
      return (t.status === 'investigating' || t.status === 'escalated') && t.verdict !== undefined;
  }
}

export function reduce(state: SocState, action: SocAction): SocState {
  if (!canApply(state, action)) return { ...state, rejected: state.rejected + 1 };
  const t = { ...state.tickets[action.ticket] };
  let detail: string | undefined;
  switch (action.type) {
    case 'open':
      t.status = 'investigating';
      break;
    case 'collect':
      t.collected = [...t.collected, action.evidence];
      detail = action.evidence;
      break;
    case 'verify':
      t.verified = true;
      break;
    case 'classify':
      t.verdict = action.verdict;
      t.confidence = action.confidence;
      t.gapsDeclared = action.gaps;
      detail = action.verdict + '/' + action.confidence;
      break;
    case 'respond':
      t.responses = [...t.responses, action.action];
      detail = action.action;
      break;
    case 'escalate':
      t.status = 'escalated';
      break;
    case 'close':
      t.status = 'closed';
      t.closeReason = action.reason;
      detail = action.reason;
      break;
  }
  const step = state.timeline.length + 1;
  return {
    tickets: { ...state.tickets, [action.ticket]: t },
    timeline: [
      ...state.timeline,
      { step, at: stamp(step), kind: 'user', ticket: action.ticket, action: action.type, ...(detail ? { detail } : {}) }
    ],
    rejected: state.rejected
  };
}

/** Deterministic replay: same version and actions always give the same state. */
export function replay(actions: SocAction[]): SocState {
  return actions.reduce(reduce, initialState());
}

export interface RubricItem {
  id: 'verdict' | 'evidence' | 'verification' | 'calibration' | 'gaps' | 'response';
  /** `null` = not evaluated (distinct from zero). */
  points: number | null;
  max: number;
}

export interface TicketScore {
  items: RubricItem[];
  earned: number;
  max: number;
}

/** Rubric with a visible denominator; items that do not apply to a ticket are left out of it. */
export function scoreTicket(scenario: TicketScenario, t: TicketState): TicketScore {
  if (t.status !== 'closed' && t.status !== 'escalated') {
    const items: RubricItem[] = ['verdict', 'evidence', 'verification', 'calibration', 'gaps', 'response'].map(
      (id) => ({
        id: id as RubricItem['id'],
        points: null,
        max: 1
      })
    );
    return { items, earned: 0, max: 0 };
  }
  const e = scenario.expected;
  const items: RubricItem[] = [
    { id: 'verdict', points: t.verdict === e.verdict ? 1 : 0, max: 1 },
    { id: 'evidence', points: t.collected.length >= e.minEvidence ? 1 : 0, max: 1 },
    { id: 'verification', points: e.needsVerification ? (t.verified ? 1 : 0) : null, max: 1 },
    {
      id: 'calibration',
      points: t.confidence && CONF_RANK[t.confidence] <= CONF_RANK[e.maxConfidence] ? 1 : 0,
      max: 1
    },
    { id: 'gaps', points: e.verdict === 'insufficient' ? (t.gapsDeclared ? 1 : 0) : null, max: 1 },
    {
      id: 'response',
      // Suspicious: containment needs both blocking and purging. Otherwise no containment is appropriate.
      points:
        e.verdict === 'suspicious'
          ? t.responses.includes('block-domain') && t.responses.includes('purge-mail')
            ? 1
            : 0
          : t.responses.some((r) => r !== 'notify-users')
            ? 0
            : 1,
      max: 1
    }
  ];
  const applicable = items.filter((i) => i.points !== null);
  return { items, earned: applicable.reduce((s, i) => s + (i.points ?? 0), 0), max: applicable.length };
}

export interface SocReport {
  schema: 'biteradar.soc-ticket.v2';
  scenarioVersion: string;
  ticket: string;
  status: TicketStatus;
  priority: string;
  assignee: string;
  verdict: Verdict | null;
  confidence: Confidence | null;
  evidence: { id: string; observation: string; limit: string }[];
  independentVerification: boolean | null;
  gaps: boolean;
  responses: ResponseAction[];
  closeReason: CloseReason | null;
  /** Indicators are always defanged; no raw URL, address or free text is exported. */
  iocs: string[];
  timeline: { step: number; at: string; action: string; detail?: string }[];
}

export function buildReport(state: SocState, ticketId: string, lang: Language): SocReport {
  const s = byId.get(ticketId);
  const t = state.tickets[ticketId];
  if (!s || !t) throw Error('Unknown ticket');
  const picked = s.evidence.filter((e) => t.collected.includes(e.id));
  return {
    schema: 'biteradar.soc-ticket.v2',
    scenarioVersion: SOC_SCENARIO_VERSION,
    ticket: s.id,
    status: t.status,
    priority: s.priority,
    assignee: s.assignee,
    verdict: t.verdict ?? null,
    confidence: t.confidence ?? null,
    evidence: picked.map((e) => ({ id: e.id, observation: e.observation[lang], limit: e.limit[lang] })),
    independentVerification: t.verified ? s.directory.confirms : null,
    gaps: t.gapsDeclared,
    responses: t.responses,
    closeReason: t.closeReason ?? null,
    iocs: picked.flatMap((e) => (e.ioc ? [defang(e.ioc.value)] : [])),
    timeline: state.timeline
      .filter((x) => x.ticket === ticketId)
      .map(({ step, at, action, detail }) => ({ step, at, action, ...(detail ? { detail } : {}) }))
  };
}

export const reportJson = (state: SocState, ticket: string, lang: Language) =>
  JSON.stringify(buildReport(state, ticket, lang), null, 2);

export function reportMarkdown(state: SocState, ticket: string, lang: Language): string {
  const r = buildReport(state, ticket, lang);
  const it = lang === 'it';
  const lines = [
    '# ' + r.ticket + ' — ' + (it ? 'Rapporto di triage (simulazione)' : 'Triage report (simulation)'),
    '',
    `- ${it ? 'Stato' : 'Status'}: ${r.status} · ${it ? 'Priorità' : 'Priority'}: ${r.priority} · ${it ? 'Assegnatario' : 'Assignee'}: ${r.assignee}`,
    `- ${it ? 'Valutazione' : 'Assessment'}: ${r.verdict ?? '—'} (${it ? 'confidenza' : 'confidence'}: ${r.confidence ?? '—'})`,
    `- ${it ? 'Verifica indipendente' : 'Independent verification'}: ${r.independentVerification === null ? (it ? 'non eseguita' : 'not done') : r.independentVerification ? (it ? 'conferma' : 'confirms') : it ? 'smentisce' : 'denies'}`,
    `- ${it ? 'Lacune dichiarate' : 'Gaps declared'}: ${r.gaps ? (it ? 'sì' : 'yes') : it ? 'no' : 'no'}`,
    '',
    '## ' + (it ? 'Evidenze' : 'Evidence'),
    ...r.evidence.map((e) => `- ${e.observation} _(${it ? 'limite' : 'limit'}: ${e.limit})_`),
    '',
    '## IOC (' + (it ? 'oscurati' : 'defanged') + ')',
    ...(r.iocs.length ? r.iocs.map((i) => '- `' + i + '`') : ['- —']),
    '',
    '## ' + (it ? 'Cronologia (UTC)' : 'Timeline (UTC)'),
    ...r.timeline.map((x) => `- ${x.at} · ${x.action}${x.detail ? ' · ' + x.detail : ''}`)
  ];
  return lines.join('\n');
}
