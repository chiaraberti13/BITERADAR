// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { useStore } from './store';

describe('assessment progress store', () => {
  beforeEach(() => {
    localStorage.clear();
    useStore.getState().resetAssessment();
  });

  it('records only the outcome and the day, never content', () => {
    useStore.getState().recordAnswer('spf-scope', true);
    const entry = useStore.getState().assessment['spf-scope'];
    expect(Object.keys(entry ?? {}).sort()).toEqual(['at', 'correct', 'first']);
    expect(entry?.at).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const raw = localStorage.getItem('biteradar.preferences') ?? '';
    expect(Object.keys(JSON.parse(raw).state).sort()).toEqual([
      'assessment',
      'glossarySaved',
      'language',
      'lastGuide',
      'practice'
    ]);
  });

  it('drops malformed or unknown entries when rehydrating', async () => {
    localStorage.setItem(
      'biteradar.preferences',
      JSON.stringify({
        version: 6,
        state: {
          language: 'en',
          assessment: {
            'spf-scope': { correct: true, at: '2026-01-02' },
            'dkim-meaning': { correct: 'yes', at: '2026-01-02' },
            'unknown-id': { correct: true, at: '2026-01-02' },
            forwarding: { correct: true, at: 'not-a-day', body: 'secret' }
          }
        }
      })
    );
    await useStore.persist.rehydrate();
    const a = useStore.getState().assessment;
    expect(Object.keys(a)).toEqual(['spf-scope']);
    expect(useStore.getState().language).toBe('en');
  });

  it('tracks the first attempt of a simulation and of an exercise without scoring', () => {
    useStore.getState().resetPractice();
    useStore.getState().recordPractice('br-005', 'risky');
    useStore.getState().recordPractice('br-005', 'appropriate');
    const entry = useStore.getState().practice['br-005'];
    expect(entry).toMatchObject({ first: 'risky', last: 'appropriate', attempts: 2 });
    useStore.getState().recordPractice('br-011', 'incomplete');
    expect(useStore.getState().practice['br-011']).toMatchObject({ first: 'incomplete', attempts: 1 });
    useStore.getState().recordAnswer('spf-scope', false);
    useStore.getState().recordAnswer('spf-scope', true);
    expect(useStore.getState().assessment['spf-scope']).toMatchObject({ correct: true, first: false });
  });

  it('counts outcomes per decision code, keeps only short codes and survives a reload (AN-10)', async () => {
    useStore.getState().resetPractice();
    const r = useStore.getState().recordPractice;
    r('br-001', 'risky', 'fraud', 'open');
    r('br-001', 'risky', 'fraud', 'open');
    r('br-001', 'appropriate', 'genuine', 'verify');
    r('br-001', 'risky', 'fraud', 'not a code, free text!');
    expect(useStore.getState().practice['br-001']?.decisions).toEqual({
      'fraud.risky.open': 2,
      'genuine.appropriate.verify': 1
    });
    await useStore.persist.rehydrate();
    expect(useStore.getState().practice['br-001']?.decisions?.['fraud.risky.open']).toBe(2);
    localStorage.setItem(
      'biteradar.preferences',
      JSON.stringify({
        version: 6,
        state: {
          language: 'it',
          assessment: {},
          practice: {
            'br-001': {
              first: 'risky',
              last: 'risky',
              attempts: 1,
              at: '2026-01-02',
              decisions: { 'fraud.risky.open': 3, 'fraud.risky.<script>': 1, 'oops.risky.x': 1, 'fraud.risky.y': 1000 }
            }
          }
        }
      })
    );
    await useStore.persist.rehydrate();
    expect(useStore.getState().practice['br-001']?.decisions).toEqual({ 'fraud.risky.open': 3 });
  });

  it('drops malformed practice entries when rehydrating', async () => {
    localStorage.setItem(
      'biteradar.preferences',
      JSON.stringify({
        version: 6,
        state: {
          language: 'it',
          assessment: {},
          practice: {
            'br-001': { first: 'appropriate', last: 'appropriate', attempts: 1, at: '2026-01-02' },
            'br-002': { first: 'great', last: 'risky', attempts: 1, at: '2026-01-02' },
            'br-003': { first: 'risky', last: 'risky', attempts: 0, at: '2026-01-02' },
            'br-999': { first: 'risky', last: 'risky', attempts: 1, at: '2026-01-02' }
          }
        }
      })
    );
    await useStore.persist.rehydrate();
    expect(Object.keys(useStore.getState().practice)).toEqual(['br-001']);
  });
});

describe('last guide', () => {
  it('keeps only a kebab-case slug and rejects anything else', () => {
    useStore.getState().setLastGuide('qr-codes-and-quishing');
    expect(useStore.getState().lastGuide).toBe('qr-codes-and-quishing');
    useStore.getState().setLastGuide('Ciao <script>');
    expect(useStore.getState().lastGuide).toBe('');
  });
});
