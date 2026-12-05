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
    expect(Object.keys(entry ?? {}).sort()).toEqual(['at', 'correct']);
    expect(entry?.at).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const raw = localStorage.getItem('biteradar.preferences') ?? '';
    expect(Object.keys(JSON.parse(raw).state).sort()).toEqual(['assessment', 'language']);
  });

  it('drops malformed or unknown entries when rehydrating', async () => {
    localStorage.setItem(
      'biteradar.preferences',
      JSON.stringify({
        version: 5,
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
});
