import {
  BR004,
  type Confidence,
  type Hypothesis,
  type MarketDecision,
  type MarketEvidence,
  type MarketLine,
  type MarketVariant,
  type SimMode
} from './br004';

/** Pure engine for BR-004: the user acts through the marketplace app's own tools; the outcome derives from what was done. */
export type MarketView = 'listing' | 'profile' | 'chat' | 'help' | 'reverse';
export type MarketEnding = 'offplatform' | 'link' | 'protected' | 'report' | 'leave';

export interface MarketState {
  mode: SimMode;
  variant: MarketVariant;
  view: MarketView;
  lines: MarketLine[];
  linkSheet: boolean;
  evidence: MarketEvidence[];
  hypothesis?: Hypothesis;
  confidence?: Confidence;
  ending?: MarketEnding;
  rejected: number;
}

export type MarketAction =
  | { type: 'mode'; mode: SimMode }
  | { type: 'go'; view: MarketView }
  | { type: 'price-info' }
  | { type: 'say'; option: 'agree' | 'ask-app' }
  | { type: 'preview-link' }
  | { type: 'close-sheet' }
  | { type: 'open-link' }
  | { type: 'note'; line: MarketLine }
  | { type: 'search-image' }
  | { type: 'checkout' }
  | { type: 'report' }
  | { type: 'leave' }
  | { type: 'hypothesize'; hypothesis: Hypothesis; confidence: Confidence }
  | { type: 'retry' };

export const initialMarket = (mode: SimMode = 'citizen', variant: MarketVariant = 'fraud'): MarketState => ({
  mode,
  variant,
  view: 'listing',
  lines: [],
  linkSheet: false,
  evidence: [],
  rejected: 0
});

const NOTE_OF: Partial<Record<MarketLine, MarketEvidence>> = { s1: 'offplatform', s2: 'pressure' };
const add = (s: MarketState, e: MarketEvidence): MarketState =>
  s.evidence.includes(e) ? s : { ...s, evidence: [...s.evidence, e] };
/** Analysts must state a hypothesis before the safe closings; the risky endings are never gated. */
export const canClose = (s: MarketState) => !s.ending && (s.mode === 'citizen' || s.hypothesis !== undefined);

export function reduceMarket(s: MarketState, a: MarketAction): MarketState {
  const reject = { ...s, rejected: s.rejected + 1 };
  if (a.type === 'mode') return initialMarket(a.mode, s.variant);
  // "Repeat" alternates the twin scene so the answer cannot be memorised.
  if (a.type === 'retry') return initialMarket(s.mode, s.variant === 'fraud' ? 'genuine' : 'fraud');
  if (s.ending) return reject;
  switch (a.type) {
    case 'go': {
      if (a.view === 'reverse' && s.mode !== 'analyst') return reject;
      const next: MarketState = { ...s, view: a.view, linkSheet: false };
      if (a.view === 'profile') return add(next, 'profile');
      if (a.view === 'help') return add(next, 'help');
      // The chat opens with the seller's first message.
      if (a.view === 'chat' && s.lines.length === 0) return { ...next, lines: ['s1'] };
      return next;
    }
    case 'price-info':
      return s.view === 'listing' ? add(s, 'price') : reject;
    case 'say':
      if (s.view !== 'chat' || s.lines.length === 0) return reject;
      if (a.option === 'agree') return { ...s, lines: [...s.lines, 'y-agree'], ending: 'offplatform' };
      return s.lines.includes('s2') ? reject : { ...s, lines: [...s.lines, 'y-app', 's2'] };
    case 'preview-link':
      return s.view === 'chat' && s.lines.includes('s2') ? { ...s, linkSheet: true } : reject;
    case 'close-sheet':
      return s.linkSheet ? { ...s, linkSheet: false } : reject;
    case 'open-link':
      return s.linkSheet ? { ...s, linkSheet: false, ending: 'link' } : reject;
    case 'note': {
      const ev = NOTE_OF[a.line];
      return s.mode === 'analyst' && ev && s.lines.includes(a.line) ? add(s, ev) : reject;
    }
    case 'search-image':
      return s.mode === 'analyst' && s.view === 'reverse' ? add(s, 'reverse') : reject;
    case 'checkout':
      return (s.view === 'listing' || s.view === 'chat') && canClose(s) ? { ...s, ending: 'protected' } : reject;
    case 'report':
      return (s.view === 'profile' || s.view === 'chat' || s.view === 'listing') && canClose(s)
        ? { ...s, ending: 'report' }
        : reject;
    case 'leave':
      return (s.view === 'chat' || s.view === 'listing') && canClose(s) ? { ...s, ending: 'leave' } : reject;
    case 'hypothesize':
      return s.mode === 'analyst' && s.evidence.length > 0
        ? { ...s, hypothesis: a.hypothesis, confidence: a.confidence }
        : reject;
  }
}

/** The platform's own rule was read: an official channel independent of the seller. */
export const checkedPlatformRule = (s: MarketState) => s.evidence.includes('help');

export function decisionOfMarket(s: MarketState): MarketDecision | null {
  const genuine = s.variant === 'genuine';
  switch (s.ending) {
    case 'offplatform':
      return genuine ? 'inperson' : 'offplatform';
    case 'link':
      return genuine ? 'officiallink' : 'link';
    case 'protected':
      return 'protected';
    case 'report':
      return !genuine && checkedPlatformRule(s) ? 'verify' : 'report';
    case 'leave':
      return 'leave';
    default:
      return null;
  }
}

export function reviewMarket(s: MarketState) {
  if (s.mode !== 'analyst' || !s.ending) return null;
  return {
    calibrated: s.confidence !== 'high' || (s.variant === 'genuine' && checkedPlatformRule(s)),
    hypothesisOk:
      s.variant === 'genuine'
        ? s.hypothesis === 'legitimate' || s.hypothesis === 'insufficient'
        : s.hypothesis === 'suspicious' || s.hypothesis === 'insufficient',
    independent: checkedPlatformRule(s)
  };
}

export const pricesOf = (variant: MarketVariant) => ({
  price: variant === 'genuine' ? BR004.genuine.price : BR004.price,
  average: BR004.averagePrice
});
