import { describe, expect, it } from 'vitest';
import { baseScene, createSceneReducer, reviewScene, type SceneState } from './core';

// A tiny synthetic scene exercises the declarative rules shared by BR-009, BR-010 and BR-011.
type View = 'a' | 'b';
type Ev = 'x' | 'y';
type End = 'stop' | 'go';
type S = SceneState<View, Ev, End>;
type A = { type: 'look-x' } | { type: 'look-y' } | { type: 'stop' } | { type: 'go' } | { type: 'poke' };
const initial = (mode: S['mode'] = 'citizen', variant: S['variant'] = 'fraud'): S => ({
  ...baseScene<View>(mode, variant, 'a'),
  evidence: []
});
const reduce = createSceneReducer<View, Ev, End, S, A>({
  initial,
  rules: {
    'look-x': { kind: 'inspect', view: 'a', evidence: 'x' },
    'look-y': { kind: 'inspect', view: 'b', evidence: 'y', requires: 'x', analystOnly: true },
    stop: { kind: 'end', ending: 'stop', view: 'a', gated: true },
    go: { kind: 'end', ending: 'go', view: 'b' }
  },
  extra: (s, a) => (a.type === 'poke' ? { ...s, rejected: 99 } : undefined)
});

describe('scene core (AN-23)', () => {
  it('gathers evidence only in its view, once, and rejects the rest', () => {
    let s = reduce(initial(), { type: 'look-x' });
    expect(s.evidence).toEqual(['x']);
    s = reduce(s, { type: 'look-x' });
    expect(s.evidence).toEqual(['x']);
    s = reduce(s, { type: 'go', view: 'b' });
    expect(reduce(s, { type: 'look-x' }).rejected).toBe(1);
  });
  it('requires earlier evidence and analyst mode where declared', () => {
    let s = reduce(initial('analyst'), { type: 'go', view: 'b' });
    expect(reduce(s, { type: 'look-y' }).rejected).toBe(1);
    s = reduce(reduce(initial('analyst'), { type: 'look-x' }), { type: 'go', view: 'b' });
    expect(reduce(s, { type: 'look-y' }).evidence).toEqual(['x', 'y']);
    const citizen = reduce(reduce(initial(), { type: 'look-x' }), { type: 'go', view: 'b' });
    expect(reduce(citizen, { type: 'look-y' }).rejected).toBe(1);
  });
  it('gates closing on the analyst hypothesis, which needs evidence first', () => {
    let s = initial('analyst');
    expect(reduce(s, { type: 'stop' }).ending).toBeUndefined();
    expect(reduce(s, { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'low' }).hypothesis).toBeUndefined();
    s = reduce(s, { type: 'look-x' });
    s = reduce(s, { type: 'hypothesize', hypothesis: 'suspicious', confidence: 'low' });
    expect(reduce(s, { type: 'stop' }).ending).toBe('stop');
    expect(reduce(initial(), { type: 'stop' }).ending).toBe('stop');
  });
  it('locks the scene once closed and alternates the twin scene on retry', () => {
    const closed = reduce(initial(), { type: 'stop' });
    expect(reduce(closed, { type: 'look-x' }).rejected).toBe(1);
    expect(reduce(closed, { type: 'retry' }).variant).toBe('genuine');
    expect(reduce(closed, { type: 'mode', mode: 'analyst' }).mode).toBe('analyst');
  });
  it('hands unknown actions to the scene-specific handler', () => {
    expect(reduce(initial(), { type: 'poke' }).rejected).toBe(99);
  });
  it('reviews calibration, hypothesis and independent check the same way for every scene', () => {
    const base = { mode: 'analyst' as const, variant: 'fraud' as const, ending: 'stop' };
    expect(reviewScene({ ...base, hypothesis: 'suspicious', confidence: 'high' }, false)).toEqual({
      calibrated: false,
      hypothesisOk: true,
      independent: false
    });
    expect(reviewScene({ ...base, variant: 'genuine', hypothesis: 'suspicious', confidence: 'low' }, true)).toEqual({
      calibrated: true,
      hypothesisOk: false,
      independent: true
    });
    expect(reviewScene({ ...base, mode: 'citizen' }, true)).toBeNull();
  });
});
