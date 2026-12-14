import { bi, type Localized } from '../types';
import type { PracticeId } from './practice';
import type { ExerciseId } from '../assessment/ids';

/**
 * Competence map: which skill each simulation, exercise and guide trains. It lets the person see where
 * more practice would help ("verify outside the channel") without scores or verdicts.
 */
export const SKILL_IDS = [
  'out-of-band',
  'link-inspection',
  'sender-identity',
  'urgency',
  'codes-credentials',
  'payments',
  'files-qr',
  'auth-reading'
] as const;
export type SkillId = (typeof SKILL_IDS)[number];

export const SKILLS: Record<SkillId, { name: Localized; about: Localized }> = {
  'out-of-band': {
    name: bi('Verifica su un canale separato', 'Verification through a separate channel'),
    about: bi(
      'Controllare una richiesta con un canale tuo (numero già salvato, sito digitato a mano, registro pubblico), non con quello che ti ha scritto.',
      'Checking a request through a channel of your own (a number you already had, a site typed by hand, a public register), not the one that wrote to you.'
    )
  },
  'link-inspection': {
    name: bi('Ispezione di link e indirizzi', 'Inspecting links and addresses'),
    about: bi(
      'Leggere dove porta davvero un link e distinguere un dominio vero da uno simile.',
      'Reading where a link really leads and telling a genuine domain from a lookalike.'
    )
  },
  'sender-identity': {
    name: bi('Identità del mittente', 'Sender identity'),
    about: bi(
      'Capire che nome, foto e tono non provano chi scrive, e cercare riscontri che il mittente non controlla.',
      'Understanding that name, photo and tone do not prove who is writing, and looking for evidence the sender does not control.'
    )
  },
  urgency: {
    name: bi('Pressione, urgenza e segretezza', 'Pressure, urgency and secrecy'),
    about: bi(
      'Riconoscere la fretta e il «non dirlo a nessuno» come tecniche per saltare i controlli.',
      'Recognising rush and “tell no one” as techniques to skip checks.'
    )
  },
  'codes-credentials': {
    name: bi('Codici, password e dati di accesso', 'Codes, passwords and login details'),
    about: bi(
      'Non comunicare codici monouso, password o dati della carta, e sapere che nessun servizio serio li chiede in questo modo.',
      'Not sharing one-time codes, passwords or card details, and knowing no serious service asks for them this way.'
    )
  },
  payments: {
    name: bi('Pagamenti e coordinate bancarie', 'Payments and bank details'),
    about: bi(
      'Verificare ogni richiesta di denaro o cambio di IBAN prima di pagare, e sapere come reagire se hai già pagato.',
      'Verifying any request for money or change of IBAN before paying, and knowing how to react if you already paid.'
    )
  },
  'files-qr': {
    name: bi('Allegati, download e codici QR', 'Attachments, downloads and QR codes'),
    about: bi(
      'Diffidare del tipo reale di un file, di un programma proposto da un avviso e di un QR di cui non vedi la destinazione.',
      'Distrusting a file’s real type, a program offered by a warning and a QR code whose destination you cannot see.'
    )
  },
  'auth-reading': {
    name: bi('Lettura di intestazioni e autenticazione', 'Reading headers and authentication'),
    about: bi(
      'Leggere SPF, DKIM e DMARC sapendo a chi si riferiscono e cosa non dimostrano.',
      'Reading SPF, DKIM and DMARC knowing whom they refer to and what they do not prove.'
    )
  }
};

export const SIM_SKILLS: Record<PracticeId, SkillId[]> = {
  'br-001': ['link-inspection', 'sender-identity', 'urgency', 'codes-credentials'],
  'br-002': ['out-of-band', 'urgency', 'codes-credentials', 'sender-identity'],
  'br-003': ['link-inspection', 'sender-identity', 'codes-credentials'],
  'br-004': ['payments', 'urgency', 'sender-identity'],
  'br-005': ['out-of-band', 'sender-identity', 'payments', 'urgency'],
  'br-006': ['files-qr', 'link-inspection'],
  'br-007': ['files-qr', 'link-inspection', 'out-of-band', 'codes-credentials'],
  'br-008': ['urgency', 'payments', 'out-of-band'],
  'br-009': ['sender-identity', 'codes-credentials', 'out-of-band'],
  'br-010': ['out-of-band', 'urgency', 'payments'],
  'br-011': ['sender-identity', 'codes-credentials', 'link-inspection'],
  'br-012': ['payments', 'out-of-band', 'auth-reading', 'files-qr', 'sender-identity'],
  'br-013': ['urgency', 'files-qr', 'out-of-band'],
  'br-014': ['urgency', 'payments', 'out-of-band'],
  'br-015': ['payments', 'out-of-band', 'sender-identity'],
  'br-016': ['out-of-band', 'urgency', 'payments', 'sender-identity'],
  'br-017': ['link-inspection', 'codes-credentials', 'files-qr', 'out-of-band'],
  'br-018': ['out-of-band', 'sender-identity', 'codes-credentials', 'urgency'],
  'br-019': ['out-of-band', 'codes-credentials', 'link-inspection']
};

