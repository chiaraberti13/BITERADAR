import {
  BR001,
  phoneScene,
  type Confidence,
  type Decision,
  type Hypothesis,
  type Inspectable,
  type SimMode,
  type Variant
} from './br001';

/**
 * Pure engine for BR-001. The user acts through the phone's own tools (Messages, Mail, Browser and, for
 * analysts, a URL scanner); the outcome is derived from what was actually done, never picked from a list.
 * Only actions allowed in the current state are applied; nothing is sent, opened or stored.
 */
export type Screen = 'lock' | 'home' | 'messages' | 'mail' | 'browser' | 'scanner';
export type Ending = 'open' | 'reply' | 'report' | 'delete';
export type BrowserPage = 'blank' | 'tracking-form' | 'tracking-result' | 'tracking-none' | 'fake' | 'notfound';

export interface SimState {
  mode: SimMode;
  variant: Variant;
  screen: Screen;
  senderOpen: boolean;
  linkSheet: boolean;
  evidence: Inspectable[];
  page: BrowserPage;
  scanned: boolean;
  hypothesis?: Hypothesis;
  confidence?: Confidence;
  ending?: Ending;
  rejected: number;
}

export type SimAction =
  | { type: 'mode'; mode: SimMode }
  | { type: 'go'; screen: Screen }
  | { type: 'sender' }
  | { type: 'preview-link' }
  | { type: 'close-sheet' }
  | { type: 'open-link' }
  | { type: 'read-order' }
  | { type: 'browse'; url: string }
  | { type: 'track'; code: string }
  | { type: 'scan'; url: string }
  | { type: 'hypothesize'; hypothesis: Hypothesis; confidence: Confidence }
  | { type: 'reply' }
  | { type: 'report' }
  | { type: 'delete' }
  | { type: 'retry' };

export const initialSim = (mode: SimMode = 'citizen', variant: Variant = 'fraud'): SimState => ({
  mode,
  variant,
  screen: 'lock',
  senderOpen: false,
  linkSheet: false,
  evidence: [],
  page: 'blank',
  scanned: false,
  rejected: 0
});

/** Host of what the user typed: scheme, path and case are ignored. */
export const hostOf = (raw: string) =>
  raw
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, '')
    .split(/[/?#]/)[0];

/** Analysts must state a hypothesis (after gathering something) before closing the matter. */
export const canEnd = (s: SimState) => !s.ending && (s.mode === 'citizen' || s.hypothesis !== undefined);

const add = (s: SimState, e: Inspectable): SimState =>
  s.evidence.includes(e) ? s : { ...s, evidence: [...s.evidence, e] };

export function reduceSim(s: SimState, a: SimAction): SimState {
  const reject = { ...s, rejected: s.rejected + 1 };
  if (a.type === 'mode') return initialSim(a.mode, s.variant);
  // "Repeat" alternates the twin scene so the answer cannot be memorised.
  if (a.type === 'retry') return initialSim(s.mode, s.variant === 'fraud' ? 'genuine' : 'fraud');
  if (s.ending) return reject;
  switch (a.type) {
    case 'go':
      if (a.screen === 'scanner' && s.mode !== 'analyst') return reject;
      if (s.screen === 'lock' && a.screen !== 'messages') return reject;
      return { ...s, screen: a.screen, linkSheet: false, senderOpen: false };
    case 'sender':
      return s.screen === 'messages' ? add({ ...s, senderOpen: !s.senderOpen }, 'sender') : reject;
    case 'preview-link':
      return s.screen === 'messages' ? add({ ...s, linkSheet: true }, 'link') : reject;
    case 'close-sheet':
      return s.linkSheet ? { ...s, linkSheet: false } : reject;
    case 'open-link':
      return s.linkSheet
        ? {
            ...s,
            linkSheet: false,
            screen: 'browser',
            // The genuine link leads to the courier's own page, not to a fake form.
            page: s.variant === 'genuine' ? 'tracking-result' : 'fake',
            ending: 'open'
          }
        : reject;
    case 'read-order':
      return s.screen === 'mail' ? add(s, 'order') : reject;
    case 'browse': {
      if (s.screen !== 'browser') return reject;
      const host = hostOf(a.url);
      if (s.variant === 'fraud' && host === BR001.linkHost) return { ...s, page: 'fake', ending: 'open' };
      return { ...s, page: host === BR001.courier.host ? 'tracking-form' : 'notfound' };
    }
    case 'track':
      if (s.screen !== 'browser' || s.page === 'blank' || s.page === 'fake' || s.page === 'notfound') return reject;
      return a.code.trim().toUpperCase() === BR001.courier.code
        ? add({ ...s, page: 'tracking-result' }, 'tracking')
        : { ...s, page: 'tracking-none' };
    case 'scan':
      if (s.screen !== 'scanner' || s.mode !== 'analyst') return reject;
      return hostOf(a.url) === phoneScene(s.variant).linkHost
        ? add({ ...s, scanned: true }, 'scanner')
        : { ...s, scanned: false };
    case 'hypothesize':
      return s.mode === 'analyst' && s.evidence.length > 0
        ? { ...s, hypothesis: a.hypothesis, confidence: a.confidence }
        : reject;
    case 'reply':
    case 'report':
    case 'delete':
      return s.screen === 'messages' && canEnd(s) ? { ...s, ending: a.type } : reject;
  }
}

/** Outcome shown in the debrief, derived from what the user did. Closing after an independent check is appropriate. */
export function decisionOf(s: SimState): Decision | null {
  const verified = s.evidence.includes('tracking');
  if (s.variant === 'genuine') {
    if (s.ending === 'open' || s.ending === 'reply') return s.ending;
    // Closing the matter after checking the code on the courier's site is appropriate; blocking the real courier is not.
    if (s.ending === 'delete') return verified ? 'verify' : 'delete';
    if (s.ending === 'report') return 'report';
    return null;
  }
  switch (s.ending) {
    case 'open':
      return 'open';
    case 'reply':
      return 'reply';
    case 'report':
      return verified ? 'verify' : 'report';
    case 'delete':
      return verified ? 'verify' : 'delete';
    default:
      return null;
  }
}

export interface AnalystReview {
  /** A few observations cannot justify high confidence. */
  calibrated: boolean;
  /** The hypothesis stays a hypothesis: "suspicious" or "insufficient", never "proven". */
  hypothesisOk: boolean;
  /** The check came from a channel independent of the message. */
  independent: boolean;
}

export function reviewAnalyst(s: SimState): AnalystReview | null {
  if (s.mode !== 'analyst' || !s.ending) return null;
  return {
    calibrated: s.confidence !== 'high' || (s.variant === 'genuine' && s.evidence.includes('tracking')),
    hypothesisOk:
      s.variant === 'genuine'
        ? s.hypothesis === 'legitimate' || s.hypothesis === 'insufficient'
        : s.hypothesis === 'suspicious' || s.hypothesis === 'insufficient',
    independent: s.evidence.includes('tracking')
  };
}
