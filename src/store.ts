import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AnalysisResult, Language } from './types';
import { EXERCISE_IDS, type ExerciseId } from './assessment/ids';
import { PRACTICE_IDS, type PracticeId, type PracticeTone } from './content/practice';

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
  /** Whether the very first answer was correct (autonomous recognition, before any feedback). */
  first: boolean;
}

export interface PracticeEntry {
  /** Outcome tone of the first attempt, before any feedback. */
  first: PracticeTone;
  last: PracticeTone;
  attempts: number;
  at: string;
  /** Twin scene shown at the first attempt; entries saved before this field existed were always a scam. */
  firstVariant: 'fraud' | 'genuine';
  /**
   * How often each outcome happened, keyed `<variant>.<tone>.<decision code>` (for example `fraud.risky.open`):
   * a short code and a counter, never free text. Lets the overview show recurring patterns (AN-10).
   */
  decisions?: Record<string, number>;
}

const DECISION_KEY = /^(fraud|genuine)\.(risky|incomplete|appropriate)\.[A-Za-z][A-Za-z0-9-]{0,23}$/;

function sanitizeDecisions(value: unknown): Record<string, number> | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const out: Record<string, number> = {};
  for (const [k, n] of Object.entries(value as Record<string, unknown>).slice(0, 24)) {
    if (DECISION_KEY.test(k) && typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 999) out[k] = n;
  }
  return Object.keys(out).length ? out : undefined;
}

/** Bookmarked glossary term ids: strings of a safe shape, de-duplicated and bounded. */
export function sanitizeGlossarySaved(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const ids = value.filter(
    (x): x is string =>
      typeof x === 'string' &&
      x.length > 0 &&
      x.length <= 120 &&
      x.trim() === x &&
      ![...x].some((c) => c.charCodeAt(0) < 32)
  );
  return [...new Set(ids)].slice(0, 500);
}

/** One-time move of the bookmarks the glossary stored under its own key before they joined the store. */
function takeLegacyGlossarySaved(): string[] {
  try {
    const key = 'biteradar.glossary.saved';
    const raw = localStorage.getItem(key);
    if (raw === null) return [];
    localStorage.removeItem(key);
    return sanitizeGlossarySaved(JSON.parse(raw));
  } catch {
    return [];
  }
}

const ONBOARDING_KEY = 'biteradar-onboarded';
/** Whether the first-visit welcome has been seen (its own non-sensitive key, read on start). */
export function hasSeenOnboarding(): boolean {
  try {
    return localStorage.getItem(ONBOARDING_KEY) !== null;
  } catch {
    return true;
  }
}
export function markOnboardingSeen(): void {
  try {
    localStorage.setItem(ONBOARDING_KEY, '1');
  } catch {
    /* storage unavailable: the welcome simply shows again next time */
  }
}

const sanitizeGuideSlug = (v: unknown): string => (typeof v === 'string' && /^[a-z0-9-]{1,80}$/.test(v) ? v : '');

const TONES: readonly PracticeTone[] = ['risky', 'incomplete', 'appropriate'];

interface Preferences {
  language: Language;
  /** Assessment progress: only the exercise id, the outcome and the day. Never email content. */
  assessment: Partial<Record<ExerciseId, AssessmentEntry>>;
  /** Simulation outcomes: id, tone of the first and last attempt, attempt count and day. Never content. */
  practice: Partial<Record<PracticeId, PracticeEntry>>;
  /** Slug of the guide opened last (a kebab-case word, never content); empty when none. */
  lastGuide: string;
  /** Glossary bookmarks (term ids): non-sensitive, bounded and validated. */
  glossarySaved: string[];
}

/** Keep only well-formed progress entries for known exercises; drop everything else. */
function sanitizeAssessment(value: unknown): Preferences['assessment'] {
  const clean: Preferences['assessment'] = {};
  if (typeof value !== 'object' || value === null) return clean;
  for (const id of EXERCISE_IDS) {
    const entry = (value as Record<string, unknown>)[id];
    if (typeof entry !== 'object' || entry === null) continue;
    const { correct, at, first } = entry as Record<string, unknown>;
    if (typeof correct === 'boolean' && typeof at === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(at)) {
      clean[id] = { correct, at, first: typeof first === 'boolean' ? first : correct };
    }
  }
  return clean;
}

function sanitizePractice(value: unknown): Preferences['practice'] {
  const clean: Preferences['practice'] = {};
  if (typeof value !== 'object' || value === null) return clean;
  for (const id of PRACTICE_IDS) {
    const entry = (value as Record<string, unknown>)[id];
    if (typeof entry !== 'object' || entry === null) continue;
    const { first, last, attempts, at, firstVariant, decisions } = entry as Record<string, unknown>;
    if (
      TONES.includes(first as PracticeTone) &&
      TONES.includes(last as PracticeTone) &&
      typeof attempts === 'number' &&
      Number.isInteger(attempts) &&
      attempts >= 1 &&
      attempts <= 999 &&
      typeof at === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(at)
    ) {
      clean[id] = {
        first: first as PracticeTone,
        last: last as PracticeTone,
        attempts,
        at,
        firstVariant: firstVariant === 'genuine' ? 'genuine' : 'fraud',
        ...(sanitizeDecisions(decisions) ? { decisions: sanitizeDecisions(decisions)! } : {})
      };
    }
  }
  return clean;
}

