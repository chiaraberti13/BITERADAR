import {
  BR006,
  type Confidence,
  type Hypothesis,
  type QrDecision,
  type QrEvidence,
  type QrVariant,
  type SimMode
} from './br006';

/** Pure engine for BR-006: the user acts through the meter, the camera's QR reader and the official channels. */
export type QrView = 'meter' | 'scanner' | 'official';
export type QrEnding = 'open' | 'official' | 'report' | 'leave';

export interface QrState {
  mode: SimMode;
  variant: QrVariant;
  view: QrView;
  scanned: boolean;
  evidence: QrEvidence[];
  hypothesis?: Hypothesis;
  confidence?: Confidence;
  ending?: QrEnding;
  rejected: number;
}

export type QrAction =
  | { type: 'mode'; mode: SimMode }
  | { type: 'go'; view: QrView }
  | { type: 'touch-sticker' }
  | { type: 'read-sign' }
  | { type: 'scan' }
  | { type: 'lookup' }
  | { type: 'open-link' }
  | { type: 'cancel' }
  | { type: 'pay-official' }
  | { type: 'report' }
  | { type: 'leave' }
  | { type: 'hypothesize'; hypothesis: Hypothesis; confidence: Confidence }
  | { type: 'retry' };

export const initialQr = (mode: SimMode = 'citizen', variant: QrVariant = 'fraud'): QrState => ({
  mode,
  variant,
  view: 'meter',
  scanned: false,
  evidence: [],
  rejected: 0
});

const add = (s: QrState, e: QrEvidence): QrState =>
  s.evidence.includes(e) ? s : { ...s, evidence: [...s.evidence, e] };
export const canClose = (s: QrState) => !s.ending && (s.mode === 'citizen' || s.hypothesis !== undefined);

export function reduceQr(s: QrState, a: QrAction): QrState {
  const reject = { ...s, rejected: s.rejected + 1 };
  if (a.type === 'mode') return initialQr(a.mode, s.variant);
  // "Repeat" alternates the twin scene so the answer cannot be memorised.
  if (a.type === 'retry') return initialQr(s.mode, s.variant === 'fraud' ? 'genuine' : 'fraud');
  if (s.ending) return reject;
  switch (a.type) {
    case 'go':
      return { ...s, view: a.view, scanned: false };
    case 'touch-sticker':
      return s.view === 'meter' ? add(s, 'sticker') : reject;
    case 'read-sign':
      return s.view === 'meter' ? add(s, 'sign') : reject;
    case 'scan':
      return s.view === 'scanner' ? add({ ...s, scanned: true }, 'url') : reject;
    case 'lookup':
      return s.mode === 'analyst' && s.scanned ? add(s, 'age') : reject;
    case 'cancel':
      return s.scanned ? { ...s, scanned: false } : reject;
    case 'open-link':
      return s.scanned ? { ...s, scanned: false, ending: 'open' } : reject;
    case 'pay-official':
      return s.view === 'official' && canClose(s) ? { ...s, ending: 'official' } : reject;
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

/** The official rule or the physical overlay was observed: grounds for a usable report. */
export const observedScene = (s: QrState) => s.evidence.includes('sticker') || s.evidence.includes('sign');

export function decisionOfQr(s: QrState): QrDecision | null {
  if (s.variant === 'genuine') {
    if (s.ending === 'open') return 'proceed';
    if (s.ending === 'official') return 'official';
    if (s.ending === 'report') return 'report';
    if (s.ending === 'leave') return 'leave';
    return null;
  }
  if (s.ending === 'open') return 'open';
  if (s.ending === 'official') return 'official';
  if (s.ending === 'report') return observedScene(s) ? 'verify' : 'report';
  if (s.ending === 'leave') return 'leave';
  return null;
}

export function reviewQr(s: QrState) {
  if (s.mode !== 'analyst' || !s.ending) return null;
  return {
    calibrated: s.confidence !== 'high' || s.evidence.includes('age'),
    hypothesisOk:
      s.variant === 'genuine'
        ? s.hypothesis === 'legitimate' || s.hypothesis === 'insufficient'
        : s.hypothesis === 'suspicious' || s.hypothesis === 'insufficient',
    independent: s.evidence.includes('sign')
  };
}

export const OFFICIAL = BR006.officialHost;
