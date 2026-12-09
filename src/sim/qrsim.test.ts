import { describe, expect, it } from 'vitest';
import { BR006 } from './br006';
import { decisionOfQr, initialQr, reduceQr, reviewQr, type QrAction } from './qrsim';

const run = (a: QrAction[], mode: 'citizen' | 'analyst' = 'citizen') => a.reduce(reduceQr, initialQr(mode));
const scan: QrAction[] = [{ type: 'go', view: 'scanner' }, { type: 'scan' }];

describe('BR-006 QR engine', () => {
  it('uses reserved domains, distinct outcomes and bilingual text', () => {
    expect(BR006.qrHost).toMatch(/\.example$/);
    expect(BR006.officialHost).toMatch(/\.example$/);
    expect(new Set(Object.values(BR006.decisions).map((d) => d.tone))).toEqual(
      new Set(['risky', 'incomplete', 'appropriate'])
    );
    for (const e of Object.values(BR006.inspect))
      expect(e.observation.it && e.observation.en && e.limit.it && e.limit.en).toBeTruthy();
  });
  it('observations belong to the right tool', () => {
    expect(reduceQr(run([{ type: 'go', view: 'scanner' }]), { type: 'touch-sticker' }).rejected).toBe(1);
    expect(run([{ type: 'touch-sticker' }, { type: 'read-sign' }]).evidence).toEqual(['sticker', 'sign']);
    expect(reduceQr(initialQr(), { type: 'scan' }).rejected).toBe(1);
  });
  it('scanning only previews the address; opening it is risky, cancelling is not', () => {
    const s = run(scan);
    expect(s.scanned).toBe(true);
    expect(s.evidence).toEqual(['url']);
    expect(reduceQr(s, { type: 'cancel' }).scanned).toBe(false);
    expect(reduceQr(initialQr(), { type: 'open-link' }).rejected).toBe(1);
    expect(decisionOfQr(reduceQr(s, { type: 'open-link' }))).toBe('open');
  });
  it('official channel is appropriate; a report is usable only after observing the scene', () => {
    expect(decisionOfQr(run([{ type: 'go', view: 'official' }, { type: 'pay-official' }]))).toBe('official');
    expect(reduceQr(initialQr(), { type: 'pay-official' }).rejected).toBe(1);
    expect(decisionOfQr(run([{ type: 'report' }]))).toBe('report');
    expect(decisionOfQr(run([{ type: 'read-sign' }, { type: 'report' }]))).toBe('verify');
    expect(decisionOfQr(run([{ type: 'leave' }]))).toBe('leave');
  });
  it('analyst: domain age only after a scan, hypothesis gate, not for the risky ending', () => {
    expect(reduceQr(initialQr('analyst'), { type: 'lookup' }).rejected).toBe(1);
    expect(reduceQr(initialQr(), { type: 'lookup' }).rejected).toBe(1);
    expect(run([...scan, { type: 'lookup' }], 'analyst').evidence).toEqual(['url', 'age']);
    expect(run([{ type: 'report' }], 'analyst').ending).toBeUndefined();
    expect(run([...scan, { type: 'open-link' }], 'analyst').ending).toBe('open');
    const s = run(
      [
        { type: 'read-sign' },
        { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'high' },
        { type: 'report' }
      ],
      'analyst'
    );
    expect(reviewQr(s)).toEqual({ calibrated: false, hypothesisOk: true, independent: true });
  });
});

describe('BR-006 genuine twin', () => {
  const genuine = (a: QrAction[], mode: 'citizen' | 'analyst' = 'citizen') =>
    a.reduce(reduceQr, initialQr(mode, 'genuine'));
  it('retry alternates the variant and mode keeps it', () => {
    const end = run([{ type: 'touch-sticker' }, { type: 'leave' }]);
    expect(reduceQr(end, { type: 'retry' }).variant).toBe('genuine');
    expect(reduceQr(initialQr('citizen', 'genuine'), { type: 'mode', mode: 'analyst' }).variant).toBe('genuine');
  });
  it('opening the official previewed link is appropriate, reporting or leaving is incomplete', () => {
    expect(decisionOfQr(genuine([...scan, { type: 'open-link' }]))).toBe('proceed');
    expect(decisionOfQr(genuine([{ type: 'touch-sticker' }, { type: 'report' }]))).toBe('report');
    expect(decisionOfQr(genuine([{ type: 'leave' }]))).toBe('leave');
    expect(BR006.genuine.decisions.proceed.tone).toBe('appropriate');
    expect(BR006.genuine.decisions.report.tone).toBe('incomplete');
  });
  it('analyst review expects legitimate/insufficient in the genuine scene', () => {
    const s = genuine(
      [
        ...scan,
        { type: 'hypothesize', hypothesis: 'legitimate', confidence: 'low' },
        { type: 'open-link' }
      ] as QrAction[],
      'analyst'
    );
    expect(reviewQr(s)?.hypothesisOk).toBe(true);
  });
});
