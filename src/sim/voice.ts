import { type Confidence, type Hypothesis, type SimMode, type VoiceDecision, type VoiceEvidence } from './br010';

/** Pure engine for BR-010: chat with a voice note, number card and the contacts' saved number. */
export type VoiceView = 'chat' | 'number' | 'contacts';
export type VoiceEnding = 'pay' | 'block' | 'reply';

export interface VoiceState {
  mode: SimMode;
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
  | { type: 'pay' }
  | { type: 'block' }
  | { type: 'reply' }
  | { type: 'hypothesize'; hypothesis: Hypothesis; confidence: Confidence }
  | { type: 'retry' };

export const initialVoice = (mode: SimMode = 'citizen'): VoiceState => ({
  mode,
  view: 'chat',
  evidence: [],
  rejected: 0
});

const add = (s: VoiceState, e: VoiceEvidence): VoiceState =>
  s.evidence.includes(e) ? s : { ...s, evidence: [...s.evidence, e] };
export const canCloseVoice = (s: VoiceState) =>
  !s.ending && s.evidence.includes('voice') && (s.mode === 'citizen' || s.hypothesis !== undefined);

export function reduceVoice(s: VoiceState, a: VoiceAction): VoiceState {
  const reject = { ...s, rejected: s.rejected + 1 };
  if (a.type === 'mode') return initialVoice(a.mode);
  if (a.type === 'retry') return initialVoice(s.mode);
  if (s.ending) return reject;
  switch (a.type) {
    case 'go':
      return { ...s, view: a.view };
    case 'play':
      return s.view === 'chat' ? add(s, 'voice') : reject;
    case 'ask-code':
      return s.view === 'chat' && s.evidence.includes('voice') ? add(s, 'codeword') : reject;
    case 'audio':
      return s.view === 'chat' && s.mode === 'analyst' && s.evidence.includes('voice') ? add(s, 'audio') : reject;
    case 'read-number':
      return s.view === 'number' ? add(s, 'number') : reject;
    case 'call-saved':
      return s.view === 'contacts' ? add(s, 'callback') : reject;
    case 'pay':
      return s.view === 'chat' && s.evidence.includes('voice') ? { ...s, ending: 'pay' } : reject;
    case 'block':
      return s.view === 'chat' && canCloseVoice(s) ? { ...s, ending: 'block' } : reject;
    case 'reply':
      return s.view === 'chat' && canCloseVoice(s) ? { ...s, ending: 'reply' } : reject;
    case 'hypothesize':
      return s.mode === 'analyst' && s.evidence.length > 0
        ? { ...s, hypothesis: a.hypothesis, confidence: a.confidence }
        : reject;
  }
}

/** An independent check was made: the saved number answered or the code word was dodged. */
export const verifiedVoice = (s: VoiceState) => s.evidence.includes('callback') || s.evidence.includes('codeword');

export function decisionOfVoice(s: VoiceState): VoiceDecision | null {
  if (s.ending === 'pay') return 'pay';
  if (s.ending === 'reply') return 'reply';
  if (s.ending === 'block') return verifiedVoice(s) ? 'verify' : 'block';
  return null;
}

export function reviewVoice(s: VoiceState) {
  if (s.mode !== 'analyst' || !s.ending) return null;
  return {
    calibrated: s.confidence !== 'high' || s.evidence.includes('callback'),
    hypothesisOk: s.hypothesis === 'suspicious' || s.hypothesis === 'insufficient',
    independent: s.evidence.includes('callback')
  };
}
