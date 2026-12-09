import { describe, expect, it } from 'vitest';
import { BR007 } from './br007';
import { decisionOfEmailQr, initialEmailQr, reduceEmailQr, reviewEmailQr, type EmailQrAction } from './emailqr';

const run = (a: EmailQrAction[], mode: 'citizen' | 'analyst' = 'citizen') =>
  a.reduce(reduceEmailQr, initialEmailQr(mode));
const scan: EmailQrAction[] = [{ type: 'go', view: 'phone' }, { type: 'scan' }];

describe('BR-007 QR-in-email engine', () => {
  it('uses reserved domains, distinct outcomes and bilingual text', () => {
    for (const h of [BR007.officialHost, BR007.qrHost, BR007.senderAddress]) expect(h).toMatch(/\.example$/);
    expect(BR007.senderAddress.split('@')[1]).not.toBe(BR007.officialHost);
    expect(new Set(Object.values(BR007.decisions).map((d) => d.tone))).toEqual(
      new Set(['risky', 'incomplete', 'appropriate'])
    );
    for (const e of Object.values(BR007.inspect))
      expect(e.observation.it && e.observation.en && e.limit.it && e.limit.en).toBeTruthy();
  });
  it('observations belong to the right tool', () => {
    expect(reduceEmailQr(run([{ type: 'go', view: 'phone' }]), { type: 'inspect-sender' }).rejected).toBe(1);
    expect(run([{ type: 'inspect-sender' }, { type: 'inspect-qr' }]).evidence).toEqual(['sender', 'qr']);
    expect(reduceEmailQr(initialEmailQr(), { type: 'scan' }).rejected).toBe(1);
    expect(reduceEmailQr(initialEmailQr(), { type: 'read-notice' }).rejected).toBe(1);
  });
  it('scanning only previews the address; opening it is risky, cancelling is not', () => {
    const s = run(scan);
    expect(s.scanned).toBe(true);
    expect(reduceEmailQr(s, { type: 'cancel' }).scanned).toBe(false);
    expect(reduceEmailQr(initialEmailQr(), { type: 'open-link' }).rejected).toBe(1);
    expect(decisionOfEmailQr(reduceEmailQr(s, { type: 'open-link' }))).toBe('open');
  });
  it('the official channel is appropriate; a report is usable only after observing; deleting is incomplete', () => {
    expect(decisionOfEmailQr(run([{ type: 'go', view: 'intranet' }, { type: 'open-official' }]))).toBe('official');
    expect(decisionOfEmailQr(run([{ type: 'report' }]))).toBe('report');
    expect(decisionOfEmailQr(run([{ type: 'inspect-sender' }, { type: 'report' }]))).toBe('verify');
    expect(decisionOfEmailQr(run([{ type: 'delete' }]))).toBe('delete');
    expect(reduceEmailQr(run([{ type: 'go', view: 'phone' }]), { type: 'report' }).rejected).toBe(1);
  });
  it('analyst: domain age only after a scan, hypothesis gate, calibration and independent check', () => {
    expect(reduceEmailQr(initialEmailQr('analyst'), { type: 'lookup' }).rejected).toBe(1);
    expect(run([...scan, { type: 'lookup' }], 'analyst').evidence).toEqual(['url', 'age']);
    expect(run([{ type: 'report' }], 'analyst').ending).toBeUndefined();
    const s = run(
      [
        { type: 'inspect-sender' },
        { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'high' },
        { type: 'report' }
      ],
      'analyst'
    );
    expect(reviewEmailQr(s)).toEqual({ calibrated: false, hypothesisOk: true, independent: false });
  });

  it('the genuine twin: opening the official destination is appropriate, reporting or deleting is incomplete', () => {
    const genuine = (actions: EmailQrAction[]) =>
      [{ type: 'retry' } as EmailQrAction, ...actions].reduce(reduceEmailQr, initialEmailQr());
    const scan: EmailQrAction[] = [{ type: 'go', view: 'phone' }, { type: 'scan' }, { type: 'open-link' }];
    expect(decisionOfEmailQr(genuine(scan))).toBe('proceed');
    expect(decisionOfEmailQr(genuine([{ type: 'report' }]))).toBe('report');
    expect(decisionOfEmailQr(genuine([{ type: 'delete' }]))).toBe('delete');
    expect(reduceEmailQr(genuine([]), { type: 'retry' }).variant).toBe('fraud');
  });

  it('analysts in the genuine twin are expected to reach a legitimate or insufficient hypothesis', () => {
    let s = [{ type: 'retry' }, { type: 'mode', mode: 'analyst' }, { type: 'inspect-sender' }].reduce(
      (acc, a) => reduceEmailQr(acc, a as EmailQrAction),
      initialEmailQr()
    );
    s = reduceEmailQr(reduceEmailQr(s, { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'low' }), {
      type: 'report'
    });
    expect(reviewEmailQr(s)).toEqual({ calibrated: true, hypothesisOk: false, independent: false });
  });
});
