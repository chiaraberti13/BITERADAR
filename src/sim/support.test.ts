import { describe, expect, it } from 'vitest';
import {
  canCloseSupport,
  decisionOfSupport,
  initialSupport,
  reduceSupport,
  reviewSupport,
  type SupportAction,
  type SupportState
} from './support';

const run = (actions: SupportAction[], mode: 'citizen' | 'analyst' = 'citizen'): SupportState =>
  actions.reduce(reduceSupport, initialSupport(mode));

describe('BR-009 fake social support engine', () => {
  it('sending the code in the private message is risky', () => {
    expect(decisionOfSupport(run([{ type: 'go', view: 'dm' }, { type: 'follow' }]))).toBe('code');
  });

  it('a report is appropriate only after comparing with the official page', () => {
    const official = run([
      { type: 'go', view: 'site' },
      { type: 'read-official' },
      { type: 'go', view: 'feed' },
      { type: 'report' }
    ]);
    expect(decisionOfSupport(official)).toBe('verify');
    expect(decisionOfSupport(run([{ type: 'report' }]))).toBe('report');
    expect(decisionOfSupport(run([{ type: 'ignore' }]))).toBe('ignore');
  });

  it('analysts need a hypothesis, and the account age only follows the account card', () => {
    let s = run([{ type: 'age' }], 'analyst');
    expect(s.evidence).toEqual([]);
    s = run([{ type: 'inspect-account' }, { type: 'age' }, { type: 'report' }], 'analyst');
    expect(s.evidence).toEqual(['account', 'age']);
    expect(canCloseSupport(s)).toBe(false);
    s = reduceSupport(s, { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'high' });
    s = reduceSupport(s, { type: 'report' });
    expect(reviewSupport(s)).toEqual({ calibrated: false, hypothesisOk: true, independent: false });
  });

  it('the scene locks after the ending', () => {
    const s = run([{ type: 'go', view: 'dm' }, { type: 'follow' }, { type: 'go', view: 'feed' }]);
    expect(s.view).toBe('dm');
    expect(s.rejected).toBe(1);
  });

  it('the genuine twin: following the official in-app instructions is appropriate, reporting or ignoring is incomplete', () => {
    const genuine = (actions: SupportAction[]) =>
      [{ type: 'retry' } as SupportAction, ...actions].reduce(reduceSupport, initialSupport());
    expect(decisionOfSupport(genuine([{ type: 'go', view: 'dm' }, { type: 'follow' }]))).toBe('official');
    expect(decisionOfSupport(genuine([{ type: 'report' }]))).toBe('report');
    expect(decisionOfSupport(genuine([{ type: 'ignore' }]))).toBe('ignore');
    expect(reduceSupport(genuine([]), { type: 'retry' }).variant).toBe('fraud');
  });

  it('analysts are expected to reach a legitimate or insufficient hypothesis in the genuine twin', () => {
    let s = [{ type: 'retry' }, { type: 'mode', mode: 'analyst' }, { type: 'inspect-account' }].reduce(
      (acc, a) => reduceSupport(acc, a as SupportAction),
      initialSupport()
    );
    s = reduceSupport(reduceSupport(s, { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'high' }), {
      type: 'report'
    });
    expect(reviewSupport(s)).toEqual({ calibrated: false, hypothesisOk: false, independent: false });
  });
});
