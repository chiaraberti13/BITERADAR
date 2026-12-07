import {
  BR002,
  type CallDecision,
  type CallEvidence,
  type Confidence,
  type Hypothesis,
  type LineId,
  type SimMode
} from './br002';

/**
 * Pure engine for BR-002 (vishing). The user acts through the phone's own tools; the outcome is derived from
 * what was done. Nothing is dialled, sent or stored.
 */
export type CallScreen = 'ringing' | 'call' | 'home' | 'contacts' | 'bank' | 'log';
export type CallEnding = 'code' | 'recall' | 'report' | 'dismiss';

export interface CallState {
  mode: SimMode;
  screen: CallScreen;
  /** Lines spoken so far, in order (caller and user). */
  lines: LineId[];
  hungUp: boolean;
  evidence: CallEvidence[];
  officialCalled: boolean;
  hypothesis?: Hypothesis;
  confidence?: Confidence;
  ending?: CallEnding;
  rejected: number;
}

export type CallAction =
  | { type: 'mode'; mode: SimMode }
  | { type: 'answer' }
  | { type: 'decline' }
  | { type: 'say'; option: 'ask' | 'code' | 'hangup' }
  | { type: 'caller-info' }
  | { type: 'note'; line: LineId }
  | { type: 'go'; screen: 'home' | 'contacts' | 'bank' | 'log' }
  | { type: 'call-official' }
  | { type: 'recall' }
  | { type: 'report' }
  | { type: 'dismiss' }
  | { type: 'hypothesize'; hypothesis: Hypothesis; confidence: Confidence }
  | { type: 'retry' };

export const initialCall = (mode: SimMode = 'citizen'): CallState => ({
  mode,
  screen: 'ringing',
  lines: [],
  hungUp: false,
  evidence: [],
  officialCalled: false,
  rejected: 0
});

const NOTE_OF: Partial<Record<LineId, CallEvidence>> = { c1: 'otp', c2: 'pressure' };
const add = (s: CallState, e: CallEvidence): CallState =>
  s.evidence.includes(e) ? s : { ...s, evidence: [...s.evidence, e] };
export const canClose = (s: CallState) => !s.ending && (s.mode === 'citizen' || s.hypothesis !== undefined);

export function reduceCall(s: CallState, a: CallAction): CallState {
  const reject = { ...s, rejected: s.rejected + 1 };
  if (a.type === 'mode') return initialCall(a.mode);
  if (a.type === 'retry') return initialCall(s.mode);
  if (s.ending) return reject;
  switch (a.type) {
    case 'answer':
      return s.screen === 'ringing' ? { ...s, screen: 'call', lines: ['c1'] } : reject;
    case 'decline':
      return s.screen === 'ringing' ? { ...s, screen: 'home', hungUp: true } : reject;
    case 'say': {
      if (s.screen !== 'call') return reject;
      if (a.option === 'code') return { ...s, lines: [...s.lines, 'y-code'], ending: 'code' };
      if (a.option === 'hangup') return { ...s, lines: [...s.lines, 'y-hangup'], screen: 'home', hungUp: true };
      // Asking for proof only escalates the pressure once.
      return s.lines.includes('c2') ? reject : { ...s, lines: [...s.lines, 'y-ask', 'c2'] };
    }
    case 'caller-info':
      return s.screen === 'ringing' || s.screen === 'call' || s.screen === 'log' ? add(s, 'callerid') : reject;
    case 'note': {
      const ev = NOTE_OF[a.line];
      return s.mode === 'analyst' && ev && s.lines.includes(a.line) ? add(s, ev) : reject;
    }
    case 'go':
      if (!s.hungUp) return reject;
      return a.screen === 'bank' ? add({ ...s, screen: 'bank' }, 'app') : { ...s, screen: a.screen };
    case 'call-official':
      return s.screen === 'contacts' && s.hungUp ? add({ ...s, officialCalled: true }, 'callback') : reject;
    case 'recall':
      return s.screen === 'log' && canClose(s) ? { ...s, ending: 'recall' } : reject;
    case 'report':
      return s.screen === 'log' && canClose(s) ? { ...s, ending: 'report' } : reject;
    case 'dismiss':
      return s.screen === 'home' && canClose(s) ? { ...s, ending: 'dismiss' } : reject;
    case 'hypothesize':
      return s.mode === 'analyst' && s.evidence.length > 0
        ? { ...s, hypothesis: a.hypothesis, confidence: a.confidence }
        : reject;
  }
}

/** Verified through a channel independent of the call: the bank's own app or the official number. */
export const verifiedIndependently = (s: CallState) => s.evidence.includes('app') || s.evidence.includes('callback');

export function decisionOfCall(s: CallState): CallDecision | null {
  switch (s.ending) {
    case 'code':
      return 'code';
    case 'recall':
      return 'recall';
    case 'report':
      return verifiedIndependently(s) ? 'verify' : 'report';
    case 'dismiss':
      return verifiedIndependently(s) ? 'verify' : 'dismiss';
    default:
      return null;
  }
}

export function reviewCall(s: CallState) {
  if (s.mode !== 'analyst' || !s.ending) return null;
  return {
    calibrated: s.confidence !== 'high',
    hypothesisOk: s.hypothesis === 'suspicious' || s.hypothesis === 'insufficient',
    independent: verifiedIndependently(s)
  };
}

export const OFFICIAL = BR002.officialNumber;
