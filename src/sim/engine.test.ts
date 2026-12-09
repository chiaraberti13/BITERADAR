import { describe, expect, it } from 'vitest';
import { BR001 } from './br001';
import { decisionOf, hostOf, initialSim, reduceSim, reviewAnalyst, type SimAction } from './engine';

const run = (actions: SimAction[], mode: 'citizen' | 'analyst' = 'citizen') =>
  actions.reduce(reduceSim, initialSim(mode));
const toMessages: SimAction[] = [{ type: 'go', screen: 'messages' }];
const verifyPath: SimAction[] = [
  { type: 'go', screen: 'messages' },
  { type: 'go', screen: 'home' },
  { type: 'go', screen: 'mail' },
  { type: 'read-order' },
  { type: 'go', screen: 'browser' },
  { type: 'browse', url: 'https://' + BR001.courier.host + '/' },
  { type: 'track', code: 'nx-482910' },
  { type: 'go', screen: 'messages' }
];

describe('BR-001 simulation engine', () => {
  it('has distinct outcomes, bilingual text and only synthetic domains', () => {
    const tones = Object.values(BR001.decisions).map((d) => d.tone);
    expect(new Set(tones)).toEqual(new Set(['risky', 'incomplete', 'appropriate']));
    expect(BR001.linkHost + BR001.courier.host).toMatch(/\.example.*\.example$/);
    for (const d of Object.values(BR001.decisions))
      expect(
        d.label.it && d.label.en && d.consequence.it && d.consequence.en && d.debrief.it && d.debrief.en
      ).toBeTruthy();
    expect(JSON.stringify(BR001)).not.toMatch(/https?:\/\//);
  });
  it('starts on the lock screen and only the notification leads to Messages', () => {
    expect(reduceSim(initialSim(), { type: 'go', screen: 'mail' }).rejected).toBe(1);
    expect(run(toMessages).screen).toBe('messages');
  });
  it('normalises typed addresses', () => {
    expect(hostOf(' HTTPS://NordExpress.example/track?x=1 ')).toBe('nordexpress.example');
  });
  it('ends risky when the link is opened from the preview sheet, and then locks everything', () => {
    let s = run([...toMessages, { type: 'preview-link' }]);
    expect(s.evidence).toContain('link');
    s = reduceSim(s, { type: 'open-link' });
    expect(decisionOf(s)).toBe('open');
    expect(reduceSim(s, { type: 'delete' }).rejected).toBe(1);
  });
  it('ends risky when the suspicious host is typed in the browser', () => {
    const s = run([...toMessages, { type: 'go', screen: 'browser' }, { type: 'browse', url: BR001.linkHost }]);
    expect(decisionOf(s)).toBe('open');
  });
  it('derives appropriate only after an independent check made on the official site', () => {
    const s = run([...verifyPath, { type: 'report' }]);
    expect(s.evidence).toEqual(expect.arrayContaining(['order', 'tracking']));
    expect(decisionOf(s)).toBe('verify');
    expect(decisionOf(run([...toMessages, { type: 'delete' }]))).toBe('delete');
    expect(decisionOf(run([...toMessages, { type: 'report' }]))).toBe('report');
    expect(decisionOf(run([...toMessages, { type: 'reply' }]))).toBe('reply');
  });
  it('does not count a wrong tracking code as a check', () => {
    const s = run([...verifyPath.slice(0, 6), { type: 'track', code: 'XX-1' }]);
    expect(s.page).toBe('tracking-none');
    expect(s.evidence).not.toContain('tracking');
  });
  it('gives analysts a URL scanner and requires a hypothesis before closing', () => {
    expect(reduceSim(run(toMessages), { type: 'go', screen: 'scanner' }).rejected).toBe(1);
    let s = run([...toMessages, { type: 'delete' }], 'analyst');
    expect(s.ending).toBeUndefined();
    s = run(
      [
        ...toMessages,
        { type: 'sender' },
        { type: 'go', screen: 'scanner' },
        { type: 'scan', url: BR001.linkHost },
        { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'high' },
        { type: 'go', screen: 'messages' },
        { type: 'report' }
      ],
      'analyst'
    );
    expect(s.evidence).toEqual(expect.arrayContaining(['sender', 'scanner']));
    expect(reviewAnalyst(s)).toEqual({ calibrated: false, hypothesisOk: true, independent: false });
    expect(reviewAnalyst(initialSim('citizen'))).toBeNull();
  });
  it('treats a mode change or retry as a restart', () => {
    const s = run([...toMessages, { type: 'delete' }]);
    expect(reduceSim(s, { type: 'retry' })).toEqual(initialSim('citizen', 'genuine'));
    expect(reduceSim(s, { type: 'mode', mode: 'analyst' })).toEqual(initialSim('analyst'));
  });
});

describe('BR-001 genuine twin', () => {
  const g = (actions: SimAction[], mode: 'citizen' | 'analyst' = 'citizen') =>
    actions.reduce(reduceSim, initialSim(mode, 'genuine'));
  const msg: SimAction[] = [{ type: 'go', screen: 'messages' }];
  const check: SimAction[] = [
    { type: 'go', screen: 'browser' },
    { type: 'browse', url: 'https://nordexpress.example' },
    { type: 'track', code: 'NX-482910' },
    { type: 'go', screen: 'messages' }
  ];
  it('opening the courier link is incomplete (good outcome, unverified), leading to the courier page', () => {
    const s = g([...msg, { type: 'preview-link' }, { type: 'open-link' }]);
    expect(s.page).toBe('tracking-result');
    expect(decisionOf(s)).toBe('open');
  });
  it('typing the courier host is not an ending in the genuine scene', () => {
    expect(
      g([...msg, { type: 'go', screen: 'browser' }, { type: 'browse', url: 'nordexpress.example' }]).ending
    ).toBeUndefined();
  });
  it('deleting after checking is appropriate; blocking or deleting blind is incomplete', () => {
    expect(decisionOfAfter([...check, { type: 'delete' }])).toBe('verify');
    expect(decisionOf(g([...msg, { type: 'delete' }]))).toBe('delete');
    expect(decisionOf(g([...check, { type: 'report' }]))).toBe('report');
    function decisionOfAfter(a: SimAction[]) {
      return decisionOf(g([...msg, ...a]));
    }
  });
  it('analyst expects legitimate/insufficient and scans the courier domain', () => {
    const s = g(
      [
        ...msg,
        { type: 'go', screen: 'scanner' },
        { type: 'scan', url: 'nordexpress.example' },
        ...check,
        { type: 'hypothesize', hypothesis: 'legitimate', confidence: 'high' },
        { type: 'delete' }
      ],
      'analyst'
    );
    expect(s.evidence).toContain('scanner');
    expect(reviewAnalyst(s)).toEqual({ calibrated: true, hypothesisOk: true, independent: true });
  });
});