interface State extends Preferences {
  /** Transient: cleared by "Cancella analisi" and never persisted. */
  analysis: AnalysisResult | null;
  setLanguage: (language: Language) => void;
  setAnalysis: (analysis: AnalysisResult | null) => void;
  setLastGuide: (slug: string) => void;
  setGlossarySaved: (ids: string[]) => void;
  recordAnswer: (id: ExerciseId, correct: boolean) => void;
  recordPractice: (id: PracticeId, tone: PracticeTone, variant?: 'fraud' | 'genuine', decision?: string) => void;
  resetAssessment: () => void;
  /** Clear only the given exercises, so resetting one learning path keeps the others. */
  resetAssessmentFor: (ids: ExerciseId[]) => void;
  resetPractice: () => void;
  clearAnalysis: () => void;
}

export const useStore = create<State>()(
  persist(
    (set) => ({
      language: 'it',
      assessment: {},
      practice: {},
      lastGuide: '',
      glossarySaved: [],
      analysis: null,
      setLanguage: (language) => set({ language }),
      setAnalysis: (analysis) => set({ analysis }),
      setLastGuide: (slug) => set({ lastGuide: sanitizeGuideSlug(slug) }),
      setGlossarySaved: (ids) => set({ glossarySaved: sanitizeGlossarySaved(ids) }),
      recordAnswer: (id, correct) =>
        set((state) => ({
          assessment: {
            ...state.assessment,
            [id]: {
              correct,
              at: new Date().toISOString().slice(0, 10),
              first: state.assessment[id]?.first ?? correct
            }
          }
        })),
      recordPractice: (id, tone, variant = 'fraud', decision) =>
        set((state) => {
          const prev = state.practice[id];
          const at = new Date().toISOString().slice(0, 10);
          const key = decision ? `${variant}.${tone}.${decision}` : undefined;
          const decisions =
            key && DECISION_KEY.test(key)
              ? { ...prev?.decisions, [key]: Math.min((prev?.decisions?.[key] ?? 0) + 1, 999) }
              : prev?.decisions;
          const next = prev
            ? { ...prev, last: tone, attempts: Math.min(prev.attempts + 1, 999), at }
            : { first: tone, last: tone, attempts: 1, at, firstVariant: variant };
          return { practice: { ...state.practice, [id]: decisions ? { ...next, decisions } : next } };
        }),
      resetAssessment: () => set({ assessment: {} }),
      resetAssessmentFor: (ids) =>
        set((state) => {
          const next = { ...state.assessment };
          for (const id of ids) delete next[id];
          return { assessment: next };
        }),
      resetPractice: () => set({ assessment: {}, practice: {} }),
      clearAnalysis: () => set({ analysis: null })
    }),
    {
      name: 'biteradar.preferences',
      version: 7,
      // Version 4 moves the theme to the shared design system (key `ds-theme`). Anything stored
      // is validated: an unknown language falls back to Italian.
      // Version 5 adds the assessment progress (id, outcome, day); version 6 adds the first-attempt
      // flag and the simulation outcomes (id, tones, attempts, day); version 7 adds per-outcome counters
      // (`variant.tone.decision`, a short code and a number) for the recurring-patterns panel.
      migrate: (stored): Preferences => {
        const s = stored as Partial<Preferences> | null;
        return {
          language: s?.language === 'en' ? 'en' : 'it',
          assessment: sanitizeAssessment(s?.assessment),
          practice: sanitizePractice(s?.practice),
          lastGuide: sanitizeGuideSlug(s?.lastGuide),
          glossarySaved: sanitizeGlossarySaved(s?.glossarySaved)
        };
      },
      // The persisted state is re-validated on every load, not only on version changes.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<Preferences>;
        const saved = sanitizeGlossarySaved(p.glossarySaved);
        return {
          ...current,
          language: p.language === 'en' ? 'en' : p.language === 'it' ? 'it' : current.language,
          assessment: sanitizeAssessment(p.assessment),
          practice: sanitizePractice(p.practice),
          lastGuide: sanitizeGuideSlug(p.lastGuide),
          // Bookmarks used to live under their own key; carry them over once.
          glossarySaved: saved.length ? saved : takeLegacyGlossarySaved()
        };
      },
      // Allowlist: only the UI language and the assessment progress persist; the analysis stays in memory.
      partialize: (state): Preferences => ({
        language: state.language,
        assessment: state.assessment,
        practice: state.practice,
        lastGuide: state.lastGuide,
        glossarySaved: state.glossarySaved
      })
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