export const EXERCISE_SKILLS: Record<ExerciseId, SkillId[]> = {
  'spf-scope': ['auth-reading'],
  'dkim-meaning': ['auth-reading'],
  'dmarc-alignment': ['auth-reading'],
  forwarding: ['auth-reading'],
  'received-order': ['auth-reading'],
  'no-signal': ['out-of-band'],
  'insufficient-data': ['out-of-band'],
  'bec-payment': ['payments', 'out-of-band'],
  'bec-reply-to': ['payments', 'sender-identity'],
  'bec-no-signals': ['payments', 'out-of-band'],
  'punycode-link': ['link-inspection'],
  'display-name': ['sender-identity'],
  'qr-code': ['files-qr'],
  'dmarc-enforcement': ['auth-reading'],
  'mta-sts-scope': ['auth-reading'],
  'soc-correlation': ['auth-reading'],
  'legit-delivery': ['sender-identity', 'link-inspection'],
  'legit-it-notice': ['sender-identity'],
  'ambiguous-newsletter': ['link-inspection'],
  'ambiguous-new-number': ['out-of-band', 'sender-identity'],
  'unrequested-otp': ['codes-credentials'],
  'expected-macro-invoice': ['files-qr'],
  'urgent-bank-call': ['urgency', 'out-of-band', 'codes-credentials'],
  'cloned-voice': ['out-of-band', 'urgency', 'payments'],
  'romance-money': ['urgency', 'payments', 'out-of-band'],
  'marketplace-deposit': ['payments', 'sender-identity'],
  'fake-support-social': ['sender-identity', 'codes-credentials', 'out-of-band'],
  'investment-guaranteed': ['urgency', 'payments', 'out-of-band'],
  'job-deposit': ['payments', 'out-of-band', 'sender-identity'],
  'director-chat': ['out-of-band', 'urgency', 'payments', 'sender-identity'],
  'legit-urgent-deadline': ['urgency', 'sender-identity']
};

export const GUIDE_SKILLS: Record<string, SkillId[]> = {
  'what-is-phishing': ['sender-identity', 'link-inspection', 'urgency'],
  'message-scam-field-guide': ['urgency', 'sender-identity', 'out-of-band'],
  'sms-voice-and-messaging-scams': ['urgency', 'codes-credentials', 'out-of-band'],
  'whatsapp-and-messaging-app-scams': ['out-of-band', 'sender-identity', 'payments'],
  'delivery-bank-and-authority-messages': ['sender-identity', 'link-inspection'],
  'i-clicked-what-now': ['codes-credentials', 'payments'],
  'malware-and-device-hygiene': ['files-qr', 'codes-credentials'],
  'blackmail-money-mules-and-identity-theft': ['payments', 'urgency', 'sender-identity'],
  'from-alert-to-incident-soc-cases': ['out-of-band', 'auth-reading'],
  'reconstructing-a-mail-incident': ['out-of-band', 'auth-reading'],
  'social-media-and-marketplace-scams': ['payments', 'sender-identity'],
  'job-investment-and-romance-scams': ['payments', 'urgency', 'out-of-band'],
  'protecting-family-and-colleagues': ['out-of-band', 'urgency'],
  headers: ['auth-reading'],
  'social-engineering': ['urgency', 'sender-identity'],
  'passwords-and-mfa': ['codes-credentials'],
  'incident-reporting': ['out-of-band', 'codes-credentials'],
  'links-and-spoofing': ['link-inspection'],
  payments: ['payments', 'out-of-band'],
  'pec-and-legal-notices': ['sender-identity', 'link-inspection'],
  'oauth-and-cloud-phishing': ['codes-credentials', 'link-inspection'],
  authentication: ['auth-reading'],
  'forensic-triage': ['auth-reading', 'out-of-band'],
  'attachment-and-container-analysis': ['files-qr'],
  'infrastructure-and-detection': ['auth-reading'],
  'html-email-tracking-and-hidden-content': ['files-qr', 'link-inspection'],
  'lookalike-domains-and-brand-impersonation': ['link-inspection', 'sender-identity'],
  'ai-generated-phishing-and-deepfakes': ['out-of-band', 'sender-identity'],
  'qr-codes-and-quishing': ['files-qr', 'link-inspection'],
  'fake-updates-and-malicious-downloads': ['files-qr', 'urgency'],
  'data-breaches-and-privacy': ['codes-credentials'],
  'sim-swap-and-account-takeover': ['codes-credentials', 'out-of-band']
};
