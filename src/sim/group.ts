import {
  type Confidence,
  type GroupDecision,
  type GroupEvidence,
  type GroupVariant,
  type Hypothesis,
  type SimMode
} from './br011';
import { baseScene, createSceneReducer, hypothesisReady, reviewScene } from './core';

/** Pure engine for BR-011: group chat, member card, link preview, saved number of the member, notice to the admin. */
export type GroupView = 'chat' | 'member' | 'contacts';
export type GroupEnding = 'open' | 'alert' | 'leave';

export interface GroupState {
  mode: SimMode;
  variant: GroupVariant;
  view: GroupView;
  previewed: boolean;
  evidence: GroupEvidence[];
  hypothesis?: Hypothesis;
  confidence?: Confidence;
  ending?: GroupEnding;
  rejected: number;
}

export type GroupAction =
  | { type: 'mode'; mode: SimMode }
  | { type: 'go'; view: GroupView }
  | { type: 'preview' }
  | { type: 'close-preview' }
  | { type: 'open-link' }
  | { type: 'read-member' }
  | { type: 'read-others' }
  | { type: 'activity' }
  | { type: 'call-saved' }
  | { type: 'alert' }
  | { type: 'leave' }
  | { type: 'hypothesize'; hypothesis: Hypothesis; confidence: Confidence }
  | { type: 'retry' };

export const initialGroup = (mode: SimMode = 'citizen', variant: GroupVariant = 'fraud'): GroupState => ({
  ...baseScene<GroupView>(mode, variant, 'chat'),
  evidence: [],
  previewed: false
});

export const canCloseGroup = (s: GroupState) => !s.ending && hypothesisReady(s);

export const reduceGroup = createSceneReducer<GroupView, GroupEvidence, GroupEnding, GroupState, GroupAction>({
  initial: initialGroup,
  onGo: (s) => ({ ...s, previewed: false }),
  rules: {
    'read-member': { kind: 'inspect', view: 'member', evidence: 'member' },
    activity: { kind: 'inspect', view: 'member', evidence: 'age', requires: 'member', analystOnly: true },
    'read-others': { kind: 'inspect', view: 'chat', evidence: 'others' },
    'call-saved': { kind: 'inspect', view: 'contacts', evidence: 'callback' },
    alert: { kind: 'end', ending: 'alert', view: 'chat', gated: true },
    leave: { kind: 'end', ending: 'leave', view: 'chat', gated: true }
  },
  // The link preview sheet is the one thing specific to this scene.
  extra: (s, a) => {
    switch (a.type) {
      case 'preview':
        return s.view === 'chat'
          ? { ...s, previewed: true, evidence: s.evidence.includes('link') ? s.evidence : [...s.evidence, 'link'] }
          : undefined;
      case 'close-preview':
        return s.previewed ? { ...s, previewed: false } : undefined;
      case 'open-link':
        return s.previewed ? { ...s, previewed: false, ending: 'open' } : undefined;
    }
    return undefined;
  }
});

export function decisionOfGroup(s: GroupState): GroupDecision | null {
  if (s.ending === 'open') return s.variant === 'genuine' ? 'vote' : 'follow';
  if (s.ending === 'leave') return 'leave';
  if (s.ending === 'alert') {
    if (s.variant === 'genuine') return 'report';
    return s.evidence.includes('callback') ? 'verify' : 'report';
  }
  return null;
}

export const reviewGroup = (s: GroupState) => reviewScene(s, s.evidence.includes('callback'));
