import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AnalysisResult, Language } from './types';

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
      version: 4,
      // Version 4 moves the theme to the shared design system (key `ds-theme`). Anything stored
      // is validated: an unknown language falls back to Italian.
      migrate: (stored): Preferences => {
        const s = stored as Partial<Preferences> | null;
        return { language: s?.language === 'en' ? 'en' : 'it' };
      },
      // Allowlist: only the UI language is persisted; the analysis stays in memory.
      partialize: (state): Preferences => ({ language: state.language })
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
