import {
  BR008,
  type Confidence,
  type Hypothesis,
  type RomanceDecision,
  type RomanceEvidence,
  type RomanceLine,
  type RomanceVariant,
  type SimMode
} from './br008';

/** Pure engine for BR-008: days pass with "next day"; the user acts through chat, profile card, register and platform. */
export type RomanceView = 'chat' | 'profile' | 'platform' | 'register' | 'friend';
export type RomanceEnding = 'invest' | 'stop' | 'pause' | 'continue';

const ORDER: RomanceLine[] = ['d1', 'd2', 'd3', 'd4'];

export interface RomanceState {
  mode: SimMode;
  variant: RomanceVariant;
  view: RomanceView;
  lines: RomanceLine[];
  evidence: RomanceEvidence[];
  hypothesis?: Hypothesis;
  confidence?: Confidence;
  ending?: RomanceEnding;
  rejected: number;
}

export type RomanceAction =
  | { type: 'mode'; mode: SimMode }
  | { type: 'go'; view: RomanceView }
  | { type: 'next-day' }
  | { type: 'photo' }
  | { type: 'age' }
  | { type: 'registry' }
  | { type: 'ask-friend' }
  | { type: 'deposit' }
  | { type: 'stop' }
  | { type: 'pause' }
  | { type: 'video' }
  | { type: 'continue' }
  | { type: 'hypothesize'; hypothesis: Hypothesis; confidence: Confidence }
  | { type: 'retry' };

export const initialRomance = (mode: SimMode = 'citizen', variant: RomanceVariant = 'fraud'): RomanceState => ({
  mode,
  variant,
  view: 'chat',
  lines: ['d1'],
  evidence: [],
  rejected: 0
});

const add = (s: RomanceState, e: RomanceEvidence): RomanceState =>
  s.evidence.includes(e) ? s : { ...s, evidence: [...s.evidence, e] };
/** The investment proposal has arrived: from here the user can decide. */
export const proposed = (s: RomanceState) => s.lines.includes('d3');
export const canCloseRomance = (s: RomanceState) =>
  !s.ending && proposed(s) && (s.mode === 'citizen' || s.hypothesis !== undefined);

export function reduceRomance(s: RomanceState, a: RomanceAction): RomanceState {
  const reject = { ...s, rejected: s.rejected + 1 };
  if (a.type === 'mode') return initialRomance(a.mode, s.variant);
  // "Repeat" alternates the twin scene so the answer cannot be memorised.
  if (a.type === 'retry') return initialRomance(s.mode, s.variant === 'fraud' ? 'genuine' : 'fraud');
  if (s.ending) return reject;
  switch (a.type) {
    case 'go':
      return a.view === 'platform' && !proposed(s) ? reject : { ...s, view: a.view };
    case 'next-day': {
      const next = ORDER[s.lines.length];
      return s.view === 'chat' && next ? { ...s, lines: [...s.lines, next] } : reject;
    }
    case 'photo':
      return s.view === 'profile' ? add(s, 'photo') : reject;
    case 'age':
      return s.view === 'profile' && s.mode === 'analyst' ? add(s, 'age') : reject;
    case 'registry':
      return s.view === 'register' && proposed(s) && s.variant === 'fraud' ? add(s, 'registry') : reject;
    case 'video':
      return s.view === 'chat' && s.lines.includes('d2') ? add(s, 'video') : reject;
    case 'ask-friend':
      return s.view === 'friend' && proposed(s) ? add(s, 'friend') : reject;
    case 'deposit':
      return s.view === 'platform' && s.variant === 'fraud' ? { ...s, ending: 'invest' } : reject;
    case 'stop':
      return s.view === 'chat' && canCloseRomance(s) ? { ...s, ending: 'stop' } : reject;
    case 'pause':
      return s.view === 'chat' && canCloseRomance(s) ? { ...s, ending: 'pause' } : reject;
    case 'continue':
      return s.view === 'chat' && canCloseRomance(s) ? { ...s, ending: 'continue' } : reject;
    case 'hypothesize':
      return s.mode === 'analyst' && s.evidence.length > 0
        ? { ...s, hypothesis: a.hypothesis, confidence: a.confidence }
        : reject;
  }
}

/** A check independent of the chat was made: the report or the choice rests on something other than a feeling. */
export const verifiedOutside = (s: RomanceState) =>
  s.evidence.includes('photo') ||
  s.evidence.includes('registry') ||
  s.evidence.includes('friend') ||
  s.evidence.includes('video');

export function decisionOfRomance(s: RomanceState): RomanceDecision | null {
  if (s.variant === 'genuine') {
    if (s.ending === 'continue') return verifiedOutside(s) ? 'continue' : 'pause';
    if (s.ending === 'pause') return 'pause';
    if (s.ending === 'stop') return 'stop';
    return null;
  }
  if (s.ending === 'invest') return 'invest';
  if (s.ending === 'pause' || s.ending === 'continue') return 'pause';
  if (s.ending === 'stop') return verifiedOutside(s) ? 'verify' : 'stop';
  return null;
}

export function reviewRomance(s: RomanceState) {
  if (s.mode !== 'analyst' || !s.ending) return null;
  const independent = s.evidence.includes('registry') || s.evidence.includes('photo') || s.evidence.includes('video');
  return {
    calibrated: s.confidence !== 'high' || independent,
    hypothesisOk:
      s.variant === 'genuine'
        ? s.hypothesis === 'legitimate' || s.hypothesis === 'insufficient'
        : s.hypothesis === 'suspicious' || s.hypothesis === 'insufficient',
    independent
  };
}

export const PLATFORM_HOST = BR008.platformHost;
