import {
  BR012,
  type Confidence,
  type Hypothesis,
  type MailDecision,
  type MailEvidence,
  type MailVariant,
  type SimMode
} from './br012';

/** Pure engine for BR-012: the user acts through the mail client, the address book (phone) and the archive. */
export type MailView = 'message' | 'headers' | 'archive' | 'phone';
export type MailEnding = 'pay' | 'open' | 'reply' | 'hold' | 'report' | 'delete';

export interface MailState {
  mode: SimMode;
  variant: MailVariant;
  view: MailView;
  evidence: MailEvidence[];
  hypothesis?: Hypothesis;
  confidence?: Confidence;
  ending?: MailEnding;
  rejected: number;
}

export type MailAction =
  | { type: 'mode'; mode: SimMode }
  | { type: 'go'; view: MailView }
  | { type: 'inspect-sender' }
  | { type: 'inspect-link' }
  | { type: 'inspect-attachment' }
  | { type: 'read-auth' }
  | { type: 'lookup' }
  | { type: 'read-archive' }
  | { type: 'call' }
  | { type: 'close'; ending: MailEnding }
  | { type: 'hypothesize'; hypothesis: Hypothesis; confidence: Confidence }
  | { type: 'retry' };

export const initialMail = (mode: SimMode = 'citizen', variant: MailVariant = 'fraud'): MailState => ({
  mode,
  variant,
  view: 'message',
  evidence: [],
  rejected: 0
});

const add = (s: MailState, e: MailEvidence): MailState =>
  s.evidence.includes(e) ? s : { ...s, evidence: [...s.evidence, e] };
export const canCloseMail = (s: MailState) => !s.ending && (s.mode === 'citizen' || s.hypothesis !== undefined);
/** A check made with sources the sender does not control: the archive or the saved phone number. */
export const verifiedIndependently = (s: MailState) => s.evidence.includes('archive') || s.evidence.includes('call');

export function reduceMail(s: MailState, a: MailAction): MailState {
  const reject = { ...s, rejected: s.rejected + 1 };
  if (a.type === 'mode') return initialMail(a.mode, s.variant);
  // "Repeat" alternates the twin scene so the answer cannot be memorised.
  if (a.type === 'retry') return initialMail(s.mode, s.variant === 'fraud' ? 'genuine' : 'fraud');
  if (s.ending) return reject;
  switch (a.type) {
    case 'go':
      return { ...s, view: a.view };
    case 'inspect-sender':
      return s.view === 'message' ? add(s, 'sender') : reject;
    case 'inspect-link':
      return s.view === 'message' ? add(s, 'link') : reject;
    case 'inspect-attachment':
      return s.view === 'message' ? add(s, 'attachment') : reject;
    case 'read-auth':
      return s.view === 'headers' ? add(s, 'auth') : reject;
    case 'lookup':
      return s.mode === 'analyst' && s.view === 'headers' ? add(s, 'age') : reject;
    case 'read-archive':
      return s.view === 'archive' ? add(s, 'archive') : reject;
    case 'call':
      return s.view === 'phone' ? add(s, 'call') : reject;
    case 'close':
      return s.view === 'message' && canCloseMail(s) ? { ...s, ending: a.ending } : reject;
    case 'hypothesize':
      return s.mode === 'analyst' && s.evidence.length > 0
        ? { ...s, hypothesis: a.hypothesis, confidence: a.confidence }
        : reject;
  }
}

export function decisionOfMail(s: MailState): MailDecision | null {
  if (!s.ending) return null;
  const independent = verifiedIndependently(s);
  switch (s.ending) {
    case 'pay':
      return s.variant === 'genuine' && !independent ? 'payblind' : 'pay';
    case 'hold':
    case 'report':
      return independent ? 'verify' : s.ending;
    default:
      return s.ending;
  }
}

export function reviewMail(s: MailState) {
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

export const SUPPLIER_HOST = BR012.supplierHost;
