import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AnalysisResult, Language } from './types';
import { EXERCISE_IDS, type ExerciseId } from './assessment/ids';

/**
 * Global in-memory state.
 *
 * Privacy by design: the current analysis (which is derived from the user's email) is
 * kept only in memory and never persisted. This store is the ONLY place allowed to use
 * localStorage, and only for the versioned, allowlisted UI preference below — the
 * language (the colour theme is owned by the shared design system, src/ds/theme.ts, under its
 * own allowlisted key). No email content is ever written to any storage. See CONTRIBUTING.md and
 * eslint.config.js for the enforced boundary.
 */

export interface AssessmentEntry {
  correct: boolean;
  /** Day of the last answer, `YYYY-MM-DD`. */
  at: string;
}

interface Preferences {
  language: Language;
  /** Assessment progress: only the exercise id, the outcome and the day. Never email content. */
  assessment: Partial<Record<ExerciseId, AssessmentEntry>>;
}

/** Keep only well-formed progress entries for known exercises; drop everything else. */
function sanitizeAssessment(value: unknown): Preferences['assessment'] {
  const clean: Preferences['assessment'] = {};
  if (typeof value !== 'object' || value === null) return clean;
  for (const id of EXERCISE_IDS) {
    const entry = (value as Record<string, unknown>)[id];
    if (typeof entry !== 'object' || entry === null) continue;
    const { correct, at } = entry as Record<string, unknown>;
    if (typeof correct === 'boolean' && typeof at === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(at)) {
      clean[id] = { correct, at };
    }
  }
  return clean;
}

interface State extends Preferences {
  /** Transient: cleared by "Cancella analisi" and never persisted. */
  analysis: AnalysisResult | null;
  setLanguage: (language: Language) => void;
  setAnalysis: (analysis: AnalysisResult | null) => void;
  recordAnswer: (id: ExerciseId, correct: boolean) => void;
  resetAssessment: () => void;
  clearAnalysis: () => void;
}

export const useStore = create<State>()(
  persist(
    (set) => ({
      language: 'it',
      assessment: {},
      analysis: null,
      setLanguage: (language) => set({ language }),
      setAnalysis: (analysis) => set({ analysis }),
      recordAnswer: (id, correct) =>
        set((state) => ({
          assessment: { ...state.assessment, [id]: { correct, at: new Date().toISOString().slice(0, 10) } }
        })),
      resetAssessment: () => set({ assessment: {} }),
      clearAnalysis: () => set({ analysis: null })
    }),
    {
      name: 'biteradar.preferences',
      version: 5,
      // Version 4 moves the theme to the shared design system (key `ds-theme`). Anything stored
      // is validated: an unknown language falls back to Italian.
      // Version 5 adds the assessment progress (id, outcome, day).
      migrate: (stored): Preferences => {
        const s = stored as Partial<Preferences> | null;
        return { language: s?.language === 'en' ? 'en' : 'it', assessment: sanitizeAssessment(s?.assessment) };
      },
      // The persisted state is re-validated on every load, not only on version changes.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<Preferences>;
        return {
          ...current,
          language: p.language === 'en' ? 'en' : p.language === 'it' ? 'it' : current.language,
          assessment: sanitizeAssessment(p.assessment)
        };
      },
      // Allowlist: only the UI language and the assessment progress persist; the analysis stays in memory.
      partialize: (state): Preferences => ({ language: state.language, assessment: state.assessment })
    }
  )
);

/** One-time read of the theme the previous release stored here, so returning visitors keep their choice. */
export function readLegacyTheme(): 'light' | 'dark' | null {
  try {
    const raw = localStorage.getItem('biteradar.preferences');
    const theme = raw ? (JSON.parse(raw) as { state?: { theme?: unknown } }).state?.theme : null;
    return theme === 'light' || theme === 'dark' ? theme : null;
  } catch {
    return null;
  }
}
