import { describe, expect, it } from 'vitest';
import { BR004 } from './br004';
import { decisionOfMarket, initialMarket, reduceMarket, reviewMarket, type MarketAction } from './market';

const run = (actions: MarketAction[], mode: 'citizen' | 'analyst' = 'citizen') =>
  actions.reduce(reduceMarket, initialMarket(mode));
const chat: MarketAction[] = [{ type: 'go', view: 'chat' }];
const pressed: MarketAction[] = [...chat, { type: 'say', option: 'ask-app' }];

describe('BR-004 marketplace engine', () => {
  it('uses synthetic data, distinct outcomes and bilingual text', () => {
    expect(BR004.linkHost).toMatch(/\.example$/);
    expect(new Set(Object.values(BR004.decisions).map((d) => d.tone))).toEqual(
      new Set(['risky', 'incomplete', 'appropriate'])
    );
    for (const e of Object.values(BR004.inspect))
      expect(e.observation.it && e.observation.en && e.limit.it && e.limit.en).toBeTruthy();
    for (const l of Object.values(BR004.lines)) expect(l.it && l.en).toBeTruthy();
  });
  it('the chat opens with the seller message and refuses replies before it', () => {
    expect(reduceMarket(initialMarket(), { type: 'say', option: 'agree' }).rejected).toBe(1);
    expect(run(chat).lines).toEqual(['s1']);
  });
  it('agreeing to pay outside the app is risky and locks everything', () => {
    const s = run([...chat, { type: 'say', option: 'agree' }]);
    expect(decisionOfMarket(s)).toBe('offplatform');
    expect(reduceMarket(s, { type: 'leave' }).rejected).toBe(1);
  });
  it('asking for protected payment raises the pressure once and enables the link preview', () => {
    const s = run(pressed);
    expect(s.lines).toEqual(['s1', 'y-app', 's2']);
    expect(reduceMarket(s, { type: 'say', option: 'ask-app' }).rejected).toBe(1);
    expect(reduceMarket(run(chat), { type: 'preview-link' }).rejected).toBe(1);
  });
  it('opening the link from the preview sheet is risky; cancelling is not', () => {
    const sheet = run([...pressed, { type: 'preview-link' }]);
    expect(sheet.linkSheet).toBe(true);
    expect(reduceMarket(sheet, { type: 'close-sheet' }).linkSheet).toBe(false);
    expect(decisionOfMarket(reduceMarket(sheet, { type: 'open-link' }))).toBe('link');
  });
  it('records what each tool shows', () => {
    expect(
      run([{ type: 'price-info' }, { type: 'go', view: 'profile' }, { type: 'go', view: 'help' }]).evidence
    ).toEqual(['price', 'profile', 'help']);
    expect(reduceMarket(run(chat), { type: 'price-info' }).rejected).toBe(1);
  });
  it('protected payment is appropriate; reporting needs the platform rule to count as verified', () => {
    expect(decisionOfMarket(run([{ type: 'checkout' }]))).toBe('protected');
    expect(decisionOfMarket(run([{ type: 'report' }]))).toBe('report');
    expect(
      decisionOfMarket(run([{ type: 'go', view: 'help' }, { type: 'go', view: 'profile' }, { type: 'report' }]))
    ).toBe('verify');
    expect(decisionOfMarket(run([...chat, { type: 'leave' }]))).toBe('leave');
  });
  it('gives analysts a reverse image search, notes only on heard lines, and a hypothesis gate except for risky endings', () => {
    expect(reduceMarket(initialMarket(), { type: 'go', view: 'reverse' }).rejected).toBe(1);
    expect(run([{ type: 'go', view: 'reverse' }, { type: 'search-image' }], 'analyst').evidence).toEqual(['reverse']);
    expect(run([...chat, { type: 'note', line: 's1' }], 'analyst').evidence).toEqual(['offplatform']);
    expect(run([...chat, { type: 'note', line: 's2' }], 'analyst').rejected).toBe(1);
    expect(run([{ type: 'checkout' }], 'analyst').ending).toBeUndefined();
    expect(run([...chat, { type: 'say', option: 'agree' }], 'analyst').ending).toBe('offplatform');
    const s = run(
      [
        { type: 'go', view: 'profile' },
        { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'high' },
        { type: 'report' }
      ],
      'analyst'
    );
    expect(reviewMarket(s)).toEqual({ calibrated: false, hypothesisOk: true, independent: false });
  });
  it('restarts on retry or mode change', () => {
    const s = run([{ type: 'checkout' }]);
    expect(reduceMarket(s, { type: 'retry' })).toEqual(initialMarket('citizen', 'genuine'));
    expect(reduceMarket(s, { type: 'mode', mode: 'analyst' })).toEqual(initialMarket('analyst'));
  });
});

describe('BR-004 genuine twin', () => {
  const g = (actions: MarketAction[], mode: 'citizen' | 'analyst' = 'citizen') =>
    actions.reduce(reduceMarket, initialMarket(mode, 'genuine'));
  it('protected payment is appropriate; in-person, official link, report and leave are incomplete', () => {
    expect(decisionOfMarket(g([{ type: 'checkout' }]))).toBe('protected');
    expect(
      decisionOfMarket(
        g([
          { type: 'go', view: 'chat' },
          { type: 'say', option: 'agree' }
        ])
      )
    ).toBe('inperson');
    expect(
      decisionOfMarket(
        g([
          { type: 'go', view: 'chat' },
          { type: 'say', option: 'ask-app' },
          { type: 'preview-link' },
          { type: 'open-link' }
        ])
      )
    ).toBe('officiallink');
    expect(
      decisionOfMarket(g([{ type: 'go', view: 'help' }, { type: 'go', view: 'listing' }, { type: 'report' }]))
    ).toBe('report');
    expect(decisionOfMarket(g([{ type: 'leave' }]))).toBe('leave');
  });
  it('analyst review expects legitimate/insufficient in the genuine scene', () => {
    const s = g(
      [
        { type: 'go', view: 'help' },
        { type: 'hypothesize', hypothesis: 'legitimate', confidence: 'high' },
        { type: 'go', view: 'listing' },
        { type: 'checkout' }
      ],
      'analyst'
    );
    expect(reviewMarket(s)).toEqual({ calibrated: true, hypothesisOk: true, independent: true });
  });
});
