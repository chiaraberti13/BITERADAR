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
    expect(run([{ type: 'enter-code' }]).ending).toBeUndefined();
    expect(decisionOfGroup(run([{ type: 'preview' }, { type: 'enter-code' }]))).toBe('follow');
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
});
