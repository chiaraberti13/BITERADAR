import { BR001, type Confidence, type Decision, type Hypothesis, type Inspectable, type SimMode } from './br001';

/** Pure engine for BR-001: only actions allowed in the current state are applied; no I/O. */
export interface SimState {
  mode: SimMode;
  inspected: Inspectable[];
  hypothesis?: Hypothesis;
  confidence?: Confidence;
  decision?: Decision;
  rejected: number;
}

export type SimAction =
  | { type: 'mode'; mode: SimMode }
  | { type: 'inspect'; what: Inspectable }
  | { type: 'hypothesize'; hypothesis: Hypothesis; confidence: Confidence }
  | { type: 'decide'; decision: Decision }
  | { type: 'retry' };

export const initialSim = (mode: SimMode = 'citizen'): SimState => ({ mode, inspected: [], rejected: 0 });

export function canDecide(s: SimState) {
  if (s.decision) return false;
  return s.mode === 'citizen' || s.hypothesis !== undefined;
}

export function reduceSim(s: SimState, a: SimAction): SimState {
  const reject = { ...s, rejected: s.rejected + 1 };
  switch (a.type) {
    case 'mode':
      // Changing mode restarts the scenario: the two perspectives never mix evidence.
      return initialSim(a.mode);
    case 'inspect':
      if (s.decision || s.inspected.includes(a.what) || !(a.what in BR001.inspect)) return reject;
      return { ...s, inspected: [...s.inspected, a.what] };
    case 'hypothesize':
      if (s.mode !== 'analyst' || s.decision || s.inspected.length === 0) return reject;
      return { ...s, hypothesis: a.hypothesis, confidence: a.confidence };
    case 'decide':
      if (!canDecide(s) || !(a.decision in BR001.decisions)) return reject;
      return { ...s, decision: a.decision };
    case 'retry':
      return initialSim(s.mode);
  }
}

export interface AnalystReview {
  /** A single sender/link observation cannot justify high confidence or a verdict of certainty. */
  calibrated: boolean;
  /** The hypothesis stays a hypothesis: "suspicious" or "insufficient", never "proven". */
  hypothesisOk: boolean;
  inspectedBoth: boolean;
}

export function reviewAnalyst(s: SimState): AnalystReview | null {
  if (s.mode !== 'analyst' || !s.decision) return null;
  return {
    calibrated: s.confidence !== 'high',
    hypothesisOk: s.hypothesis === 'suspicious' || s.hypothesis === 'insufficient',
    inspectedBoth: s.inspected.length === 2
  };
}
