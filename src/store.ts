import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AnalysisResult, Language } from './types';

/**
 * Global in-memory state.
 *
 * Privacy by design: the current analysis (which is derived from the user's email) is
 * kept only in memory and never persisted. This store is the ONLY place allowed to use
 * localStorage, and only for the versioned, allowlisted UI preference below — the
 * language. No email content is ever written to any storage. See CONTRIBUTING.md and
 * eslint.config.js for the enforced boundary.
 */

interface Preferences {
  language: Language;
}

interface State extends Preferences {
  /** Transient: cleared by "Cancella analisi" and never persisted. */
  analysis: AnalysisResult | null;
  setLanguage: (language: Language) => void;
  setAnalysis: (analysis: AnalysisResult | null) => void;
  clearAnalysis: () => void;
}

export const useStore = create<State>()(
  persist(
    (set) => ({
      language: 'it',
      analysis: null,
      setLanguage: (language) => set({ language }),
      setAnalysis: (analysis) => set({ analysis }),
      clearAnalysis: () => set({ analysis: null })
    }),
    {
      name: 'biteradar.preferences',
      version: 2,
      // Version 2 dropped the dark theme: discard the old `theme` key from storage.
      migrate: (stored): Preferences => ({
        language: (stored as Partial<Preferences> | null)?.language === 'en' ? 'en' : 'it'
      }),
      // Allowlist: only the UI language is persisted; the analysis stays in memory.
      partialize: (state): Preferences => ({ language: state.language })
    }
  )
);
