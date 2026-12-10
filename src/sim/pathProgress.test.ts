import { describe, expect, it } from 'vitest';
import { LEARNING_PATHS } from '../content/paths';
import { pathProgress } from './pathProgress';

const path = LEARNING_PATHS.family;

describe('pathProgress', () => {
  it('starts with nothing reached', () => {
    const p = pathProgress(path, {}, {});
    expect(p.reached).toBeUndefined();
    expect(p.synthesisAnswered).toBe(0);
    expect(p.stages.every((s) => s.tried === 0)).toBe(true);
  });
  it('reaches a stage only when every scene of it and of the lower stages was tried', () => {
    const stage0 = path.scenes.filter((s) => ['br-005', 'br-010', 'br-001'].includes(s));
    const part = pathProgress(path, { 'br-005': {}, 'br-010': {} }, {});
    expect(part.reached).toBeUndefined();
    const done = pathProgress(path, Object.fromEntries(stage0.map((s) => [s, {}])), {});
    expect(done.reached).toBe(0);
    // A higher stage without the lower one does not count.
    const skip = pathProgress(path, { 'br-004': {}, 'br-008': {}, 'br-011': {} }, {});
    expect(skip.reached).toBeUndefined();
  });
  it('counts the synthesis cases and those right at the first attempt', () => {
    const [a, b] = path.synthesis;
    const p = pathProgress(path, {}, { [a!]: { first: true }, [b!]: { first: false } });
    expect(p.synthesisAnswered).toBe(2);
    expect(p.synthesisAlone).toBe(1);
  });
});
