import { describe, expect, it } from 'vitest';
import { BR003 } from './br003';
import {
  decisionOfBrowser,
  hostOfUrl,
  initialBrowser,
  reduceBrowser,
  reviewBrowser,
  type BrowserAction
} from './browser';

const run = (actions: BrowserAction[], mode: 'citizen' | 'analyst' = 'citizen') =>
  actions.reduce(reduceBrowser, initialBrowser(mode));

describe('BR-003 browser engine', () => {
  it('uses synthetic hosts, distinct outcomes and bilingual text', () => {
    expect(BR003.officialHost + BR003.fakeHost).toMatch(/\.example.*\.example$/);
    expect(new Set(Object.values(BR003.decisions).map((d) => d.tone))).toEqual(
      new Set(['risky', 'incomplete', 'appropriate'])
    );
    for (const e of Object.values(BR003.inspect))
      expect(e.observation.it && e.observation.en && e.limit.it && e.limit.en).toBeTruthy();
    expect(JSON.stringify(BR003)).not.toMatch(/https?:\/\//);
  });
  it('normalises typed addresses', () => {
    expect(hostOfUrl(' HTTPS://Banca-Demo.example/login?x=1')).toBe('banca-demo.example');
  });
  it('signing in on the page reached from the ad is risky and locks everything', () => {
    let s = run([{ type: 'open-ad' }]);
    expect(s.view).toBe('fake');
    s = reduceBrowser(s, { type: 'login' });
    expect(decisionOfBrowser(s)).toBe('fake-login');
    expect(reduceBrowser(s, { type: 'back' }).rejected).toBe(1);
  });
  it('records what the page tools show: ad mismatch, certificate, password manager', () => {
    expect(run([{ type: 'ad-info' }]).evidence).toEqual(['ad']);
    const s = run([{ type: 'open-ad' }, { type: 'page-info' }, { type: 'password-manager' }]);
    expect(s.evidence).toEqual(['cert', 'pwm-nomatch']);
    const official = run([{ type: 'open-organic' }, { type: 'password-manager' }]);
    expect(official.evidence).toEqual(['pwm-match']);
    expect(reduceBrowser(initialBrowser(), { type: 'page-info' }).rejected).toBe(1);
  });
  it('treats a bookmark, a typed address or a password-manager match as independent verification', () => {
    expect(decisionOfBrowser(run([{ type: 'open-bookmark' }, { type: 'login' }]))).toBe('verify');
    expect(decisionOfBrowser(run([{ type: 'browse', url: 'https://banca-demo.example' }, { type: 'login' }]))).toBe(
      'verify'
    );
    expect(decisionOfBrowser(run([{ type: 'open-organic' }, { type: 'password-manager' }, { type: 'login' }]))).toBe(
      'verify'
    );
    expect(decisionOfBrowser(run([{ type: 'open-organic' }, { type: 'login' }]))).toBe('lucky');
  });
  it('leaving or only reporting is incomplete, unless an independent check came first', () => {
    expect(decisionOfBrowser(run([{ type: 'leave' }]))).toBe('leave');
    expect(decisionOfBrowser(run([{ type: 'report' }]))).toBe('report');
    expect(decisionOfBrowser(run([{ type: 'open-bookmark' }, { type: 'back' }, { type: 'report' }]))).toBe('verify');
    expect(run([{ type: 'browse', url: 'other.example' }]).view).toBe('notfound');
    expect(run([{ type: 'browse', url: BR003.fakeHost }]).view).toBe('fake');
  });
  it('gives analysts a domain-age lookup and requires a hypothesis before closing, except the risky sign-in', () => {
    expect(reduceBrowser(run([{ type: 'open-ad' }]), { type: 'lookup' }).rejected).toBe(1);
    expect(run([{ type: 'open-ad' }, { type: 'lookup' }], 'analyst').evidence).toEqual(['age']);
    expect(run([{ type: 'report' }], 'analyst').ending).toBeUndefined();
    expect(run([{ type: 'open-ad' }, { type: 'login' }], 'analyst').ending).toBe('fake-login');
    const s = run(
      [{ type: 'ad-info' }, { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'high' }, { type: 'report' }],
      'analyst'
    );
    expect(reviewBrowser(s)).toEqual({ calibrated: false, hypothesisOk: true, independent: false });
  });
  it('restarts on retry or mode change', () => {
    const s = run([{ type: 'leave' }]);
    expect(reduceBrowser(s, { type: 'retry' })).toEqual(initialBrowser());
    expect(reduceBrowser(s, { type: 'mode', mode: 'analyst' })).toEqual(initialBrowser('analyst'));
  });
});
