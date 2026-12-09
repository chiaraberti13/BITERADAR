import { describe, expect, it } from 'vitest';
import { BR002 } from './br002';
import { decisionOfCall, initialCall, reduceCall, reviewCall, type CallAction } from './call';

const run = (actions: CallAction[], mode: 'citizen' | 'analyst' = 'citizen') =>
  actions.reduce(reduceCall, initialCall(mode));
const hangUpAfterAsking: CallAction[] = [
  { type: 'answer' },
  { type: 'say', option: 'ask' },
  { type: 'say', option: 'hangup' }
];

describe('BR-002 vishing engine', () => {
  it('uses synthetic numbers, distinct outcomes and bilingual text', () => {
    expect(BR002.callerNumber + BR002.officialNumber).toMatch(/^\+00 555 0100\+00 555 0199$/);
    expect(new Set(Object.values(BR002.decisions).map((d) => d.tone))).toEqual(
      new Set(['risky', 'incomplete', 'appropriate'])
    );
    for (const l of Object.values(BR002.lines)) expect(l.it && l.en).toBeTruthy();
    for (const e of Object.values(BR002.inspect))
      expect(e.observation.it && e.observation.en && e.limit.it && e.limit.en).toBeTruthy();
  });
  it('ends risky when the code is read, and locks everything afterwards', () => {
    let s = run([{ type: 'answer' }, { type: 'say', option: 'code' }]);
    expect(decisionOfCall(s)).toBe('code');
    s = reduceCall(s, { type: 'say', option: 'hangup' });
    expect(s.rejected).toBe(1);
  });
  it('raises the pressure once when proof is requested', () => {
    const s = run([{ type: 'answer' }, { type: 'say', option: 'ask' }]);
    expect(s.lines).toEqual(['c1', 'y-ask', 'c2']);
    expect(reduceCall(s, { type: 'say', option: 'ask' }).rejected).toBe(1);
  });
  it('blocks the tools until the call is over', () => {
    expect(reduceCall(run([{ type: 'answer' }]), { type: 'go', screen: 'bank' }).rejected).toBe(1);
    expect(reduceCall(initialCall(), { type: 'go', screen: 'bank' }).rejected).toBe(1);
  });
  it('calling back the caller is risky, while the official number or the app counts as verification', () => {
    const afterCall = [...hangUpAfterAsking, { type: 'go', screen: 'log' } as const];
    expect(decisionOfCall(run([...afterCall, { type: 'recall' }]))).toBe('recall');
    expect(decisionOfCall(run([...afterCall, { type: 'report' }]))).toBe('report');
    const viaCard = run([
      ...hangUpAfterAsking,
      { type: 'go', screen: 'contacts' },
      { type: 'call-official' },
      { type: 'go', screen: 'log' },
      { type: 'report' }
    ]);
    expect(viaCard.evidence).toContain('callback');
    expect(decisionOfCall(viaCard)).toBe('verify');
    const viaApp = run([
      { type: 'decline' },
      { type: 'go', screen: 'bank' },
      { type: 'go', screen: 'home' },
      { type: 'dismiss' }
    ]);
    expect(decisionOfCall(viaApp)).toBe('verify');
    expect(decisionOfCall(run([{ type: 'decline' }, { type: 'dismiss' }]))).toBe('dismiss');
  });
  it('lets analysts note only what they heard, and requires a hypothesis before closing', () => {
    expect(reduceCall(run([{ type: 'answer' }]), { type: 'note', line: 'c1' }).rejected).toBe(1);
    expect(run([{ type: 'answer' }, { type: 'note', line: 'c1' }], 'analyst').evidence).toEqual(['otp']);
    expect(run([{ type: 'answer' }, { type: 'note', line: 'c2' }], 'analyst').rejected).toBe(1);
    let s = run([{ type: 'decline' }, { type: 'dismiss' }], 'analyst');
    expect(s.ending).toBeUndefined();
    s = run(
      [
        { type: 'answer' },
        { type: 'note', line: 'c1' },
        { type: 'caller-info' },
        { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'high' },
        { type: 'say', option: 'hangup' },
        { type: 'dismiss' }
      ],
      'analyst'
    );
    expect(reviewCall(s)).toEqual({ calibrated: false, hypothesisOk: true, independent: false });
  });
  it('restarts on retry or mode change', () => {
    const s = run([{ type: 'decline' }, { type: 'dismiss' }]);
    expect(reduceCall(s, { type: 'retry' })).toEqual(initialCall('citizen', 'genuine'));
    expect(reduceCall(s, { type: 'mode', mode: 'analyst' })).toEqual(initialCall('analyst'));
  });
});

describe('BR-002 genuine twin', () => {
  const g = (actions: CallAction[], mode: 'citizen' | 'analyst' = 'citizen') =>
    actions.reduce(reduceCall, initialCall(mode, 'genuine'));
  const toBank: CallAction[] = [{ type: 'answer' }, { type: 'say', option: 'hangup' }, { type: 'go', screen: 'bank' }];
  it('rejecting the pending transfer in the app after verifying is appropriate; only in the genuine scene', () => {
    expect(decisionOfCall(g([...toBank, { type: 'reject-transfer' }]))).toBe('reject');
    expect(reduceCall(initialCall('citizen', 'fraud'), { type: 'reject-transfer' }).rejected).toBe(1);
  });
  it('code is risky, recall/report/dismiss are incomplete even after verifying', () => {
    expect(decisionOfCall(g([{ type: 'answer' }, { type: 'say', option: 'code' }]))).toBe('code');
    expect(decisionOfCall(g([...toBank, { type: 'go', screen: 'log' }, { type: 'report' }]))).toBe('report');
    expect(decisionOfCall(g([...toBank, { type: 'go', screen: 'home' }, { type: 'dismiss' }]))).toBe('dismiss');
    expect(
      decisionOfCall(
        g([{ type: 'answer' }, { type: 'say', option: 'hangup' }, { type: 'go', screen: 'log' }, { type: 'recall' }])
      )
    ).toBe('recall');
  });
  it('analyst expects legitimate/insufficient in the genuine scene', () => {
    const s = g(
      [...toBank, { type: 'hypothesize', hypothesis: 'legitimate', confidence: 'high' }, { type: 'reject-transfer' }],
      'analyst'
    );
    expect(reviewCall(s)).toEqual({ calibrated: true, hypothesisOk: true, independent: true });
  });
});
