import type { UiMessages } from './it';

/** English UI copy. TypeScript requires the exact same key shape as the Italian catalog. */
export const en: UiMessages = {
  app: {
    tagline:
      'Understand what an email proves, what it hides and what you still need to check — without uploading it anywhere.',
    skipToContent: 'Skip to content',
    footer: 'Analysis assistant · © 2026 Chiara Berti'
  },
  nav: {
    analyzer: 'Analyzer',
    game: 'Spot the Phish',
    language: 'Language',
    theme: 'Theme'
  },
  game: {
    answerRecorded: 'Answer recorded.'
  },
  analysisErrors: {
    input: 'Use non-empty text or a file within the 5 MiB limit.',
    unreadable: 'The message could not be read. Try pasting only the headers.',
    unavailable: 'Local analysis could not start. Try again. If the problem persists, reopen the app.',
    timeout: 'Analysis timed out. Try again with only the headers.'
  },
  dns: {
    idle: '',
    loading: 'Looking up DNS…',
    error: 'DNS service unavailable. Try again.',
    timeout: 'DNS lookup timed out. Try again.'
  },
  report: {
    draftProtected:
      'Manual edits are preserved. To change the included fields or automatic redaction, reset the preview.',
    originalLanguage: 'The edited report keeps its original language.',
    discardEdits: 'Reset preview and discard manual edits',
    redacted: '[REDACTED]'
  },
  outcome: {
    strongRisk: 'Strong risk signals',
    suspicious: 'Suspicious elements to verify',
    noSignal: 'No obvious signals detected',
    insufficientData: 'Insufficient data',
    notSafeDisclaimer: 'This does not guarantee the email is authentic.'
  },
  coverage: {
    title: 'Analysis coverage'
  }
};
