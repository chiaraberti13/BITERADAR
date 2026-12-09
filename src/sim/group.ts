import {
  type Confidence,
  type GroupDecision,
  type GroupEvidence,
  type GroupVariant,
  type Hypothesis,
  type SimMode
} from './br011';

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
  mode,
  variant,
  view: 'chat',
  previewed: false,
  evidence: [],
  rejected: 0
});

const add = (s: GroupState, e: GroupEvidence): GroupState =>
  s.evidence.includes(e) ? s : { ...s, evidence: [...s.evidence, e] };
export const canCloseGroup = (s: GroupState) => !s.ending && (s.mode === 'citizen' || s.hypothesis !== undefined);

export function reduceGroup(s: GroupState, a: GroupAction): GroupState {
  const reject = { ...s, rejected: s.rejected + 1 };
  if (a.type === 'mode') return initialGroup(a.mode, s.variant);
  // "Repeat" alternates the twin scene so the answer cannot be memorised.
  if (a.type === 'retry') return initialGroup(s.mode, s.variant === 'fraud' ? 'genuine' : 'fraud');
  if (s.ending) return reject;
  switch (a.type) {
    case 'go':
      return { ...s, view: a.view, previewed: false };
    case 'preview':
      return s.view === 'chat' ? add({ ...s, previewed: true }, 'link') : reject;
    case 'close-preview':
      return s.previewed ? { ...s, previewed: false } : reject;
    case 'open-link':
      return s.previewed ? { ...s, previewed: false, ending: 'open' } : reject;
    case 'read-member':
      return s.view === 'member' ? add(s, 'member') : reject;
    case 'activity':
      return s.view === 'member' && s.mode === 'analyst' && s.evidence.includes('member') ? add(s, 'age') : reject;
    case 'read-others':
      return s.view === 'chat' ? add(s, 'others') : reject;
    case 'call-saved':
      return s.view === 'contacts' ? add(s, 'callback') : reject;
    case 'alert':
      return s.view === 'chat' && canCloseGroup(s) ? { ...s, ending: 'alert' } : reject;
    case 'leave':
      return s.view === 'chat' && canCloseGroup(s) ? { ...s, ending: 'leave' } : reject;
    case 'hypothesize':
      return s.mode === 'analyst' && s.evidence.length > 0
        ? { ...s, hypothesis: a.hypothesis, confidence: a.confidence }
        : reject;
  }
}

export function decisionOfGroup(s: GroupState): GroupDecision | null {
  if (s.ending === 'open') return s.variant === 'genuine' ? 'vote' : 'follow';
  if (s.ending === 'leave') return 'leave';
  if (s.ending === 'alert') {
    if (s.variant === 'genuine') return 'report';
    return s.evidence.includes('callback') ? 'verify' : 'report';
  }
  return null;
}

export function reviewGroup(s: GroupState) {
  if (s.mode !== 'analyst' || !s.ending) return null;
  return {
    calibrated: s.confidence !== 'high' || s.evidence.includes('callback'),
    hypothesisOk:
      s.variant === 'genuine'
        ? s.hypothesis === 'legitimate' || s.hypothesis === 'insufficient'
        : s.hypothesis === 'suspicious' || s.hypothesis === 'insufficient',
    independent: s.evidence.includes('callback')
  };
}
