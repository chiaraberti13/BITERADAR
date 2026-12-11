import {
  type Confidence,
  type Hypothesis,
  type SimMode,
  type SupportDecision,
  type SupportEvidence,
  type SupportVariant
} from './br009';
import { baseScene, createSceneReducer, hypothesisReady, reviewScene } from './core';

/** Pure engine for BR-009: the user acts through the social feed, direct messages and the bank's official page. */
export type SupportView = 'feed' | 'dm' | 'site';
export type SupportEnding = 'follow' | 'report' | 'ignore';

export interface SupportState {
  mode: SimMode;
  variant: SupportVariant;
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
  | { type: 'follow' }
  | { type: 'report' }
  | { type: 'ignore' }
  | { type: 'hypothesize'; hypothesis: Hypothesis; confidence: Confidence }
  | { type: 'retry' };

export const initialSupport = (mode: SimMode = 'citizen', variant: SupportVariant = 'fraud'): SupportState => ({
  ...baseScene<SupportView>(mode, variant, 'feed'),
  evidence: []
});

export const canCloseSupport = (s: SupportState) => !s.ending && hypothesisReady(s);

export const reduceSupport = createSceneReducer<
  SupportView,
  SupportEvidence,
  SupportEnding,
  SupportState,
  SupportAction
>({
  initial: initialSupport,
  rules: {
    'inspect-account': { kind: 'inspect', view: 'feed', evidence: 'account' },
    age: { kind: 'inspect', view: 'feed', evidence: 'age', requires: 'account', analystOnly: true },
    'read-dm': { kind: 'inspect', view: 'dm', evidence: 'dm' },
    'read-official': { kind: 'inspect', view: 'site', evidence: 'official' },
    follow: { kind: 'end', ending: 'follow', view: 'dm' },
    report: { kind: 'end', ending: 'report', view: 'feed', gated: true },
    ignore: { kind: 'end', ending: 'ignore', view: 'feed', gated: true }
  }
});

/** The handle or the bank's own rule was compared: the report can say what was seen. */
export const observedSupport = (s: SupportState) => s.evidence.includes('account') || s.evidence.includes('official');

export function decisionOfSupport(s: SupportState): SupportDecision | null {
  if (s.ending === 'follow') return s.variant === 'genuine' ? 'official' : 'code';
  if (s.ending === 'ignore') return 'ignore';
  if (s.ending === 'report') {
    if (s.variant === 'genuine') return 'report';
    return s.evidence.includes('official') ? 'verify' : 'report';
  }
  return null;
}

export const reviewSupport = (s: SupportState) => reviewScene(s, s.evidence.includes('official'));
