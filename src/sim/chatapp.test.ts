import { describe, expect, it } from 'vitest';
import { BR005 } from './br005';
import { decisionOfChat, initialChat, reduceChat, reviewChat, type ChatAction } from './chatapp';

const run = (a: ChatAction[], mode: 'citizen' | 'analyst' = 'citizen') => a.reduce(reduceChat, initialChat(mode));
const asked: ChatAction[] = [{ type: 'say', option: 'ok' }];

describe('BR-005 messaging engine', () => {
  it('uses synthetic data, distinct outcomes and bilingual text', () => {
    expect(new Set(Object.values(BR005.decisions).map((d) => d.tone))).toEqual(
      new Set(['risky', 'incomplete', 'appropriate'])
    );
    for (const l of Object.values(BR005.lines)) expect(l.it && l.en).toBeTruthy();
    for (const e of Object.values(BR005.inspect))
      expect(e.observation.it && e.observation.en && e.limit.it && e.limit.en).toBeTruthy();
  });
  it('starts with the unknown number and allows one reply that triggers the money request', () => {
    expect(initialChat().lines).toEqual(['m1']);
    expect(run(asked).lines).toEqual(['m1', 'y-ok', 'm2']);
    expect(run([{ type: 'say', option: 'call' }]).lines).toEqual(['m1', 'y-call', 'm3']);
    expect(reduceChat(run(asked), { type: 'say', option: 'call' }).rejected).toBe(1);
  });
  it('the bank screen exists only after the request; transferring is risky', () => {
    expect(reduceChat(initialChat(), { type: 'open-bank' }).rejected).toBe(1);
    const s = run([...asked, { type: 'open-bank' }]);
    expect(s.bank).toBe(true);
    expect(reduceChat(s, { type: 'close-bank' }).bank).toBe(false);
    const done = reduceChat(s, { type: 'transfer' });
    expect(decisionOfChat(done)).toBe('transfer');
    expect(reduceChat(done, { type: 'leave' }).rejected).toBe(1);
  });
  it('records card, contacts and the callback; calling is only possible from contacts', () => {
    expect(reduceChat(initialChat(), { type: 'call-saved' }).rejected).toBe(1);
    const s = run([{ type: 'go', view: 'info' }, { type: 'go', view: 'contacts' }, { type: 'call-saved' }]);
    expect(s.evidence).toEqual(['number', 'saved', 'callback']);
  });
  it('blocking is verified only after calling the saved number', () => {
    expect(decisionOfChat(run([{ type: 'report' }]))).toBe('report');
    expect(decisionOfChat(run([{ type: 'go', view: 'contacts' }, { type: 'call-saved' }, { type: 'report' }]))).toBe(
      'verify'
    );
    expect(decisionOfChat(run([{ type: 'leave' }]))).toBe('leave');
  });
  it('analyst: notes need the line, hypothesis gates safe endings but not the transfer', () => {
    expect(run([{ type: 'note', line: 'm2' }], 'analyst').rejected).toBe(1);
    expect(run([...asked, { type: 'note', line: 'm2' }], 'analyst').evidence).toEqual(['urgency']);
    expect(run([{ type: 'report' }], 'analyst').ending).toBeUndefined();
    expect(run([...asked, { type: 'open-bank' }, { type: 'transfer' }], 'analyst').ending).toBe('transfer');
    const s = run(
      [
        { type: 'go', view: 'contacts' },
        { type: 'call-saved' },
        { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'high' },
        { type: 'report' }
      ],
      'analyst'
    );
    expect(reviewChat(s)).toEqual({ calibrated: true, hypothesisOk: true, independent: true });
  });
  it('retry and mode change restart', () => {
    const s = run([{ type: 'leave' }]);
    expect(reduceChat(s, { type: 'retry' })).toEqual(initialChat('citizen', 'genuine'));
    expect(reduceChat(s, { type: 'mode', mode: 'analyst' })).toEqual(initialChat('analyst'));
  });
});

describe('BR-005 genuine twin', () => {
  const g = (a: ChatAction[], mode: 'citizen' | 'analyst' = 'citizen') =>
    a.reduce(reduceChat, initialChat(mode, 'genuine'));
  const ask: ChatAction[] = [{ type: 'say', option: 'ok' }];
  const bank: ChatAction[] = [{ type: 'open-bank' }, { type: 'transfer' }];
  it('paying is appropriate only after an independent check; calling the broken phone is inconclusive', () => {
    expect(decisionOfChat(g([...ask, ...bank]))).toBe('payblind');
    const viaSaved = g([
      ...ask,
      { type: 'go', view: 'contacts' },
      { type: 'call-saved' },
      { type: 'go', view: 'chat' },
      ...bank
    ]);
    expect(decisionOfChat(viaSaved)).toBe('payblind');
    const viaDad = g([
      ...ask,
      { type: 'go', view: 'contacts' },
      { type: 'call-relative' },
      { type: 'go', view: 'chat' },
      ...bank
    ]);
    expect(decisionOfChat(viaDad)).toBe('pay');
    expect(BR005.genuine.decisions.pay.tone).toBe('appropriate');
    expect(BR005.genuine.decisions.payblind.tone).toBe('incomplete');
  });
  it('blocking or leaving is incomplete even after verifying', () => {
    expect(decisionOfChat(g([{ type: 'report' }]))).toBe('report');
    expect(decisionOfChat(g([{ type: 'leave' }]))).toBe('leave');
  });
  it('in the scam, a call to the relative also verifies; analyst expects legitimate/insufficient in the genuine scene', () => {
    expect(decisionOfChat(run([{ type: 'go', view: 'contacts' }, { type: 'call-relative' }, { type: 'report' }]))).toBe(
      'verify'
    );
    const s = g(
      [
        ...ask,
        { type: 'go', view: 'contacts' },
        { type: 'call-relative' },
        { type: 'hypothesize', hypothesis: 'legitimate', confidence: 'high' },
        { type: 'go', view: 'chat' },
        ...bank
      ],
      'analyst'
    );
    expect(reviewChat(s)).toEqual({ calibrated: true, hypothesisOk: true, independent: true });
  });
});
