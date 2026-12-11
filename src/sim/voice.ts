import {
  type Confidence,
  type Hypothesis,
  type SimMode,
  type VoiceDecision,
  type VoiceEvidence,
  type VoiceVariant
} from './br010';
import { baseScene, createSceneReducer, hypothesisReady, reviewScene } from './core';

/** Pure engine for BR-010: chat with a voice note, number card and the contacts' saved number. */
export type VoiceView = 'chat' | 'number' | 'contacts';
export type VoiceEnding = 'pay' | 'block' | 'reply';

export interface VoiceState {
  mode: SimMode;
  variant: VoiceVariant;
  view: VoiceView;
  evidence: VoiceEvidence[];
  hypothesis?: Hypothesis;
  confidence?: Confidence;
  ending?: VoiceEnding;
  rejected: number;
}

export type VoiceAction =
  | { type: 'mode'; mode: SimMode }
  | { type: 'go'; view: VoiceView }
  | { type: 'play' }
  | { type: 'ask-code' }
  | { type: 'audio' }
  | { type: 'read-number' }
  | { type: 'call-saved' }
  | { type: 'call-relative' }
  | { type: 'pay' }
  | { type: 'block' }
  | { type: 'reply' }
  | { type: 'hypothesize'; hypothesis: Hypothesis; confidence: Confidence }
  | { type: 'retry' };

export const initialVoice = (mode: SimMode = 'citizen', variant: VoiceVariant = 'fraud'): VoiceState => ({
  ...baseScene<VoiceView>(mode, variant, 'chat'),
  evidence: []
});

export const canCloseVoice = (s: VoiceState) => !s.ending && s.evidence.includes('voice') && hypothesisReady(s);

export const reduceVoice = createSceneReducer<VoiceView, VoiceEvidence, VoiceEnding, VoiceState, VoiceAction>({
  initial: initialVoice,
  rules: {
    play: { kind: 'inspect', view: 'chat', evidence: 'voice' },
    'ask-code': { kind: 'inspect', view: 'chat', evidence: 'codeword', requires: 'voice' },
    audio: { kind: 'inspect', view: 'chat', evidence: 'audio', requires: 'voice', analystOnly: true },
    'read-number': { kind: 'inspect', view: 'number', evidence: 'number' },
    'call-saved': { kind: 'inspect', view: 'contacts', evidence: 'callback' },
    'call-relative': { kind: 'inspect', view: 'contacts', evidence: 'relative' },
    pay: { kind: 'end', ending: 'pay', view: 'chat', requires: 'voice' },
    block: { kind: 'end', ending: 'block', view: 'chat', requires: 'voice', gated: true },
    reply: { kind: 'end', ending: 'reply', view: 'chat', requires: 'voice', gated: true }
  }
});

/**
 * An independent check settled the question. In the fraud scene the saved number answers (or the code word is
 * dodged); in the genuine scene the saved number rings out, so only the code word or another relative settles it.
 */
export const verifiedVoice = (s: VoiceState) =>
  s.variant === 'genuine'
    ? s.evidence.includes('relative') || s.evidence.includes('codeword')
    : s.evidence.includes('callback') || s.evidence.includes('codeword') || s.evidence.includes('relative');

export function decisionOfVoice(s: VoiceState): VoiceDecision | null {
  if (s.variant === 'genuine') {
    if (s.ending === 'pay') return verifiedVoice(s) ? 'help' : 'pay';
    if (s.ending === 'block') return 'block';
    if (s.ending === 'reply') return 'reply';
    return null;
  }
  if (s.ending === 'pay') return 'pay';
  if (s.ending === 'reply') return 'reply';
  if (s.ending === 'block') return verifiedVoice(s) ? 'verify' : 'block';
  return null;
}

export const reviewVoice = (s: VoiceState) =>
  reviewScene(
    s,
    s.variant === 'genuine'
      ? s.evidence.includes('relative')
      : s.evidence.includes('callback') || s.evidence.includes('relative')
  );
