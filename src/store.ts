import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AnalysisResult, Language } from './types';

/**
 * Global in-memory state.
 *
 * Privacy by design: the current analysis (which is derived from the user's email) is
 * kept only in memory and never persisted. This store is the ONLY place allowed to use
 * localStorage, and only for the versioned, allowlisted UI preference below — the
 * language and the theme. No email content is ever written to any storage. See CONTRIBUTING.md and
 * eslint.config.js for the enforced boundary.
 */

export type Theme = 'light' | 'dark';

interface Preferences {
  language: Language;
  /** `null` means "follow the operating system". */
  theme: Theme | null;
}

interface State extends Preferences {
  /** Transient: cleared by "Cancella analisi" and never persisted. */
  analysis: AnalysisResult | null;
  setLanguage: (language: Language) => void;
  setTheme: (theme: Theme) => void;
  setAnalysis: (analysis: AnalysisResult | null) => void;
  clearAnalysis: () => void;
}

export const useStore = create<State>()(
  persist(
    (set) => ({
      language: 'it',
      theme: null,
      analysis: null,
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      setAnalysis: (analysis) => set({ analysis }),
      clearAnalysis: () => set({ analysis: null })
    }),
    {
      name: 'biteradar.preferences',
      version: 3,
      // Version 3 brings the dark theme back as an explicit, optional choice. Anything stored
      // is validated: unknown values fall back to the defaults (Italian, follow the system).
      migrate: (stored): Preferences => {
        const s = stored as Partial<Preferences> | null;
        return {
          language: s?.language === 'en' ? 'en' : 'it',
          theme: s?.theme === 'dark' || s?.theme === 'light' ? s.theme : null
        };
      },
      // Allowlist: only the UI language and theme are persisted; the analysis stays in memory.
      partialize: (state): Preferences => ({ language: state.language, theme: state.theme })
    }
  )
);
