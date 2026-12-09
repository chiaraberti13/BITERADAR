import {
  type ChatDecision,
  type ChatEvidence,
  type ChatLine,
  type ChatVariant,
  type Confidence,
  type Hypothesis,
  type SimMode
} from './br005';

/** Pure engine for BR-005: the user acts through the messaging app's own tools; the outcome derives from what was done. */
export type ChatView = 'chat' | 'info' | 'contacts';
export type ChatEnding = 'transfer' | 'report' | 'leave';

export interface ChatState {
  mode: SimMode;
  variant: ChatVariant;
  view: ChatView;
  lines: ChatLine[];
  bank: boolean;
  evidence: ChatEvidence[];
  hypothesis?: Hypothesis;
  confidence?: Confidence;
  ending?: ChatEnding;
  rejected: number;
}

export type ChatAction =
  | { type: 'mode'; mode: SimMode }
  | { type: 'go'; view: ChatView }
  | { type: 'say'; option: 'ok' | 'call' }
  | { type: 'call-saved' }
  | { type: 'call-relative' }
  | { type: 'open-bank' }
  | { type: 'close-bank' }
  | { type: 'transfer' }
  | { type: 'note'; line: ChatLine }
  | { type: 'report' }
  | { type: 'leave' }
  | { type: 'hypothesize'; hypothesis: Hypothesis; confidence: Confidence }
  | { type: 'retry' };

export const initialChat = (mode: SimMode = 'citizen', variant: ChatVariant = 'fraud'): ChatState => ({
  mode,
  variant,
  view: 'chat',
  lines: ['m1'],
  bank: false,
  evidence: [],
  rejected: 0
});

const NOTE_OF: Partial<Record<ChatLine, ChatEvidence>> = { m1: 'newnumber', m2: 'urgency', m3: 'urgency' };
const add = (s: ChatState, e: ChatEvidence): ChatState =>
  s.evidence.includes(e) ? s : { ...s, evidence: [...s.evidence, e] };
const asked = (s: ChatState) => s.lines.includes('m2') || s.lines.includes('m3');
/** Analysts must state a hypothesis before the safe closings; the risky ending is never gated. */
export const canClose = (s: ChatState) => !s.ending && (s.mode === 'citizen' || s.hypothesis !== undefined);

export function reduceChat(s: ChatState, a: ChatAction): ChatState {
  const reject = { ...s, rejected: s.rejected + 1 };
  if (a.type === 'mode') return initialChat(a.mode, s.variant);
  // "Repeat" alternates the twin scene so the answer cannot be memorised.
  if (a.type === 'retry') return initialChat(s.mode, s.variant === 'fraud' ? 'genuine' : 'fraud');
  if (s.ending) return reject;
  switch (a.type) {
    case 'go': {
      const next: ChatState = { ...s, view: a.view, bank: false };
      if (a.view === 'info') return add(next, 'number');
      if (a.view === 'contacts') return add(next, 'saved');
      return next;
    }
    case 'say':
      if (s.view !== 'chat' || asked(s)) return reject;
      return a.option === 'ok'
        ? { ...s, lines: [...s.lines, 'y-ok', 'm2'] }
        : { ...s, lines: [...s.lines, 'y-call', 'm3'] };
    case 'call-saved':
      return s.view === 'contacts' ? add(s, 'callback') : reject;
    case 'call-relative':
      return s.view === 'contacts' ? add(s, 'relative') : reject;
    case 'open-bank':
      return s.view === 'chat' && asked(s) ? { ...s, bank: true } : reject;
    case 'close-bank':
      return s.bank ? { ...s, bank: false } : reject;
    case 'transfer':
      return s.bank ? { ...s, bank: false, ending: 'transfer' } : reject;
    case 'note': {
      const ev = NOTE_OF[a.line];
      return s.mode === 'analyst' && ev && s.lines.includes(a.line) ? add(s, ev) : reject;
    }
    case 'report':
      return canClose(s) ? { ...s, ending: 'report' } : reject;
    case 'leave':
      return canClose(s) ? { ...s, ending: 'leave' } : reject;
    case 'hypothesize':
      return s.mode === 'analyst' && s.evidence.length > 0
        ? { ...s, hypothesis: a.hypothesis, confidence: a.confidence }
        : reject;
  }
}

/**
 * Independent verification: another known relative, or (in the scam) the real mother on her saved number.
 * In the genuine scene her old phone is broken, so the call to it is inconclusive.
 */
export const verifiedIndependently = (s: ChatState) =>
  s.evidence.includes('relative') || (s.variant === 'fraud' && s.evidence.includes('callback'));

export function decisionOfChat(s: ChatState): ChatDecision | null {
  if (s.variant === 'genuine') {
    if (s.ending === 'transfer') return verifiedIndependently(s) ? 'pay' : 'payblind';
    if (s.ending === 'report') return 'report';
    if (s.ending === 'leave') return 'leave';
    return null;
  }
  if (s.ending === 'transfer') return 'transfer';
  if (s.ending === 'report') return verifiedIndependently(s) ? 'verify' : 'report';
  if (s.ending === 'leave') return 'leave';
  return null;
}

export function reviewChat(s: ChatState) {
  if (s.mode !== 'analyst' || !s.ending) return null;
  return {
    calibrated: s.confidence !== 'high' || verifiedIndependently(s),
    hypothesisOk:
      s.variant === 'genuine'
        ? s.hypothesis === 'legitimate' || s.hypothesis === 'insufficient'
        : s.hypothesis === 'suspicious' || s.hypothesis === 'insufficient',
    independent: verifiedIndependently(s)
  };
}
