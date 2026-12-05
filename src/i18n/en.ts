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
    labs: 'Labs',
    study: 'Study guide',
    analyzer: 'Analyzer',
    game: 'Spot the Phish',
    overview: 'Overview',
    guide: 'Guide',
    tools: 'Tools',
    simulations: 'Simulations',
    glossary: 'Glossary',
    assessment: 'Assessment',
    language: 'Language'
  },
  game: {
    authSummary: 'Authentication summary',
    insufficient: 'Insufficient evidence',
    proceed: 'Proceed through the verified official channel',
    report: 'Stop and report through the approved channel',
    verify: 'Pause and verify through a separate channel',
    judgment: 'Judgment',
    action: 'Action',
    pre: 'Pre-test',
    practice: 'Practice',
    post: 'Post-test',
    scoreMeaning: 'Scores count answers that match the case criteria. Phase scores describe this session.',
    judgmentBreakdown: 'Judgments by topic',
    yourAction: 'Your action',
    expectedAction: 'Expected action',
    hideFields: 'Hide',
    showFields: 'Source',
    judgmentQuestion: 'Which judgment is best supported by the evidence?',
    actionQuestion: 'What is the safest next step?',
    actionAligned: 'Action matches the case criteria.',
    actionDiffers: 'You chose a different action.',
    retryMissed: 'Retry missed cases',
    retryDescription: 'Replay the cases you missed in the last round and compare the evidence again before answering.',
    beginnerGuide: 'How to get started',
    analystGuide: 'Analysis checklist',
    beginnerChecks: [
      'What action does the message ask you to take?',
      'Can you recognize the transaction from your account or through a contact you already know?',
      'Which detail can you verify before acting?'
    ],
    analystChecks: [
      'Distinguish sender-supplied fields from results attributed to the receiving service.',
      'Check whether the domain, destination and requested action fit the context.',
      'State what the evidence leaves uncertain and choose an independent check.'
    ],
    answerRecorded: 'Answer recorded.'
  },
  samples: {
    title: 'Example from the guide',
    description: 'This is a synthetic message. Start the local analysis to compare evidence.',
    replaceWarning:
      'You already have an open message or analysis. Start the example only if you want to replace it, including any report edits.',
    replace: 'Replace the message and analyze the example',
    analyze: 'Analyze the example',
    keep: 'Keep my message',
    cancel: 'Cancel'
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
    previewIoc: 'Preview IOC JSON',
    hideIoc: 'Hide IOC JSON preview',
    iocReview:
      'The JSON preview is separate from the text report. Review and redact data here before downloading, even if you have already edited the text report.',
    editableIoc: 'Editable IOC JSON preview',
    downloadIoc: 'Download IOC JSON',
    redactIocSelection: 'Redact JSON selection',
    resetIoc: 'Reset JSON and discard manual edits',
    jsonDraftProtected:
      'Manual JSON edits are preserved. Reset the JSON before changing included fields or automatic redaction.',
    invalidIoc: 'JSON must be a valid object before downloading.',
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
