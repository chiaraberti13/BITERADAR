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

  it('the twin scene alternates on retry and keeps its variant when the perspective changes', () => {
    const fraud = initialVoice();
    expect(fraud.variant).toBe('fraud');
    const genuine = reduceVoice(fraud, { type: 'retry' });
    expect(genuine.variant).toBe('genuine');
    expect(reduceVoice(genuine, { type: 'mode', mode: 'analyst' }).variant).toBe('genuine');
    expect(reduceVoice(genuine, { type: 'retry' }).variant).toBe('fraud');
  });

  it('in the genuine scene the saved number does not verify; another relative or the code word does', () => {
    const base: VoiceAction[] = [{ type: 'retry' }, { type: 'play' }];
    const lucky = base.reduce(reduceVoice, initialVoice());
    expect(decisionOfVoice(reduceVoice(lucky, { type: 'pay' }))).toBe('pay');
    const called = [
      ...base,
      { type: 'go', view: 'contacts' },
      { type: 'call-saved' },
      { type: 'go', view: 'chat' },
      { type: 'pay' }
    ] as VoiceAction[];
    expect(decisionOfVoice(called.reduce(reduceVoice, initialVoice()))).toBe('pay');
    const father = [
      ...base,
      { type: 'go', view: 'contacts' },
      { type: 'call-relative' },
      { type: 'go', view: 'chat' },
      { type: 'pay' }
    ] as VoiceAction[];
    expect(decisionOfVoice(father.reduce(reduceVoice, initialVoice()))).toBe('help');
    expect(decisionOfVoice(reduceVoice(lucky, { type: 'block' }))).toBe('block');
  });

  it('analysts are judged against the scene: suspicion without evidence is miscalibrated in the genuine twin', () => {
    let s = [{ type: 'retry' }, { type: 'mode', mode: 'analyst' }, { type: 'play' }, { type: 'ask-code' }].reduce(
      (acc, a) => reduceVoice(acc, a as VoiceAction),
      initialVoice()
    );
    s = reduceVoice(s, { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'high' });
    s = reduceVoice(s, { type: 'block' });
    expect(reviewVoice(s)).toEqual({ calibrated: false, hypothesisOk: false, independent: false });
  });
});
