import { describe, expect, it } from 'vitest';
import {
  canCloseVoice,
  decisionOfVoice,
  initialVoice,
  reduceVoice,
  reviewVoice,
  type VoiceAction,
  type VoiceState
} from './voice';

const run = (actions: VoiceAction[], mode: 'citizen' | 'analyst' = 'citizen'): VoiceState =>
  actions.reduce(reduceVoice, initialVoice(mode));

describe('BR-010 voice note engine', () => {
  it('nothing can be decided before listening to the note', () => {
    expect(run([{ type: 'pay' }]).ending).toBeUndefined();
    expect(run([{ type: 'block' }]).rejected).toBe(1);
  });

  it('paying is risky; replying in the same channel is incomplete', () => {
    expect(decisionOfVoice(run([{ type: 'play' }, { type: 'pay' }]))).toBe('pay');
    expect(decisionOfVoice(run([{ type: 'play' }, { type: 'reply' }]))).toBe('reply');
  });

  it('blocking is appropriate only after the call back or the code word', () => {
    expect(decisionOfVoice(run([{ type: 'play' }, { type: 'block' }]))).toBe('block');
    expect(decisionOfVoice(run([{ type: 'play' }, { type: 'ask-code' }, { type: 'block' }]))).toBe('verify');
    const called = run([
      { type: 'play' },
      { type: 'go', view: 'contacts' },
      { type: 'call-saved' },
      { type: 'go', view: 'chat' },
      { type: 'block' }
    ]);
    expect(decisionOfVoice(called)).toBe('verify');
  });

  it('analysts need a hypothesis; the audio analysis is analyst-only and not a callback', () => {
    expect(run([{ type: 'play' }, { type: 'audio' }]).evidence).toEqual(['voice']);
    let s = run([{ type: 'play' }, { type: 'audio' }, { type: 'ask-code' }], 'analyst');
    expect(canCloseVoice(s)).toBe(false);
    s = reduceVoice(s, { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'high' });
    s = reduceVoice(s, { type: 'block' });
    expect(reviewVoice(s)).toEqual({ calibrated: false, hypothesisOk: true, independent: false });
  });
});
