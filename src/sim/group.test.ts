import { describe, expect, it } from 'vitest';
import {
  canCloseGroup,
  decisionOfGroup,
  initialGroup,
  reduceGroup,
  reviewGroup,
  type GroupAction,
  type GroupState
} from './group';

const run = (actions: GroupAction[], mode: 'citizen' | 'analyst' = 'citizen'): GroupState =>
  actions.reduce(reduceGroup, initialGroup(mode));

describe('BR-011 group chat engine', () => {
  it('entering the code on the previewed page is risky and needs the preview first', () => {
    expect(run([{ type: 'open-link' }]).ending).toBeUndefined();
    expect(decisionOfGroup(run([{ type: 'preview' }, { type: 'open-link' }]))).toBe('follow');
  });

  it('alerting the admin is appropriate only after calling the member back', () => {
    expect(decisionOfGroup(run([{ type: 'alert' }]))).toBe('report');
    const called = run([
      { type: 'go', view: 'contacts' },
      { type: 'call-saved' },
      { type: 'go', view: 'chat' },
      { type: 'alert' }
    ]);
    expect(decisionOfGroup(called)).toBe('verify');
    expect(decisionOfGroup(run([{ type: 'leave' }]))).toBe('leave');
  });

  it('the activity check is analyst-only and follows the member card', () => {
    expect(run([{ type: 'go', view: 'member' }, { type: 'read-member' }, { type: 'activity' }]).evidence).toEqual([
      'member'
    ]);
    const s = run(
      [{ type: 'go', view: 'member' }, { type: 'read-member' }, { type: 'activity' }, { type: 'go', view: 'chat' }],
      'analyst'
    );
    expect(s.evidence).toEqual(['member', 'age']);
    expect(canCloseGroup(s)).toBe(false);
    const end = reduceGroup(reduceGroup(s, { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'high' }), {
      type: 'alert'
    });
    expect(reviewGroup(end)).toEqual({ calibrated: false, hypothesisOk: true, independent: false });
  });

  it('the genuine twin: opening the previewed school link is appropriate, an unfounded alarm or leaving is incomplete', () => {
    const genuine = (actions: GroupAction[]) =>
      [{ type: 'retry' } as GroupAction, ...actions].reduce(reduceGroup, initialGroup());
    expect(decisionOfGroup(genuine([{ type: 'preview' }, { type: 'open-link' }]))).toBe('vote');
    expect(decisionOfGroup(genuine([{ type: 'alert' }]))).toBe('report');
    expect(decisionOfGroup(genuine([{ type: 'leave' }]))).toBe('leave');
    expect(reduceGroup(genuine([]), { type: 'retry' }).variant).toBe('fraud');
  });

  it('analysts in the genuine twin are expected to reach a legitimate or insufficient hypothesis', () => {
    let s = [
      { type: 'retry' },
      { type: 'mode', mode: 'analyst' },
      { type: 'go', view: 'member' },
      { type: 'read-member' },
      { type: 'go', view: 'chat' }
    ].reduce((acc, a) => reduceGroup(acc, a as GroupAction), initialGroup());
    s = reduceGroup(reduceGroup(s, { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'low' }), {
      type: 'alert'
    });
    expect(reviewGroup(s)).toEqual({ calibrated: true, hypothesisOk: false, independent: false });
  });
});
