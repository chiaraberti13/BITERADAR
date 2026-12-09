import {
  BR007,
  type Confidence,
  type EmailQrDecision,
  type EmailQrEvidence,
  type EmailQrVariant,
  type Hypothesis,
  type SimMode
} from './br007';

/** Pure engine for BR-007: the user acts through the mail client, the work phone's QR reader and the IT intranet. */
export type EmailQrView = 'mail' | 'phone' | 'intranet';
export type EmailQrEnding = 'open' | 'official' | 'report' | 'delete';

export interface EmailQrState {
  mode: SimMode;
  variant: EmailQrVariant;
  view: EmailQrView;
  scanned: boolean;
  evidence: EmailQrEvidence[];
  hypothesis?: Hypothesis;
  confidence?: Confidence;
  ending?: EmailQrEnding;
  rejected: number;
}

export type EmailQrAction =
  | { type: 'mode'; mode: SimMode }
  | { type: 'go'; view: EmailQrView }
  | { type: 'inspect-sender' }
  | { type: 'inspect-qr' }
  | { type: 'scan' }
  | { type: 'lookup' }
  | { type: 'open-link' }
  | { type: 'cancel' }
  | { type: 'read-notice' }
  | { type: 'open-official' }
  | { type: 'report' }
  | { type: 'delete' }
  | { type: 'hypothesize'; hypothesis: Hypothesis; confidence: Confidence }
  | { type: 'retry' };

export const initialEmailQr = (mode: SimMode = 'citizen', variant: EmailQrVariant = 'fraud'): EmailQrState => ({
  mode,
  variant,
  view: 'mail',
  scanned: false,
  evidence: [],
  rejected: 0
});

const add = (s: EmailQrState, e: EmailQrEvidence): EmailQrState =>
  s.evidence.includes(e) ? s : { ...s, evidence: [...s.evidence, e] };
export const canCloseEmailQr = (s: EmailQrState) => !s.ending && (s.mode === 'citizen' || s.hypothesis !== undefined);

export function reduceEmailQr(s: EmailQrState, a: EmailQrAction): EmailQrState {
  const reject = { ...s, rejected: s.rejected + 1 };
  if (a.type === 'mode') return initialEmailQr(a.mode, s.variant);
  // "Repeat" alternates the twin scene so the answer cannot be memorised.
  if (a.type === 'retry') return initialEmailQr(s.mode, s.variant === 'fraud' ? 'genuine' : 'fraud');
  if (s.ending) return reject;
  switch (a.type) {
    case 'go':
      return { ...s, view: a.view, scanned: false };
    case 'inspect-sender':
      return s.view === 'mail' ? add(s, 'sender') : reject;
    case 'inspect-qr':
      return s.view === 'mail' ? add(s, 'qr') : reject;
    case 'scan':
      return s.view === 'phone' ? add({ ...s, scanned: true }, 'url') : reject;
    case 'lookup':
      return s.mode === 'analyst' && s.scanned ? add(s, 'age') : reject;
    case 'cancel':
      return s.scanned ? { ...s, scanned: false } : reject;
    case 'open-link':
      return s.scanned ? { ...s, scanned: false, ending: 'open' } : reject;
    case 'read-notice':
      return s.view === 'intranet' ? add(s, 'intranet') : reject;
    case 'open-official':
      return s.view === 'intranet' && canCloseEmailQr(s) ? { ...s, ending: 'official' } : reject;
    case 'report':
      return s.view === 'mail' && canCloseEmailQr(s) ? { ...s, ending: 'report' } : reject;
    case 'delete':
      return s.view === 'mail' && canCloseEmailQr(s) ? { ...s, ending: 'delete' } : reject;
    case 'hypothesize':
      return s.mode === 'analyst' && s.evidence.length > 0
        ? { ...s, hypothesis: a.hypothesis, confidence: a.confidence }
        : reject;
  }
}

/** The sender, the code or the company rule was observed: grounds for a usable report. */
export const observedMessage = (s: EmailQrState) =>
  s.evidence.includes('sender') || s.evidence.includes('qr') || s.evidence.includes('intranet');

export function decisionOfEmailQr(s: EmailQrState): EmailQrDecision | null {
  if (s.variant === 'genuine') {
    if (s.ending === 'open') return 'proceed';
    if (s.ending === 'official') return 'official';
    if (s.ending === 'report') return 'report';
    if (s.ending === 'delete') return 'delete';
    return null;
  }
  if (s.ending === 'open') return 'open';
  if (s.ending === 'official') return 'official';
  if (s.ending === 'report') return observedMessage(s) ? 'verify' : 'report';
  if (s.ending === 'delete') return 'delete';
  return null;
}

export function reviewEmailQr(s: EmailQrState) {
  if (s.mode !== 'analyst' || !s.ending) return null;
  return {
    calibrated: s.confidence !== 'high' || s.evidence.includes('age'),
    hypothesisOk:
      s.variant === 'genuine'
        ? s.hypothesis === 'legitimate' || s.hypothesis === 'insufficient'
        : s.hypothesis === 'suspicious' || s.hypothesis === 'insufficient',
    independent: s.evidence.includes('intranet')
  };
}

export const OFFICIAL_EMAIL_QR = BR007.officialHost;
