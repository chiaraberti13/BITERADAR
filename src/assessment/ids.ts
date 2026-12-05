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
  'qr-code'
] as const;
export type ExerciseId = (typeof EXERCISE_IDS)[number];
