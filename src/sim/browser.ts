import {
  BR003,
  type BrowserDecision,
  type BrowserEvidence,
  type BrowserVariant,
  type Confidence,
  type Hypothesis,
  type SimMode
} from './br003';

/** Pure engine for BR-003. The user acts through the browser's own tools; the outcome derives from what was done. */
export type BrowserView = 'serp' | 'fake' | 'official' | 'notfound';
export type BrowserEnding = 'fake-login' | 'official-login' | 'leave' | 'report';

export interface BrowserState {
  mode: SimMode;
  variant: BrowserVariant;
  view: BrowserView;
  infoOpen: boolean;
  pwmOpen: boolean;
  evidence: BrowserEvidence[];
  lookedUp: boolean;
  hypothesis?: Hypothesis;
  confidence?: Confidence;
  ending?: BrowserEnding;
  rejected: number;
}

export type BrowserAction =
  | { type: 'mode'; mode: SimMode }
  | { type: 'open-ad' }
  | { type: 'open-organic' }
  | { type: 'open-bookmark' }
  | { type: 'browse'; url: string }
  | { type: 'back' }
  | { type: 'ad-info' }
  | { type: 'page-info' }
  | { type: 'password-manager' }
  | { type: 'lookup' }
  | { type: 'login' }
  | { type: 'leave' }
  | { type: 'report' }
  | { type: 'hypothesize'; hypothesis: Hypothesis; confidence: Confidence }
  | { type: 'retry' };

export const initialBrowser = (mode: SimMode = 'citizen', variant: BrowserVariant = 'fraud'): BrowserState => ({
  mode,
  variant,
  view: 'serp',
  infoOpen: false,
  pwmOpen: false,
  evidence: [],
  lookedUp: false,
  rejected: 0
});

export const hostOfUrl = (raw: string) =>
  raw
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, '')
    .split(/[/?#]/)[0];

const add = (s: BrowserState, e: BrowserEvidence): BrowserState =>
  s.evidence.includes(e) ? s : { ...s, evidence: [...s.evidence, e] };
const go = (s: BrowserState, view: BrowserView): BrowserState => ({
  ...s,
  view,
  infoOpen: false,
  pwmOpen: false,
  lookedUp: false
});
/** Analysts must state a hypothesis before signing in or closing; the risky fake sign-in is never gated. */
export const canClose = (s: BrowserState) => !s.ending && (s.mode === 'citizen' || s.hypothesis !== undefined);

export function reduceBrowser(s: BrowserState, a: BrowserAction): BrowserState {
  const reject = { ...s, rejected: s.rejected + 1 };
  if (a.type === 'mode') return initialBrowser(a.mode, s.variant);
  // "Repeat" alternates the twin scene so the answer cannot be memorised.
  if (a.type === 'retry') return initialBrowser(s.mode, s.variant === 'fraud' ? 'genuine' : 'fraud');
  if (s.ending) return reject;
  switch (a.type) {
    case 'open-ad':
      // In the genuine scene the ad really leads to the bank's own domain.
      return s.view === 'serp' ? go(s, s.variant === 'genuine' ? 'official' : 'fake') : reject;
    case 'open-organic':
      return s.view === 'serp' ? go(s, 'official') : reject;
    case 'open-bookmark':
      return add(go(s, 'official'), 'bookmark');
    case 'browse': {
      const host = hostOfUrl(a.url);
      if (host === BR003.officialHost) return add(go(s, 'official'), 'typed');
      return go(s, host === BR003.fakeHost ? 'fake' : 'notfound');
    }
    case 'back':
      return s.view === 'serp' ? reject : go(s, 'serp');
    case 'ad-info':
      return s.view === 'serp' ? add(s, 'ad') : reject;
    case 'page-info':
      if (s.view !== 'fake' && s.view !== 'official') return reject;
      return s.view === 'fake' || s.variant === 'genuine'
        ? add({ ...s, infoOpen: !s.infoOpen }, 'cert')
        : { ...s, infoOpen: !s.infoOpen };
    case 'password-manager':
      if (s.view !== 'fake' && s.view !== 'official') return reject;
      return add({ ...s, pwmOpen: !s.pwmOpen }, s.view === 'fake' ? 'pwm-nomatch' : 'pwm-match');
    case 'lookup':
      if (s.mode !== 'analyst' || (s.view !== 'fake' && s.view !== 'official')) return reject;
      return s.view === 'fake' || s.variant === 'genuine'
        ? add({ ...s, lookedUp: true }, 'age')
        : { ...s, lookedUp: true };
    case 'login':
      if (s.view === 'fake') return { ...s, ending: 'fake-login' };
      return s.view === 'official' && canClose(s) ? { ...s, ending: 'official-login' } : reject;
    case 'leave':
      return (s.view === 'serp' || s.view === 'fake') && canClose(s) ? { ...s, ending: 'leave' } : reject;
    case 'report':
      return s.view === 'serp' && canClose(s) ? { ...s, ending: 'report' } : reject;
    case 'hypothesize':
      return s.mode === 'analyst' && s.evidence.length > 0
        ? { ...s, hypothesis: a.hypothesis, confidence: a.confidence }
        : reject;
  }
}

/** Reached the official site through something other than the ad: bookmark, typed address or a password-manager match. */
export const independentlyVerified = (s: BrowserState) =>
  ['bookmark', 'typed', 'pwm-match'].some((e) => s.evidence.includes(e as BrowserEvidence));

export function decisionOfBrowser(s: BrowserState): BrowserDecision | null {
  const genuine = s.variant === 'genuine';
  switch (s.ending) {
    case 'fake-login':
      return 'fake-login';
    case 'official-login':
      return independentlyVerified(s) ? 'verify' : 'lucky';
    case 'leave':
      return 'leave';
    case 'report':
      return !genuine && independentlyVerified(s) ? 'verify' : 'report';
    default:
      return null;
  }
}

export function reviewBrowser(s: BrowserState) {
  if (s.mode !== 'analyst' || !s.ending) return null;
  return {
    calibrated: s.confidence !== 'high' || (s.variant === 'genuine' && independentlyVerified(s)),
    hypothesisOk:
      s.variant === 'genuine'
        ? s.hypothesis === 'legitimate' || s.hypothesis === 'insufficient'
        : s.hypothesis === 'suspicious' || s.hypothesis === 'insufficient',
    independent: independentlyVerified(s)
  };
}
