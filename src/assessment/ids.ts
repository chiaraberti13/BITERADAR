/** Exercise ids only: kept apart from the texts so the store does not pull the catalog into the entry chunk. */
export const EXERCISE_IDS = [
  'spf-scope',
  'dkim-meaning',
  'dmarc-alignment',
  'forwarding',
  'received-order',
  'no-signal',
  'insufficient-data',
  'bec-payment',
  'bec-reply-to',
  'bec-no-signals',
  'punycode-link',
  'display-name',
  'qr-code',
  'dmarc-enforcement',
  'mta-sts-scope',
  'soc-correlation',
  'legit-delivery',
  'legit-it-notice',
  'ambiguous-newsletter',
  'ambiguous-new-number',
  'unrequested-otp',
  'expected-macro-invoice'
] as const;
export type ExerciseId = (typeof EXERCISE_IDS)[number];
