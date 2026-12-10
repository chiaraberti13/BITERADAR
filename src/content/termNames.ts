/**
 * Display labels of the glossary terms the Overview links to (role paths), so the Overview does not load the
 * whole glossary into the main chunk. `termNames.test.ts` keeps each label identical to the glossary.
 */
export const TERM_NAMES: Readonly<Record<string, string>> = {
  alert: 'Allarme (alert) — Alert',
  alignment: 'Alignment',
  bec: 'BEC — Business Email Compromise',
  deepfake: 'Deepfake',
  'display-name': 'Display name spoofing',
  dkim: 'DKIM — DomainKeys Identified Mail',
  dmarc: 'DMARC — Domain-based Message Authentication, Reporting and Conformance',
  escalation: 'Escalation',
  impersonation: 'Impersonificazione — Impersonation',
  ioc: 'IOC — Indicator of Compromise',
  log: 'Registro (log) — Log',
  'lookalike-domain': 'Dominio simile — Lookalike domain (typosquatting)',
  otp: 'OTP — One-Time Password',
  'out-of-band': 'Verifica fuori banda — Out-of-band verification',
  phishing: 'Phishing',
  'reply-to': 'Reply-To — Indirizzo di risposta',
  'romance-scam': 'Truffa romantica — Romance scam',
  sextortion: 'Sextortion',
  smishing: 'Smishing — SMS phishing',
  spf: 'SPF — Sender Policy Framework',
  'supplier-fraud': 'Frode del falso fornitore — Invoice redirection fraud',
  vishing: 'Vishing — Voice phishing',
  'voice-cloning': 'Clonazione vocale — Voice cloning'
};
