import { describe, expect, it } from 'vitest';
import { BR012, mailDecisionText } from './br012';
import { decisionOfMail, initialMail, reduceMail, reviewMail, type MailAction } from './mailsim';

const run = (a: MailAction[], mode: 'citizen' | 'analyst' = 'citizen', variant: 'fraud' | 'genuine' = 'fraud') =>
  a.reduce(reduceMail, initialMail(mode, variant));
const call: MailAction[] = [{ type: 'go', view: 'phone' }, { type: 'call' }, { type: 'go', view: 'message' }];

describe('BR-012 mail engine', () => {
  it('uses reserved domains, distinct outcomes and bilingual text', () => {
    for (const h of [
      BR012.supplierHost,
      BR012.fraud.senderAddress.split('@')[1],
      BR012.genuine.senderAddress.split('@')[1]
    ])
      expect(h).toMatch(/\.example$/);
    expect(BR012.fraud.senderAddress.split('@')[1]).not.toBe(BR012.supplierHost);
    expect(BR012.genuine.senderAddress.endsWith(BR012.supplierHost)).toBe(true);
    for (const v of ['fraud', 'genuine'] as const) {
      const sc = v === 'fraud' ? BR012.fraud : BR012.genuine;
      for (const e of Object.values(sc.inspect))
        expect(e.observation.it && e.observation.en && e.limit.it && e.limit.en).toBeTruthy();
    }
    expect(new Set(Object.values(BR012.fraud.decisions).map((d) => d.tone))).toEqual(
      new Set(['risky', 'incomplete', 'appropriate'])
    );
  });
  it('observations belong to the right tool', () => {
    expect(reduceMail(initialMail(), { type: 'read-auth' }).rejected).toBe(1);
    expect(reduceMail(initialMail(), { type: 'call' }).rejected).toBe(1);
    expect(
      run([{ type: 'inspect-sender' }, { type: 'inspect-link' }, { type: 'inspect-attachment' }]).evidence
    ).toEqual(['sender', 'link', 'attachment']);
  });
  it('fraud: paying, opening and replying are risky; verifying independently is appropriate', () => {
    for (const ending of ['pay', 'open', 'reply'] as const)
      expect(mailDecisionText('fraud', decisionOfMail(run([{ type: 'close', ending }]))!).tone).toBe('risky');
    const d = decisionOfMail(run([...call, { type: 'close', ending: 'hold' }]));
    expect(d).toBe('verify');
    expect(mailDecisionText('fraud', d!).tone).toBe('appropriate');
    expect(decisionOfMail(run([{ type: 'close', ending: 'hold' }]))).toBe('hold');
    expect(decisionOfMail(run([{ type: 'close', ending: 'delete' }]))).toBe('delete');
  });
  it('genuine: paying blind is a good outcome but not a good decision; paying after the call is appropriate', () => {
    const blind = decisionOfMail(run([{ type: 'close', ending: 'pay' }], 'citizen', 'genuine'));
    expect(blind).toBe('payblind');
    expect(mailDecisionText('genuine', blind!).tone).toBe('incomplete');
    const ok = decisionOfMail(run([...call, { type: 'close', ending: 'pay' }], 'citizen', 'genuine'));
    expect(mailDecisionText('genuine', ok!).tone).toBe('appropriate');
    expect(
      mailDecisionText('genuine', decisionOfMail(run([{ type: 'close', ending: 'report' }], 'citizen', 'genuine'))!)
        .tone
    ).toBe('incomplete');
  });
  it('retry alternates the variant; ending locks the scene', () => {
    const s = run([{ type: 'close', ending: 'delete' }]);
    expect(reduceMail(s, { type: 'inspect-sender' }).rejected).toBe(1);
    expect(reduceMail(s, { type: 'retry' }).variant).toBe('genuine');
  });
  it('analyst: domain age in headers, hypothesis gate, calibration and independent check', () => {
    expect(reduceMail(initialMail('analyst'), { type: 'lookup' }).rejected).toBe(1);
    expect(
      reduceMail(initialMail('analyst'), { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'low' }).rejected
    ).toBe(1);
    expect(reduceMail(initialMail('analyst'), { type: 'close', ending: 'hold' }).ending).toBeUndefined();
    const base: MailAction[] = [
      { type: 'inspect-sender' },
      { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'high' }
    ];
    const r = reviewMail(run([...base, { type: 'close', ending: 'report' }], 'analyst'))!;
    expect(r).toEqual({ calibrated: false, hypothesisOk: true, independent: false });
    const r2 = reviewMail(
      run(
        [...call.slice(0, 2), ...base, { type: 'go', view: 'message' }, { type: 'close', ending: 'report' }],
        'analyst'
      )
    )!;
    expect(r2.calibrated && r2.independent).toBe(true);
    const g = reviewMail(run([...base, { type: 'close', ending: 'hold' }], 'analyst', 'genuine'))!;
    expect(g.hypothesisOk).toBe(false);
  });
});
