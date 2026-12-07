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
    expect(decisionOfSupport(run([{ type: 'go', view: 'dm' }, { type: 'send-code' }]))).toBe('code');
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
    const s = run([{ type: 'go', view: 'dm' }, { type: 'send-code' }, { type: 'go', view: 'feed' }]);
    expect(s.view).toBe('dm');
    expect(s.rejected).toBe(1);
  });
});
