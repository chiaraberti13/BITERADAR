import { type Confidence, type Hypothesis, type SimMode, type SupportDecision, type SupportEvidence } from './br009';

/** Pure engine for BR-009: the user acts through the social feed, direct messages and the bank's official page. */
export type SupportView = 'feed' | 'dm' | 'site';
export type SupportEnding = 'code' | 'report' | 'ignore';

export interface SupportState {
  mode: SimMode;
  view: SupportView;
  evidence: SupportEvidence[];
  hypothesis?: Hypothesis;
  confidence?: Confidence;
  ending?: SupportEnding;
  rejected: number;
}

export type SupportAction =
  | { type: 'mode'; mode: SimMode }
  | { type: 'go'; view: SupportView }
  | { type: 'inspect-account' }
  | { type: 'age' }
  | { type: 'read-dm' }
  | { type: 'read-official' }
  | { type: 'send-code' }
  | { type: 'report' }
  | { type: 'ignore' }
  | { type: 'hypothesize'; hypothesis: Hypothesis; confidence: Confidence }
  | { type: 'retry' };

export const initialSupport = (mode: SimMode = 'citizen'): SupportState => ({
  mode,
  view: 'feed',
  evidence: [],
  rejected: 0
});

const add = (s: SupportState, e: SupportEvidence): SupportState =>
  s.evidence.includes(e) ? s : { ...s, evidence: [...s.evidence, e] };
export const canCloseSupport = (s: SupportState) => !s.ending && (s.mode === 'citizen' || s.hypothesis !== undefined);

export function reduceSupport(s: SupportState, a: SupportAction): SupportState {
  const reject = { ...s, rejected: s.rejected + 1 };
  if (a.type === 'mode') return initialSupport(a.mode);
  if (a.type === 'retry') return initialSupport(s.mode);
  if (s.ending) return reject;
  switch (a.type) {
    case 'go':
      return { ...s, view: a.view };
    case 'inspect-account':
      return s.view === 'feed' ? add(s, 'account') : reject;
    case 'age':
      return s.view === 'feed' && s.mode === 'analyst' && s.evidence.includes('account') ? add(s, 'age') : reject;
    case 'read-dm':
      return s.view === 'dm' ? add(s, 'dm') : reject;
    case 'read-official':
      return s.view === 'site' ? add(s, 'official') : reject;
    case 'send-code':
      return s.view === 'dm' ? { ...s, ending: 'code' } : reject;
    case 'report':
      return s.view === 'feed' && canCloseSupport(s) ? { ...s, ending: 'report' } : reject;
    case 'ignore':
      return s.view === 'feed' && canCloseSupport(s) ? { ...s, ending: 'ignore' } : reject;
    case 'hypothesize':
      return s.mode === 'analyst' && s.evidence.length > 0
        ? { ...s, hypothesis: a.hypothesis, confidence: a.confidence }
        : reject;
  }
}

/** The handle or the bank's own rule was compared: the report can say what was seen. */
export const observedSupport = (s: SupportState) => s.evidence.includes('account') || s.evidence.includes('official');

export function decisionOfSupport(s: SupportState): SupportDecision | null {
  if (s.ending === 'code') return 'code';
  if (s.ending === 'ignore') return 'ignore';
  if (s.ending === 'report') return s.evidence.includes('official') ? 'verify' : 'report';
  return null;
}

export function reviewSupport(s: SupportState) {
  if (s.mode !== 'analyst' || !s.ending) return null;
  return {
    calibrated: s.confidence !== 'high' || s.evidence.includes('official'),
    hypothesisOk: s.hypothesis === 'suspicious' || s.hypothesis === 'insufficient',
    independent: s.evidence.includes('official')
  };
}
