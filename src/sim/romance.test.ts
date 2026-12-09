import { describe, expect, it } from 'vitest';
import {
  canCloseRomance,
  decisionOfRomance,
  initialRomance,
  reduceRomance,
  reviewRomance,
  type RomanceAction,
  type RomanceState
} from './romance';

const run = (actions: RomanceAction[], mode: 'citizen' | 'analyst' = 'citizen'): RomanceState =>
  actions.reduce(reduceRomance, initialRomance(mode));
const days = (n: number): RomanceAction[] => Array.from({ length: n }, () => ({ type: 'next-day' }));

describe('BR-008 romance and investment engine', () => {
  it('cannot decide or open the platform before the proposal arrives', () => {
    expect(run([{ type: 'go', view: 'platform' }]).rejected).toBe(1);
    expect(canCloseRomance(run(days(1)))).toBe(false);
    expect(run([...days(1), { type: 'stop' }]).ending).toBeUndefined();
  });

  it('depositing on the platform is risky', () => {
    const s = run([...days(2), { type: 'go', view: 'platform' }, { type: 'deposit' }]);
    expect(decisionOfRomance(s)).toBe('invest');
  });

  it('stopping after an independent check is appropriate, without one it is incomplete', () => {
    const checked = run([
      ...days(2),
      { type: 'go', view: 'register' },
      { type: 'registry' },
      { type: 'go', view: 'chat' },
      { type: 'stop' }
    ]);
    expect(decisionOfRomance(checked)).toBe('verify');
    expect(decisionOfRomance(run([...days(2), { type: 'stop' }]))).toBe('stop');
    expect(decisionOfRomance(run([...days(2), { type: 'pause' }]))).toBe('pause');
  });

  it('analysts need a hypothesis, calibrated confidence and an independent source', () => {
    let s = run(
      [...days(2), { type: 'go', view: 'friend' }, { type: 'ask-friend' }, { type: 'go', view: 'chat' }],
      'analyst'
    );
    expect(canCloseRomance(s)).toBe(false);
    s = reduceRomance(s, { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'high' });
    s = reduceRomance(s, { type: 'stop' });
    expect(reviewRomance(s)).toEqual({ calibrated: false, hypothesisOk: true, independent: false });
  });

  it('the profile age is analyst-only and the ending locks the scene', () => {
    expect(run([{ type: 'go', view: 'profile' }, { type: 'age' }]).evidence).toEqual([]);
    const s = run([...days(2), { type: 'go', view: 'platform' }, { type: 'deposit' }, { type: 'go', view: 'chat' }]);
    expect(s.view).toBe('platform');
    expect(s.rejected).toBe(1);
  });

  it('the genuine twin: no deposit is possible; continuing after a check is appropriate, blindly or stopping is incomplete', () => {
    const genuine = (actions: RomanceAction[]) =>
      [{ type: 'retry' } as RomanceAction, ...actions].reduce(reduceRomance, initialRomance());
    expect(genuine([...days(2), { type: 'go', view: 'platform' }, { type: 'deposit' }]).ending).toBeUndefined();
    expect(genuine([...days(2), { type: 'go', view: 'register' }, { type: 'registry' }]).evidence).toEqual([]);
    const checked = genuine([...days(2), { type: 'video' }, { type: 'continue' }]);
    expect(decisionOfRomance(checked)).toBe('continue');
    expect(decisionOfRomance(genuine([...days(2), { type: 'continue' }]))).toBe('pause');
    expect(decisionOfRomance(genuine([...days(2), { type: 'stop' }]))).toBe('stop');
    expect(reduceRomance(genuine([]), { type: 'retry' }).variant).toBe('fraud');
  });

  it('in the fraud twin continuing after a video call that was dodged is not a safe closing', () => {
    const s = run([...days(2), { type: 'video' }, { type: 'continue' }]);
    expect(decisionOfRomance(s)).toBe('pause');
  });
});
