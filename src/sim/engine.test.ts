import { describe, expect, it } from 'vitest';
import { BR001 } from './br001';
import { initialSim, reduceSim, reviewAnalyst, type SimAction } from './engine';

const run = (actions: SimAction[], mode: 'citizen' | 'analyst' = 'citizen') =>
  actions.reduce(reduceSim, initialSim(mode));

describe('BR-001 simulation engine', () => {
  it('has four decisions with distinct tones, bilingual and only synthetic domains', () => {
    const tones = Object.values(BR001.decisions).map((d) => d.tone);
    expect(new Set(tones)).toEqual(new Set(['risky', 'incomplete', 'appropriate']));
    expect(BR001.linkHost).toMatch(/\.example$/);
    for (const d of Object.values(BR001.decisions))
      expect(
        d.label.it && d.label.en && d.consequence.it && d.consequence.en && d.debrief.it && d.debrief.en
      ).toBeTruthy();
    expect(JSON.stringify(BR001)).not.toMatch(/https?:\/\//);
  });
  it('lets a citizen decide at once, once, and retry', () => {
    let s = run([{ type: 'decide', decision: 'verify' }]);
    expect(s.decision).toBe('verify');
    s = reduceSim(s, { type: 'decide', decision: 'open' });
    expect(s).toMatchObject({ decision: 'verify', rejected: 1 });
    expect(reduceSim(s, { type: 'retry' })).toEqual(initialSim('citizen'));
  });
  it('requires an analyst to inspect and state a hypothesis before deciding', () => {
    let s = run([{ type: 'decide', decision: 'verify' }], 'analyst');
    expect(s.decision).toBeUndefined();
    s = run([{ type: 'hypothesize', hypothesis: 'suspicious', confidence: 'medium' }], 'analyst');
    expect(s.hypothesis).toBeUndefined();
    s = run(
      [
        { type: 'inspect', what: 'sender' },
        { type: 'inspect', what: 'link' },
        { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'medium' },
        { type: 'decide', decision: 'verify' }
      ],
      'analyst'
    );
    expect(reviewAnalyst(s)).toEqual({ calibrated: true, hypothesisOk: true, inspectedBoth: true });
  });
  it('flags overconfidence and treats a mode change as a restart', () => {
    const s = run(
      [
        { type: 'inspect', what: 'link' },
        { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'high' },
        { type: 'decide', decision: 'open' }
      ],
      'analyst'
    );
    expect(reviewAnalyst(s)).toMatchObject({ calibrated: false, inspectedBoth: false });
    expect(reduceSim(s, { type: 'mode', mode: 'citizen' })).toEqual(initialSim('citizen'));
    expect(reviewAnalyst(initialSim('citizen'))).toBeNull();
  });
});
